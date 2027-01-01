"use client";

import { useState, useTransition } from "react";
import ExcelJS from "exceljs";
import { stageExcelImport } from "@/lib/supabase/actions";

type Kind = "contribution" | "book" | "transaction";
type SheetData = { name: string; headers: string[]; rows: { sourceRow: number; values: Record<string, string> }[] };
type NormalizedRow = { sheet_name: string; sourceRow: number; rawData: Record<string, string>; errors: string[]; warnings: string[]; data: Record<string, string | number | boolean | null> };
const emptyRows: SheetData["rows"] = [];
const fields: Record<Kind, [string, string][]> = {
  contribution: [["report_id", "UUID laporan (opsional; default laporan pilihan)"], ["donor_id", "UUID donatur (opsional)"], ["period_month", "Bulan"], ["period_year", "Tahun"], ["amount", "Nominal"], ["description", "Keterangan"]],
  book: [["book_code", "Kode buku"], ["book_name", "Nama buku"], ["opening_balance", "Saldo awal"], ["total_income", "Total pemasukan"], ["total_expense", "Total pengeluaran"], ["previous_book_id", "UUID buku sebelumnya (opsional)"]],
  transaction: [["book_id", "UUID buku"], ["transaction_date", "Tanggal transaksi (opsional)"], ["direction", "Jenis transaksi"], ["amount", "Nominal"], ["balance", "Saldo transaksi (opsional)"], ["transaction_code", "Kode transaksi"], ["donor_id", "UUID donatur (opsional)"], ["activity_name", "Nama kegiatan"], ["quantity", "Kuantitas"], ["unit", "Satuan"], ["volume", "Volume"], ["description", "Deskripsi (opsional)"], ["notes", "Catatan"]],
};

