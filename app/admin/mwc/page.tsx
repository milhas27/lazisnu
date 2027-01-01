import { createMwcRecord, updateMwcRecord } from "@/lib/supabase/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DeleteMwcButton } from "./delete-mwc-button";
import { reportPeriodLabel } from "@/lib/reports/period";

type SearchParams = Promise<{ error?: string; notice?: string }>;

export default async function AdminMwcPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [{ data: reports, error: reportsError }, { data: rows, error: rowsError }] = await Promise.all([
    supabase.from("reports").select("id, title, period_month, period_year").order("period_year", { ascending: false }).order("period_month", { ascending: false }),
    supabase.from("report_mwc").select("id, report_id, mwc_code, mwc_name, previous_mwc_id, opening_balance, income, expense, closing_balance").order("mwc_code"),
  ]);
  const reportMap = new Map((reports ?? []).map((report) => [report.id, report]));
  const money = (value: number | string) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(Number(value));

  return <div className="mx-auto max-w-6xl">
    <header className="mb-8"><p className="text-sm font-semibold text-brand">Administrasi</p><h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Rekap MWC</h1><p className="mt-2 text-sm text-muted">Saldo penutup dihitung oleh database. Perubahan yang melanggar rantai periode ditolak oleh constraint.</p></header>
    {query.notice ? <p role="status" className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">Perubahan MWC tersimpan.</p> : null}
    {query.error ? <p role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Perubahan gagal. Periksa laporan, kode MWC, atau keterkaitan saldo periode sebelumnya.</p> : null}
    {reportsError ? <p className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">Laporan tidak dapat dimuat.</p> : null}
    <section className="mb-7 rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
      <h2 className="font-heading text-lg font-bold text-ink">Tambah rekap</h2>
      <form action={createMwcRecord} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-semibold">Laporan<select name="report_id" required className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm">{(reports ?? []).map((report) => <option key={report.id} value={report.id}>{report.title} · {reportPeriodLabel(report.period_month, report.period_year)}</option>)}</select></label>
        <label className="text-xs font-semibold">Kode MWC<input name="mwc_code" required maxLength={40} pattern="[A-Za-z0-9-]+" className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
        <label className="text-xs font-semibold">Nama MWC<input name="mwc_name" required minLength={2} maxLength={150} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
        <label className="text-xs font-semibold">MWC periode sebelumnya<select name="previous_mwc_id" className="mt-1 block h-10 w-full rounded-lg border border-line bg-white px-2 text-sm"><option value="">Tidak ada</option>{(rows ?? []).map((row) => { const report = reportMap.get(row.report_id); return <option key={row.id} value={row.id}>{row.mwc_name} · {report ? reportPeriodLabel(report.period_month, report.period_year) : ""}</option>; })}</select></label>
        <label className="text-xs font-semibold">Saldo awal<input name="opening_balance" type="number" required min="0" step="0.01" defaultValue="0" className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
        <label className="text-xs font-semibold">Pemasukan<input name="income" type="number" required min="0" step="0.01" defaultValue="0" className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
        <label className="text-xs font-semibold">Pengeluaran<input name="expense" type="number" required min="0" step="0.01" defaultValue="0" className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
        <button disabled={!reports?.length} className="self-end rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-50">Tambah MWC</button>
      </form>
    </section>
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {rowsError ? <p className="p-6 text-sm text-red-800">Rekap MWC tidak dapat dimuat.</p> : !rows?.length ? <p className="p-6 text-sm text-muted">Belum ada rekap MWC.</p> : <ul className="divide-y divide-line">{rows.map((row) => <li key={row.id} className="p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-heading font-bold text-ink">{row.mwc_name} <span className="text-sm font-medium text-muted">({row.mwc_code})</span></h2><p className="mt-1 text-sm text-muted">{reportMap.get(row.report_id)?.title ?? "Laporan tidak tersedia"} · {reportMap.get(row.report_id) ? reportPeriodLabel(reportMap.get(row.report_id)!.period_month, reportMap.get(row.report_id)!.period_year) : ""}</p></div><DeleteMwcButton id={row.id} /></div>
        <div className="grid gap-4 sm:grid-cols-4">
          <div><p className="text-xs font-semibold text-muted">Saldo awal</p><p className="mt-1 font-semibold">{money(row.opening_balance)}</p></div><div><p className="text-xs font-semibold text-muted">Pemasukan</p><p className="mt-1 font-semibold">{money(row.income)}</p></div><div><p className="text-xs font-semibold text-muted">Pengeluaran</p><p className="mt-1 font-semibold">{money(row.expense)}</p></div><div><p className="text-xs font-semibold text-muted">Saldo akhir</p><p className="mt-1 font-bold text-brand-dark">{money(row.closing_balance)}</p></div>
        </div>
        <form action={updateMwcRecord} className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="id" value={row.id} /><input type="hidden" name="report_id" value={row.report_id} /><input type="hidden" name="mwc_code" value={row.mwc_code} /><input type="hidden" name="previous_mwc_id" value={row.previous_mwc_id ?? ""} />
          <label className="text-xs font-semibold">Nama MWC<input name="mwc_name" required minLength={2} maxLength={150} defaultValue={row.mwc_name} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <label className="text-xs font-semibold">Saldo awal<input name="opening_balance" type="number" required min="0" step="0.01" defaultValue={row.opening_balance} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <label className="text-xs font-semibold">Pemasukan<input name="income" type="number" required min="0" step="0.01" defaultValue={row.income} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <label className="text-xs font-semibold">Pengeluaran<input name="expense" type="number" required min="0" step="0.01" defaultValue={row.expense} className="mt-1 block h-10 w-full rounded-lg border border-line px-3 text-sm" /></label>
          <button className="rounded-lg border border-brand px-4 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white lg:col-start-4">Simpan perubahan</button>
        </form>
      </li>)}</ul>}
    </section>
  </div>;
}
