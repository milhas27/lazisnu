import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteReportButton } from "../delete-report-button";
import { createAllocation, createReportBook, createTransaction, updateAllocation, updateReport, updateReportBook, updateTransaction } from "@/lib/supabase/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DeleteTransactionButton } from "../delete-transaction-button";
import { DeleteAllocationButton } from "../delete-allocation-button";
import { ReportExportButtons } from "@/components/admin/ReportExportButtons";
import { DeleteBookButton } from "../delete-book-button";
import { reportPeriodKey, reportPeriodLabel } from "@/lib/reports/period";

type TransactionRow = { id: string; transaction_date: string | null; description: string | null; income: number | string; expense: number | string; balance: number | string | null; source_row: number | null; source_sheet: string | null; source_sheet_order: number | null; source_file_hash: string | null };
type Transaction = TransactionRow & { direction: "income" | "expense"; amount: number | string };

export default async function AdminReportDetailPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string; txnSearch?: string; txnDirection?: string; txnFrom?: string; txnTo?: string; txnPage?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await createSupabaseServerClient();
  const { data: report, error } = await supabase
    .from("reports")
    .select("id, category_id, title, status, period_month, period_year, created_at, report_categories(name)")
    .eq("id", id)
    .maybeSingle();
  if (error || !report) notFound();

  const [{ data: books, error: booksError }, { data: allocations, error: allocationsError }, { data: previousReportsData }] = await Promise.all([
    supabase.from("report_books").select("id, report_id, book_code, book_name, opening_balance, total_income, total_expense, closing_balance, previous_book_id").eq("report_id", id),
    supabase.from("report_allocations").select("id, purpose, amount, allocated_on").eq("report_id", id).order("allocated_on", { ascending: false }),
    supabase.from("reports").select("id, period_month, period_year").eq("category_id", report.category_id).order("period_year", { ascending: false }).order("period_month", { ascending: false }),
  ]);
  const reportPeriodValue = report.period_year * 12 + report.period_month;
  const previousReports = (previousReportsData ?? []).filter((row) => row.period_year * 12 + row.period_month < reportPeriodValue);
  const { data: previousBooks } = previousReports?.length
    ? await supabase.from("report_books").select("id, report_id, book_code, book_name, closing_balance").in("report_id", previousReports.map((row) => row.id))
    : { data: [] };
  const previousPeriodByReport = new Map(previousReports.map((row) => [row.id, reportPeriodKey(row.period_month, row.period_year)]));
  const periodStart = `${reportPeriodKey(report.period_month, report.period_year)}-01`;
  const periodEnd = new Date(Date.UTC(report.period_year, report.period_month, 0)).toISOString().slice(0, 10);
  const ledgers = await Promise.all((books ?? []).map(async (book) => {
    const { data, error: transactionError } = await supabase.rpc("admin_report_transactions", { p_book_id: book.id });
    const transactions = ((data ?? []) as TransactionRow[]).map((row): Transaction => {
      const direction = Number(row.expense) > 0 && Number(row.income) === 0 ? "expense" : "income";
      return { ...row, direction, amount: direction === "income" ? row.income : row.expense };
    });
    const income = transactions.reduce((sum, row) => sum + Number(row.income), 0);
    const expense = transactions.reduce((sum, row) => sum + Number(row.expense), 0);
    return { book, transactions, income, expense, transactionError };
  }));
  const money = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(amount);
  const txnPage = Math.max(1, Math.floor(Number(query.txnPage) || 1));
  const txnPageSize = 25;
  const transactionFilter = new URLSearchParams();
  if (query.txnSearch) transactionFilter.set("txnSearch", query.txnSearch);
  if (query.txnDirection) transactionFilter.set("txnDirection", query.txnDirection);
  if (query.txnFrom) transactionFilter.set("txnFrom", query.txnFrom);
  if (query.txnTo) transactionFilter.set("txnTo", query.txnTo);
  const transactionHref = (page: number) => {
    const next = new URLSearchParams(transactionFilter);
    next.set("txnPage", String(page));
    return `/admin/laporan/${id}?${next.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/laporan" className="text-sm font-semibold text-brand hover:underline">← Kembali ke laporan</Link>
      <header className="mb-7 mt-4">
        <p className="text-sm font-semibold text-brand">{report.report_categories?.[0]?.name ?? "Laporan"}</p>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">{report.title}</h1>
        <p className="mt-2 text-sm text-muted">Periode {reportPeriodLabel(report.period_month, report.period_year)}</p>
      </header>
      {query.notice ? <p role="status" className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">Perubahan tersimpan.</p> : null}
      {query.error ? <p role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Perubahan gagal. Laporan mungkin memiliki data terkait atau belum memenuhi syarat publikasi.</p> : null}

      <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
        <h2 className="font-heading text-lg font-bold text-ink">Informasi laporan</h2>
        <form action={updateReport} className="mt-4 grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
          <input type="hidden" name="id" value={report.id} />
          <label className="text-sm font-semibold text-ink">Judul
            <input name="title" required minLength={3} maxLength={160} defaultValue={report.title} className="mt-1 block h-11 w-full rounded-lg border border-line px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold text-ink">Status
            <select name="status" defaultValue={report.status} className="mt-1 block h-11 w-full rounded-lg border border-line bg-white px-3 font-normal">
              <option value="draft">Draft</option><option value="review">Review</option><option value="published">Published</option><option value="archived">Archived</option>
            </select>
          </label>
          <button className="h-11 rounded-lg bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark">Simpan</button>
        </form>
        <p className="mt-3 text-xs leading-5 text-muted">Status publikasi hanya diubah melalui tindakan Admin. Database akan menolak publikasi jika laporan belum memiliki buku.</p>
      </section>

      <section className="mt-7 space-y-4">
        <h2 className="font-heading text-xl font-bold text-ink">Buku dan transaksi</h2>
        <form action={createReportBook} className="grid gap-3 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-6">
          <input type="hidden" name="report_id" value={report.id} />
          <label className="text-xs font-semibold">Kode buku<input name="book_code" required maxLength={80} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <label className="text-xs font-semibold lg:col-span-2">Nama buku<input name="book_name" required maxLength={180} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <label className="text-xs font-semibold lg:col-span-2">Buku periode sebelumnya<select name="previous_book_id" defaultValue="" className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm"><option value="">Tidak ada</option>{(previousBooks ?? []).map((previousBook) => <option key={previousBook.id} value={previousBook.id}>{previousBook.book_code} · {previousBook.book_name} · {previousPeriodByReport.get(previousBook.report_id)}</option>)}</select></label>
          <div className="grid grid-cols-3 gap-2 lg:col-span-6">
            <label className="text-xs font-semibold">Saldo awal<input name="opening_balance" required type="number" step="0.01" defaultValue="0" className="mt-1 block h-10 w-full rounded-lg border border-line px-2 text-sm" /></label>
            <label className="text-xs font-semibold">Total pemasukan<input name="total_income" required type="number" step="0.01" defaultValue="0" className="mt-1 block h-10 w-full rounded-lg border border-line px-2 text-sm" /></label>
            <label className="text-xs font-semibold">Total pengeluaran<input name="total_expense" required type="number" step="0.01" defaultValue="0" className="mt-1 block h-10 w-full rounded-lg border border-line px-2 text-sm" /></label>
          </div>
          <button className="h-10 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark lg:col-start-6">Tambah buku</button>
        </form>
        <form method="get" className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-semibold">Cari transaksi<input name="txnSearch" defaultValue={query.txnSearch} placeholder="Keterangan atau tanggal" className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <label className="text-xs font-semibold">Jenis<select name="txnDirection" defaultValue={query.txnDirection ?? ""} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm"><option value="">Semua</option><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></label>
          <label className="text-xs font-semibold">Dari tanggal<input name="txnFrom" type="date" defaultValue={query.txnFrom} className="mt-1 block h-10 w-full rounded-lg border border-line px-2 text-sm" /></label>
          <label className="text-xs font-semibold">Sampai tanggal<input name="txnTo" type="date" defaultValue={query.txnTo} className="mt-1 block h-10 w-full rounded-lg border border-line px-2 text-sm" /></label>
          <button className="self-end rounded-lg border border-brand px-4 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white">Terapkan</button>
        </form>
        {booksError ? <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">Data buku tidak dapat dimuat: {booksError.message}</p> : ledgers.length === 0 ? <p className="rounded-xl border border-dashed border-line bg-white p-6 text-sm text-muted">Belum ada buku untuk laporan ini.</p> : ledgers.map(({ book, transactions, transactionError }) => (
          (() => {
            const opening = Number(book.opening_balance);
            const income = Number(book.total_income);
            const expense = Number(book.total_expense);
            const closing = Number(book.closing_balance);
            const filtered = transactions.filter((row) => {
              const text = `${row.description ?? ""} ${row.transaction_date ?? ""}`.toLocaleLowerCase("id-ID");
              return (!query.txnSearch || text.includes(query.txnSearch.toLocaleLowerCase("id-ID"))) &&
                (!query.txnDirection || row.direction === query.txnDirection) &&
                (!query.txnFrom || (row.transaction_date !== null && row.transaction_date >= query.txnFrom)) &&
                (!query.txnTo || (row.transaction_date !== null && row.transaction_date <= query.txnTo));
            });
            const visible = filtered.slice((txnPage - 1) * txnPageSize, txnPage * txnPageSize);
            const pageCount = Math.max(1, Math.ceil(filtered.length / txnPageSize));
            return (
          <article key={book.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
            <div className="grid gap-3 border-b border-line p-5 sm:grid-cols-4">
              <div className="sm:col-span-4"><h3 className="font-heading text-lg font-bold text-ink">{book.book_name} <span className="text-sm font-medium text-muted">({book.book_code})</span></h3><form action={updateReportBook} className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-6"><input type="hidden" name="id" value={book.id} /><input type="hidden" name="report_id" value={report.id} /><input type="hidden" name="book_code" value={book.book_code} /><input type="hidden" name="previous_book_id" value={book.previous_book_id ?? ""} /><label className="text-xs font-semibold">Nama<input name="book_name" required defaultValue={book.book_name} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label><label className="text-xs font-semibold">Saldo awal<input name="opening_balance" required type="number" step="0.01" defaultValue={book.opening_balance} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label><label className="text-xs font-semibold">Pemasukan<input name="total_income" required type="number" step="0.01" defaultValue={book.total_income} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label><label className="text-xs font-semibold">Pengeluaran<input name="total_expense" required type="number" step="0.01" defaultValue={book.total_expense} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label><button className="self-end rounded-lg border border-brand px-3 py-2 text-xs font-bold text-brand">Simpan buku</button></form><div className="mt-2"><DeleteBookButton id={book.id} reportId={report.id} /></div></div>
              <div><p className="text-xs font-semibold text-muted">Saldo awal</p><p className="mt-1 font-bold">{money(opening)}</p></div>
              <div><p className="text-xs font-semibold text-muted">Pemasukan</p><p className="mt-1 font-bold text-green-800">{money(income)}</p></div>
              <div><p className="text-xs font-semibold text-muted">Pengeluaran</p><p className="mt-1 font-bold text-red-800">{money(expense)}</p></div>
              <div><p className="text-xs font-semibold text-muted">Saldo akhir</p><p className="mt-1 font-bold text-brand-dark">{money(closing)}</p></div>
              <div className="sm:col-span-4"><ReportExportButtons title={report.title} opening={opening} income={income} expense={expense} closing={closing} transactions={transactions} /></div>
            </div>
            <form action={createTransaction} className="grid gap-3 border-b border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5">
              <input type="hidden" name="report_id" value={report.id} />
              <input type="hidden" name="book_id" value={book.id} />
          <label className="text-xs font-semibold text-ink">Tanggal<input name="transaction_date" type="date" required className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm" /></label>
              <label className="text-xs font-semibold text-ink">Jenis<select name="direction" className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm"><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></label>
              <label className="text-xs font-semibold text-ink">Nominal<input name="amount" type="number" required min="0.01" max="99999999999999.99" step="0.01" className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm" /></label>
              <label className="text-xs font-semibold text-ink lg:col-span-2">Keterangan<input name="description" required minLength={2} maxLength={500} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm" /></label>
              <button className="h-10 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark lg:col-start-5">Tambah transaksi</button>
            </form>
            {transactionError ? <p className="p-5 text-sm text-red-800">Transaksi tidak dapat dimuat.</p> : !filtered.length ? <p className="p-5 text-sm text-muted">Tidak ada transaksi yang sesuai.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-surface text-xs uppercase tracking-wide text-muted"><tr><th className="px-5 py-3">Tanggal</th><th className="px-5 py-3">Keterangan</th><th className="px-5 py-3">Jenis</th><th className="px-5 py-3 text-right">Nominal</th><th className="px-5 py-3">Sumber</th><th className="px-5 py-3">Kelola</th></tr></thead>
                  <tbody className="divide-y divide-line">{visible.map((row) => <tr key={row.id}>
                    <td className="px-5 py-3">{row.transaction_date ?? "—"}</td><td className="px-5 py-3">{row.description ?? "—"}</td><td className="px-5 py-3">{row.direction === "income" ? "Pemasukan" : "Pengeluaran"}</td><td className="px-5 py-3 text-right">{money(Number(row.amount))}</td>
                    <td className="px-5 py-3">{row.source_file_hash && row.source_sheet ? <span title={`SHA-256 ${row.source_file_hash}`} className="inline-flex rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900">Impor · {row.source_sheet} · urutan {row.source_sheet_order ?? "—"} · baris {row.source_row ?? "—"}</span> : <span className="text-xs text-muted">Manual/legacy</span>}</td>
                    <td className="px-5 py-3"><div className="flex items-center gap-2"><details className="relative"><summary className="cursor-pointer list-none rounded-lg border border-line px-3 py-2 text-xs font-semibold">Edit</summary><form action={updateTransaction} className="absolute right-0 z-10 mt-2 grid w-72 gap-2 rounded-xl border border-line bg-white p-4 shadow-xl">
                      <input type="hidden" name="id" value={row.id} /><input type="hidden" name="report_id" value={report.id} /><input type="hidden" name="book_id" value={book.id} />
                      {row.source_file_hash && row.source_sheet ? <p role="note" className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950">Transaksi ini memiliki identitas impor. Jika nilainya diubah, impor ulang file sumber yang sama dapat ditolak sebagai konflik identitas. Identitas sumber tetap dipertahankan saat mengedit.</p> : null}
                      <label className="text-xs font-semibold">Tanggal<input name="transaction_date" type="date" required defaultValue={row.transaction_date ?? ""} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label>
                      <label className="text-xs font-semibold">Jenis<select name="direction" defaultValue={row.direction} className="mt-1 block h-9 w-full rounded border border-line px-2"><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></label>
                      <label className="text-xs font-semibold">Nominal<input name="amount" type="number" min="0.01" max="99999999999999.99" step="0.01" required defaultValue={row.amount} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label>
                      <label className="text-xs font-semibold">Keterangan<input name="description" required minLength={2} maxLength={500} defaultValue={row.description ?? ""} className="mt-1 block h-9 w-full rounded border border-line px-2" /></label>
                      <button className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white">Simpan</button>
                    </form></details><DeleteTransactionButton id={row.id} reportId={report.id} bookId={book.id} /></div></td>
                  </tr>)}</tbody>
                </table>
              </div>
            )}
            {filtered.length > txnPageSize ? <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-muted"><span>{filtered.length} transaksi · halaman {Math.min(txnPage, pageCount)} dari {pageCount}</span><div className="flex gap-2"><Link aria-disabled={txnPage <= 1} className={`rounded border px-3 py-2 ${txnPage <= 1 ? "pointer-events-none opacity-40" : "hover:border-brand"}`} href={transactionHref(Math.max(1, txnPage - 1))}>Sebelumnya</Link><Link aria-disabled={txnPage >= pageCount} className={`rounded border px-3 py-2 ${txnPage >= pageCount ? "pointer-events-none opacity-40" : "hover:border-brand"}`} href={transactionHref(Math.min(pageCount, txnPage + 1))}>Berikutnya</Link></div></div> : null}
          </article>
            );
          })()
        ))}
      </section>
      <section className="mt-8 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="border-b border-line px-5 py-4"><h2 className="font-heading text-xl font-bold text-ink">Alokasi dana</h2></div>
        {allocationsError ? <p className="p-5 text-sm text-red-800">Alokasi tidak dapat dimuat.</p> : null}
        <form action={createAllocation} className="grid gap-3 border-b border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="report_id" value={report.id} />
          <label className="text-xs font-semibold text-ink">Tanggal<input name="allocated_on" type="date" required min={periodStart} max={periodEnd} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm" /></label>
          <label className="text-xs font-semibold text-ink">Tujuan<input name="purpose" required minLength={2} maxLength={300} className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm" /></label>
          <label className="text-xs font-semibold text-ink">Nominal<input name="amount" type="number" required min="0.01" max="99999999999999.99" step="0.01" className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm" /></label>
          <button className="self-end rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Tambah alokasi</button>
        </form>
        {allocations?.length ? <ul className="divide-y divide-line">{allocations.map((allocation) => <li key={allocation.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
          <form action={updateAllocation} className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[150px_1fr_180px_auto] sm:items-end">
            <input type="hidden" name="id" value={allocation.id} /><input type="hidden" name="report_id" value={report.id} />
            <label className="text-xs font-semibold">Tanggal<input name="allocated_on" type="date" required min={periodStart} max={periodEnd} defaultValue={allocation.allocated_on} className="mt-1 block h-10 w-full rounded-lg border border-line px-2" /></label>
            <label className="text-xs font-semibold">Tujuan<input name="purpose" required minLength={2} maxLength={300} defaultValue={allocation.purpose} className="mt-1 block h-10 w-full rounded-lg border border-line px-3" /></label>
            <label className="text-xs font-semibold">Nominal<input name="amount" type="number" min="0.01" max="99999999999999.99" step="0.01" required defaultValue={allocation.amount} className="mt-1 block h-10 w-full rounded-lg border border-line px-3" /></label>
            <button className="h-10 rounded-lg border border-brand px-3 text-xs font-bold text-brand hover:bg-brand hover:text-white">Simpan</button>
          </form>
          <DeleteAllocationButton id={allocation.id} reportId={report.id} />
        </li>)}</ul> : !allocationsError ? <p className="p-5 text-sm text-muted">Belum ada catatan alokasi.</p> : null}
      </section>
      <div className="mt-8"><DeleteReportButton id={report.id} /></div>
    </div>
  );
}