function calculatedClosing(opening: string, income: string, expense: string) {
  const values = [opening, income, expense];
  const scale = Math.max(0, ...values.map((value) => value.split(".")[1]?.length ?? 0));
  const factor = BigInt(10) ** BigInt(scale);
  const toScaled = (value: string) => {
    const negative = value.startsWith("-");
    const unsigned = negative ? value.slice(1) : value;
    const [whole, fraction = ""] = unsigned.split(".");
    const scaled = BigInt(whole || "0") * factor + BigInt((fraction + "0".repeat(scale)).slice(0, scale) || "0");
    return negative ? -scaled : scaled;
  };
  const result = toScaled(opening) + toScaled(income) - toScaled(expense);
  const negative = result < BigInt(0);
  const absolute = negative ? -result : result;
  if (!scale) return `${negative ? "-" : ""}${absolute}`;
  const digits = String(absolute).padStart(scale + 1, "0");
  return `${negative ? "-" : ""}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

function canonicalDecimal(value: string) {
  const negative = value.startsWith("-");
  const unsigned = negative ? value.slice(1) : value;
  const [whole = "0", fraction = ""] = unsigned.split(".");
  const normalizedWhole = whole.replace(/^0+(?=\d)/, "");
  const normalizedFraction = fraction.replace(/0+$/, "");
  const isZero = /^0+$/.test(normalizedWhole) && !normalizedFraction;
  return `${negative && !isZero ? "-" : ""}${normalizedWhole}${normalizedFraction ? `.${normalizedFraction}` : ""}`;
}

function valueText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    if ("text" in value && typeof value.text === "string") return value.text;
    if ("richText" in value && Array.isArray(value.richText)) return value.richText.map((part) => part.text).join("");
    if ("result" in value) return valueText(value.result as ExcelJS.CellValue);
    return JSON.stringify(value);
  }
  return String(value).trim();
}

function cellText(cell: ExcelJS.Cell): string {
  return valueText(cell.value);
}

function normalizeSheet(sheet: SheetData, kind: Kind, mapping: Record<string, string>, reportId: string, reportMonth: number, reportYear: number, reportIds: Set<string>, transactionsComplete: boolean, sheetOrder: number | null, sourceFileHash: string): NormalizedRow[] {
  return sheet.rows.map((row) => {
    const value = (key: string) => mapping[key] ? row.values[mapping[key]]?.trim() ?? "" : "";
    const errors: string[] = [];
    const warnings: string[] = [];
    const rowReportId = kind === "contribution" ? value("report_id") || reportId : reportId;
    const data: Record<string, string | number | boolean | null> = { kind, report_id: rowReportId };
    if (kind === "contribution") {
      const donorId = value("donor_id"); const month = Number(value("period_month")); const year = Number(value("period_year")); const amount = value("amount");
      if (!reportIds.has(rowReportId)) errors.push("UUID laporan tidak dikenal; pilih laporan default atau petakan kolom report_id.");
      if (donorId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(donorId)) errors.push("UUID donatur tidak valid.");
      if (!Number.isInteger(month) || month < 1 || month > 12) errors.push("Bulan harus 1–12.");
      if (!Number.isInteger(year) || year < 2000 || year > 2200) errors.push("Tahun harus 2000–2200.");
      if (!/^\d+(?:\.\d+)?$/.test(amount)) errors.push("Nominal harus angka 0 atau lebih.");
      Object.assign(data, { donor_id: donorId || null, period_month: month, period_year: year, amount, description: value("description") || null, source_file_hash: sourceFileHash });
    } else if (kind === "book") {
      const bookCode = value("book_code"); const bookName = value("book_name"); const opening = value("opening_balance"); const income = value("total_income"); const expense = value("total_expense"); const previous = value("previous_book_id");
      if (!bookCode || !bookName) errors.push("Kode dan nama buku wajib diisi.");
      if (![opening, income, expense].every((item) => /^-?\d+(?:\.\d+)?$/.test(item))) errors.push("Saldo harus berupa angka desimal.");
      if (previous && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(previous)) errors.push("UUID buku sebelumnya tidak valid.");
      const allBalancesValid = [opening, income, expense].every((item) => /^-?\d+(?:\.\d+)?$/.test(item));
      Object.assign(data, { book_code: bookCode, book_name: bookName, opening_balance: opening, total_income: income, total_expense: expense, closing_balance: allBalancesValid ? calculatedClosing(opening, income, expense) : "0", previous_book_id: previous || null });
    } else {
      const bookId = value("book_id"); const donorId = value("donor_id"); const date = value("transaction_date"); const direction = value("direction"); const amount = value("amount"); const balance = value("balance");
      const quantity = value("quantity"); const volume = value("volume");
      if (sheetOrder === null || !Number.isInteger(sheetOrder) || sheetOrder < 1) errors.push("Tentukan urutan transaksi sheet secara eksplisit.");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookId)) errors.push("UUID buku tidak valid.");
      if (donorId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(donorId)) errors.push("UUID donatur tidak valid.");
      if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date)) errors.push("Tanggal harus kosong atau berupa tanggal kalender YYYY-MM-DD.");
      if (direction !== "income" && direction !== "expense") errors.push("Jenis harus income atau expense.");
      if (!/^\d+(?:\.\d+)?$/.test(amount)) errors.push("Nominal transaksi harus angka 0 atau lebih.");
      if (balance && !/^-?\d+(?:\.\d+)?$/.test(balance)) errors.push("Saldo transaksi harus kosong atau berupa angka desimal.");
      if (quantity && !/^-?\d+(?:\.\d+)?$/.test(quantity)) errors.push("Kuantitas harus berupa angka desimal.");
      if (volume && !/^-?\d+(?:\.\d+)?$/.test(volume)) errors.push("Volume harus berupa angka desimal.");
      if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const dateParts = date.split("-").map(Number);
        if (dateParts[1] !== reportMonth || dateParts[0] !== reportYear) warnings.push("Tanggal transaksi berada di luar bulan/tahun laporan; tanggal sumber tetap dipertahankan dan perlu diperiksa Admin.");
      }
      Object.assign(data, { book_id: bookId, sheet_order: sheetOrder, source_file_hash: sourceFileHash, transaction_date: date || null, direction, amount, income: direction === "income" ? amount : "0", expense: direction === "expense" ? amount : "0", balance: balance || null, transactions_complete: transactionsComplete, transaction_code: value("transaction_code") || null, donor_id: donorId || null, activity_name: value("activity_name") || null, quantity: quantity || null, unit: value("unit") || null, volume: volume || null, description: value("description") || null, notes: value("notes") || null });
    }
    return { sheet_name: sheet.name, sourceRow: row.sourceRow, rawData: row.values, errors, warnings, data };
  });
}

export function ImportPreview({ reports, books }: { reports: { id: string; title: string; period_month: number; period_year: number }[]; books: { id: string; report_id: string; opening_balance: string | number; closing_balance: string | number }[] }) {
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [kinds, setKinds] = useState<Record<string, Kind>>({});
  const [mappings, setMappings] = useState<Record<string, Record<string, string>>>({});
  const [fileName, setFileName] = useState("");
  const [sourceFileHash, setSourceFileHash] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reportId, setReportId] = useState(reports[0]?.id ?? "");
  const [isStaging, startStaging] = useTransition();
  const [reviewed, setReviewed] = useState(false);
  const [completeTransactionSheets, setCompleteTransactionSheets] = useState<Record<string, boolean>>({});
  const [sheetOrders, setSheetOrders] = useState<Record<string, string>>({});

  async function loadFile(file?: File) {
    setError(""); setSheets([]); setKinds({}); setMappings({}); setSheetOrders({}); setCompleteTransactionSheets({}); setSourceFileHash(""); setReviewed(false);
    if (!file) return;
    if (!/\.(xlsx|xlsm)$/i.test(file.name) || file.size > 15 * 1024 * 1024) { setError("Pilih file .xlsx/.xlsm berukuran maksimal 15 MB."); return; }
    setBusy(true); setFileName(file.name);
    try {
      const workbook = new ExcelJS.Workbook();
      const workbookBuffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", workbookBuffer);
      setSourceFileHash(Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""));
      await workbook.xlsx.load(workbookBuffer);
      const parsed = workbook.worksheets.map((worksheet) => {
        const headerRow = worksheet.getRow(1);
        const headers = Array.from({ length: headerRow.cellCount }, (_, index) => cellText(headerRow.getCell(index + 1)) || `Kolom ${index + 1}`);
        const rows: SheetData["rows"] = [];
        for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
          const row = worksheet.getRow(rowNumber);
          const values = headers.map((_, index) => cellText(row.getCell(index + 1)));
          if (values.every((value) => !value)) continue;
          rows.push({ sourceRow: rowNumber, values: Object.fromEntries(headers.map((header, index) => [header, values[index]])) });
        }
        return { name: worksheet.name, headers, rows };
      });
      setSheets(parsed); setSelectedSheet(parsed[0]?.name ?? "");
      setKinds(Object.fromEntries(parsed.map((item) => [item.name, "contribution" as Kind])));
      if (!parsed.length) setError("Workbook tidak memiliki sheet yang dapat dibaca.");
    } catch { setError("File Excel tidak dapat dibaca. Pastikan workbook tidak rusak dan tidak diproteksi password."); }
    finally { setBusy(false); }
  }

  const sheet = sheets.find((item) => item.name === selectedSheet);
  const rows = sheet?.rows ?? emptyRows;
  const kind = kinds[selectedSheet] ?? "contribution";
  const mapping = mappings[selectedSheet] ?? {};
  const selectedReport = reports.find((report) => report.id === reportId);
  const reportIds = new Set(reports.map((report) => report.id));
  const transactionSheetNames = sheets.filter((item) => (kinds[item.name] ?? "contribution") === "transaction").map((item) => item.name);
  const getSheetOrder = (sheetName: string) => {
    const configured = sheetOrders[sheetName];
    if (configured) return Number(configured);
    return transactionSheetNames.length === 1 ? 1 : null;
  };
  const normalized = sheet ? normalizeSheet(sheet, kind, mapping, reportId, selectedReport?.period_month ?? 0, selectedReport?.period_year ?? 0, reportIds, completeTransactionSheets[sheet.name] ?? false, getSheetOrder(sheet.name), sourceFileHash) : [];
  const normalizedAll = sheets.flatMap((item) => normalizeSheet(item, kinds[item.name] ?? "contribution", mappings[item.name] ?? {}, reportId, selectedReport?.period_month ?? 0, selectedReport?.period_year ?? 0, reportIds, completeTransactionSheets[item.name] ?? false, getSheetOrder(item.name), sourceFileHash));
  const balanceGroups = new Map<string, NormalizedRow[]>();
  for (const row of normalizedAll) {
    if (row.data.kind !== "transaction" || typeof row.data.book_id !== "string" || typeof row.data.income !== "string" || typeof row.data.expense !== "string") continue;
    const group = row.data.book_id;
    balanceGroups.set(group, [...(balanceGroups.get(group) ?? []), row]);
  }
  for (const groupRows of balanceGroups.values()) {
    groupRows.sort((a, b) => Number(a.data.sheet_order) - Number(b.data.sheet_order) || a.sourceRow - b.sourceRow);
    const book = books.find((item) => item.id === groupRows[0]?.data.book_id);
    if (!book || groupRows.some((row) => row.data.report_id !== book.report_id)) {
      groupRows[0]?.errors.push("Buku tidak ditemukan atau tidak termasuk laporan yang dipilih.");
      continue;
    }
    let runningBalance: string | null = groupRows.every((row) => row.data.transactions_complete === true) ? String(book.opening_balance) : null;
    let previousSourceRow: number | null = null;
    let complete = true;
    for (const current of groupRows) {
      if (current.errors.length) continue;
      if (runningBalance !== null) {
        const expected = calculatedClosing(runningBalance, String(current.data.income), String(current.data.expense));
        if (typeof current.data.balance === "string" && canonicalDecimal(expected) !== canonicalDecimal(current.data.balance)) {
          current.errors.push(`Saldo tidak berurutan; setelah baris ${previousSourceRow ?? "saldo awal buku"} seharusnya ${expected}.`);
        }
        runningBalance = typeof current.data.balance === "string" ? current.data.balance : expected;
      } else if (typeof current.data.balance === "string") {
        runningBalance = current.data.balance;
      }
      complete = complete && current.data.transactions_complete === true;
      previousSourceRow = current.sourceRow;
    }
    if (complete && runningBalance !== null && canonicalDecimal(runningBalance) !== canonicalDecimal(String(book.closing_balance))) {
      groupRows[groupRows.length - 1]?.errors.push(`Saldo akhir transaksi ${runningBalance} tidak sama dengan saldo penutup buku ${book.closing_balance}.`);
    }
  }
  const allSheetsMapped = sheets.every((item) => {
    if (item.rows.length === 0) return true;
    const itemKind = kinds[item.name] ?? "contribution"; const itemMapping = mappings[item.name] ?? {};
    return fields[itemKind].filter(([field]) => field !== "report_id" && field !== "description" && field !== "donor_id" && field !== "previous_book_id" && field !== "transaction_code" && field !== "activity_name" && field !== "quantity" && field !== "unit" && field !== "volume" && field !== "notes" && field !== "transaction_date" && field !== "balance").every(([field]) => !!itemMapping[field]);
  });
  const errors: string[] = [];
  if (!reportId) errors.push("Pilih laporan tujuan.");
  if (normalizedAll.length === 0) errors.push("Tidak ada baris data untuk disimpan.");
  if (normalizedAll.length > 5000) errors.push("Maksimal 5.000 baris per batch.");
  if (transactionSheetNames.length > 1) {
    const orders = transactionSheetNames.map((name) => getSheetOrder(name));
    if (orders.some((order) => order === null || !Number.isInteger(order) || order < 1) || new Set(orders).size !== orders.length) errors.push("Tentukan urutan unik untuk setiap sheet transaksi; urutan tab workbook tidak diasumsikan sebagai urutan transaksi.");
  }
  if (!allSheetsMapped) errors.push("Pilih jenis data dan mapping field wajib untuk setiap sheet.");
  if (normalizedAll.some((row) => row.errors.length)) errors.push(`${normalizedAll.filter((row) => row.errors.length).length} baris memiliki nilai tidak valid.`);
  const usedColumns = Object.values(mapping).filter(Boolean);
  if (new Set(usedColumns).size !== usedColumns.length) errors.push("Satu kolom sumber tidak boleh dipetakan ke beberapa field.");
  const signatures = new Map<string, NormalizedRow>(); let duplicates = 0;
  const identicalRowsWarning = "Isi normalisasi identik dengan baris lain di workbook. Tetap ditampilkan untuk review dan tidak menghalangi staging.";
  for (const row of normalizedAll) {
    const signature = JSON.stringify(row.data);
    const first = signatures.get(signature);
    if (first) {
      duplicates += 1;
      if (!first.warnings.includes(identicalRowsWarning)) first.warnings.push(identicalRowsWarning);
      row.warnings.push(identicalRowsWarning);
    } else signatures.set(signature, row);
  }
  const workbookWarnings = duplicates ? [`${duplicates} baris memiliki isi normalisasi identik. Peringatan disimpan pada setiap baris terkait untuk review.`] : [];

  function stage() {
    if (!fileName || !sheets.length || errors.length || !reviewed) return;
    const form = new FormData();
    form.set("file_name", fileName); form.set("report_id", reportId); form.set("total_sheets", String(sheets.length));
    form.set("source_file_hash", sourceFileHash);
    form.set("rows", JSON.stringify(normalizedAll.map((row) => ({ sheet_name: row.sheet_name, source_row: row.sourceRow, raw_data: row.rawData, normalized_data: row.data, error_details: row.warnings.length ? { warnings: row.warnings } : null }))));
    startStaging(async () => { await stageExcelImport(form); });
  }

  return <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
    <h2 className="font-heading text-lg font-bold text-ink">Baca dan petakan workbook</h2>
    <p className="mt-1 text-sm text-muted">Semua sheet dibaca. Kontribusi dengan beberapa report_id akan dipisah menjadi batch per laporan.</p>
    <label className="mt-4 block text-sm font-semibold">File Excel<input type="file" accept=".xlsx,.xlsm" disabled={busy} onChange={(event) => void loadFile(event.target.files?.[0])} className="mt-2 block w-full rounded-lg border border-line p-3 text-sm" /></label>
    {busy ? <p role="status" className="mt-3 text-sm text-muted">Membaca workbook…</p> : null}
    {error ? <p role="alert" className="mt-3 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</p> : null}
    {sheets.length ? <>
      <label className="mt-5 block text-xs font-semibold">Laporan tujuan<select value={reportId} onChange={(event) => { setReportId(event.target.value); setReviewed(false); }} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm">{reports.map((report) => <option key={report.id} value={report.id}>{report.title}</option>)}</select></label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold">Sheet<select value={selectedSheet} onChange={(event) => { setSelectedSheet(event.target.value); setReviewed(false); }} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm">{sheets.map((item) => <option key={item.name} value={item.name}>{item.name} ({item.rows.length} baris)</option>)}</select></label><label className="text-xs font-semibold">Jenis isi sheet<select value={kind} onChange={(event) => { const nextKind = event.target.value as Kind; setKinds((previous) => ({ ...previous, [selectedSheet]: nextKind })); setMappings((previous) => ({ ...previous, [selectedSheet]: {} })); setReviewed(false); }} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm"><option value="contribution">Kontribusi donatur</option><option value="book">Buku laporan</option><option value="transaction">Transaksi buku</option></select></label></div>
      {sheet ? <>
        {kind === "transaction" ? <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold">Urutan sheet transaksi<input type="number" min="1" step="1" value={sheetOrders[selectedSheet] ?? (transactionSheetNames.length === 1 ? "1" : "")} onChange={(event) => { setSheetOrders((previous) => ({ ...previous, [selectedSheet]: event.target.value })); setReviewed(false); }} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={completeTransactionSheets[selectedSheet] ?? false} onChange={(event) => { setCompleteTransactionSheets((previous) => ({ ...previous, [selectedSheet]: event.target.checked })); setReviewed(false); }} className="mt-1" /><span>Baris transaksi pada sheet ini lengkap untuk buku yang dipetakan; saldo penutup buku akan dicocokkan saat commit.</span></label></div> : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{fields[kind].map(([key, label]) => <label key={key} className="text-xs font-semibold">{label}<select value={mapping[key] ?? ""} onChange={(event) => { setMappings((previous) => ({ ...previous, [selectedSheet]: { ...previous[selectedSheet], [key]: event.target.value } })); setReviewed(false); }} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm"><option value="">Tidak dipetakan</option>{sheet.headers.map((header) => <option key={header} value={header}>{header}</option>)}</select></label>)}</div>
        <div className="mt-5 max-h-[32rem] overflow-auto rounded-xl border border-line"><table className="w-full min-w-[600px] text-left text-xs"><thead className="sticky top-0 bg-surface"><tr><th className="px-3 py-2">Baris</th>{sheet.headers.map((header) => <th key={header} className="px-3 py-2">{header}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map((row) => <tr key={`${sheet.name}-${row.sourceRow}`}><td className="px-3 py-2">{row.sourceRow}</td>{sheet.headers.map((header) => <td key={header} className="max-w-64 truncate px-3 py-2">{row.values[header]}</td>)}</tr>)}</tbody></table></div>
        <p className="mt-2 text-xs text-muted">Preview seluruh {rows.length} baris pada sheet ini; total {normalizedAll.length} baris untuk semua sheet.</p>
        {normalized.some((row) => row.errors.length) ? <ul className="mt-3 list-inside list-disc text-sm text-red-800">{normalized.filter((row) => row.errors.length).slice(0, 10).map((row) => <li key={row.sourceRow}>Baris {row.sourceRow}: {row.errors.join(" ")}</li>)}</ul> : null}
        {normalized.some((row) => row.warnings.length) ? <ul className="mt-3 list-inside list-disc text-sm text-amber-900">{normalized.filter((row) => row.warnings.length).slice(0, 10).map((row) => <li key={row.sourceRow}>Baris {row.sourceRow}: {row.warnings.join(" ")}</li>)}</ul> : null}
        {workbookWarnings.length ? <ul role="status" className="mt-3 list-inside list-disc text-sm text-amber-900">{workbookWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : null}
        {errors.length ? <ul className="mt-3 list-inside list-disc text-sm text-red-800">{errors.map((message) => <li key={message}>{message}</li>)}</ul> : <p className="mt-3 text-sm text-green-800">Validasi lokal lolos. Format tanggal, nominal, periode, UUID, dan saldo diperiksa ulang saat commit.</p>}
        <label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={reviewed} disabled={errors.length > 0 || !normalizedAll.length} onChange={(event) => setReviewed(event.target.checked)} className="mt-1" /><span>Saya sudah memeriksa mapping dan preview semua sheet.</span></label>
        <button type="button" disabled={isStaging || !reviewed || errors.length > 0} onClick={stage} className="mt-4 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{isStaging ? "Menyimpan batch…" : "Simpan semua sheet untuk review Admin"}</button>
      </> : null}
    </> : null}
  </section>;
}
