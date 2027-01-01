"use client";

import { useState } from "react";
import ExcelJS from "exceljs";

type DonorExportRow = { id: string; name: string; donor_type: string | null; address: string | null; phone: string | null; public_name: string | null; allow_public_display: boolean };
type ContributionExportRow = { id: string; donor_id: string | null; report_id: string; period_month: number; period_year: number; amount: string | number; description: string | null };

export function DonorExportButton({ donors, contributions }: { donors: DonorExportRow[]; contributions: ContributionExportRow[] }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function exportWorkbook() {
    setBusy(true); setError("");
    try {
      const workbook = new ExcelJS.Workbook();
      const donorSheet = workbook.addWorksheet("Donatur");
      donorSheet.columns = [
        { header: "UUID", key: "id", width: 38 }, { header: "Nama internal", key: "name", width: 30 },
        { header: "Jenis", key: "donor_type", width: 18 }, { header: "Alamat", key: "address", width: 45 },
        { header: "Telepon", key: "phone", width: 20 }, { header: "Nama publik", key: "public_name", width: 30 },
        { header: "Izin tampil publik", key: "allow_public_display", width: 20 },
      ];
      donors.forEach((donor) => donorSheet.addRow(donor));
      const contributionSheet = workbook.addWorksheet("Kontribusi");
      contributionSheet.columns = [
        { header: "UUID kontribusi", key: "id", width: 38 }, { header: "UUID donatur", key: "donor_id", width: 38 },
        { header: "UUID laporan", key: "report_id", width: 38 }, { header: "Bulan", key: "period_month", width: 12 },
        { header: "Tahun", key: "period_year", width: 12 }, { header: "Nominal", key: "amount", width: 20 },
        { header: "Keterangan", key: "description", width: 50 },
      ];
      contributions.forEach((row) => contributionSheet.addRow({ ...row, amount: String(row.amount) }));
      const bytes = await workbook.xlsx.writeBuffer();
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "rekap-donatur-admin.xlsx"; anchor.click(); URL.revokeObjectURL(url);
    } catch { setError("File Excel tidak dapat dibuat."); }
    finally { setBusy(false); }
  }
  return <span className="inline-flex items-center gap-2"><button type="button" disabled={busy} onClick={exportWorkbook} className="rounded-lg border border-brand px-3 py-2 text-xs font-bold text-brand disabled:opacity-50">{busy ? "Menyiapkan Excel…" : "Ekspor Excel Admin"}</button>{error ? <span role="alert" className="text-xs text-red-800">{error}</span> : null}</span>;
}
