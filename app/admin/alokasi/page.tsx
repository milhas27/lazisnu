import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { reportPeriodLabel } from "@/lib/reports/period";

export default async function AdminAllocationPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: reports, error: reportsError }, { data: allocations, error: allocationsError }] = await Promise.all([
    supabase.from("reports").select("id, title, period_month, period_year").order("period_year", { ascending: false }).order("period_month", { ascending: false }),
    supabase.from("report_allocations").select("report_id, amount"),
  ]);
  const totals = new Map<string, number>();
  for (const row of allocations ?? []) totals.set(row.report_id, (totals.get(row.report_id) ?? 0) + Number(row.amount));
  const money = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(amount);

  return <div className="mx-auto max-w-5xl">
    <header className="mb-8"><p className="text-sm font-semibold text-brand">Administrasi</p><h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Alokasi Dana</h1><p className="mt-2 text-sm text-muted">Pilih laporan untuk menambah, mengubah, atau menghapus alokasi.</p></header>
    {reportsError || allocationsError ? <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">Data alokasi belum dapat dimuat. Periksa kebijakan akses Supabase.</p> : !reports?.length ? <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">Belum ada laporan untuk dikelola.</p> : <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-sm">{reports.map((report) => <li key={report.id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div><h2 className="font-semibold text-ink">{report.title}</h2><p className="mt-1 text-sm text-muted">{reportPeriodLabel(report.period_month, report.period_year)} · Total alokasi {money(totals.get(report.id) ?? 0)}</p></div><Link href={`/admin/laporan/${report.id}`} className="rounded-lg border border-brand px-4 py-2 text-sm font-bold text-brand hover:bg-brand hover:text-white">Kelola alokasi</Link></li>)}</ul>}
  </div>;
}
