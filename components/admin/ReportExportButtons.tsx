"use client";

import { useState } from "react";
import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

type Transaction = { transaction_date: string | null; direction: "income" | "expense"; amount: string | number; description: string | null };

export function ReportExportButtons({ title, opening, income, expense, closing, transactions }: {
  title: string;
  opening: number;
  income: number;
  expense: number;
  closing: number;
  transactions: Transaction[];
}) {
  const [busy, setBusy] = useState<"PDF" | "Excel" | null>(null);
  const [error, setError] = useState("");
  const filename = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "laporan";

  async function exportPdf() {
    setBusy("PDF"); setError("");
    try {
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      pdf.setFontSize(16); pdf.text(title, 14, 18);
      pdf.setFontSize(10); pdf.text(`Saldo awal: Rp${opening.toLocaleString("id-ID")}`, 14, 27);
      pdf.text(`Pemasukan: Rp${income.toLocaleString("id-ID")}    Pengeluaran: Rp${expense.toLocaleString("id-ID")}`, 14, 33);
      pdf.text(`Saldo akhir: Rp${closing.toLocaleString("id-ID")}`, 14, 39);
      autoTable(pdf, {
        startY: 46,
        head: [["Tanggal", "Jenis", "Keterangan", "Nominal"]],
        body: transactions.map((row) => [row.transaction_date ?? "—", row.direction === "income" ? "Pemasukan" : "Pengeluaran", row.description ?? "—", `Rp${Number(row.amount).toLocaleString("id-ID")}`]),
        styles: { fontSize: 8, cellPadding: 2.5 },
        headStyles: { fillColor: [0, 90, 46] },
      });
      pdf.save(`${filename}.pdf`);
    } catch {
      setError("PDF tidak dapat dibuat.");
    } finally { setBusy(null); }
  }

  async function exportExcel() {
    setBusy("Excel"); setError("");
    try {
      const workbook = new ExcelJS.Workbook();
      const summary = workbook.addWorksheet("Ringkasan");
      summary.addRows([[title], ["Saldo awal", opening], ["Pemasukan", income], ["Pengeluaran", expense], ["Saldo akhir", closing]]);
      const ledger = workbook.addWorksheet("Transaksi");
      ledger.columns = [{ header: "Tanggal", key: "transaction_date", width: 15 }, { header: "Jenis", key: "direction", width: 16 }, { header: "Keterangan", key: "description", width: 48 }, { header: "Nominal", key: "amount", width: 20 }];
      transactions.forEach((row) => ledger.addRow({ ...row, transaction_date: row.transaction_date ?? "", direction: row.direction === "income" ? "Pemasukan" : "Pengeluaran", description: row.description ?? "", amount: Number(row.amount) }));
      const bytes = await workbook.xlsx.writeBuffer();
      const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${filename}.xlsx`; anchor.click(); URL.revokeObjectURL(url);
    } catch {
      setError("Excel tidak dapat dibuat.");
    } finally { setBusy(null); }
  }

  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" disabled={busy !== null} onClick={exportPdf} className="rounded-lg border border-brand px-3 py-2 text-xs font-bold text-brand disabled:opacity-50">{busy === "PDF" ? "Menyiapkan PDF…" : "Ekspor PDF"}</button>
    <button type="button" disabled={busy !== null} onClick={exportExcel} className="rounded-lg border border-brand px-3 py-2 text-xs font-bold text-brand disabled:opacity-50">{busy === "Excel" ? "Menyiapkan Excel…" : "Ekspor Excel"}</button>
    {error ? <span role="alert" className="text-xs text-red-800">{error}</span> : null}
  </div>;
}
