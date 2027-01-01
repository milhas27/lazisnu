import Link from "next/link";
import { createReport } from "@/lib/supabase/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DeleteReportButton } from "./delete-report-button";
import { reportPeriodLabel } from "@/lib/reports/period";

type SearchParams = Promise<{ search?: string; category?: string; status?: string; error?: string; notice?: string }>;

export default async function AdminReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  let reportQuery = supabase
    .from("reports")
    .select("id, title, status, period_month, period_year, report_categories(name)")
    .order("period_year", { ascending: false }).order("period_month", { ascending: false });
  if (params.search?.trim()) reportQuery = reportQuery.ilike("title", `%${params.search.trim()}%`);
  if (params.category) reportQuery = reportQuery.eq("category_id", params.category);
  if (params.status) reportQuery = reportQuery.eq("status", params.status);
  const [reportsResult, categoriesResult] = await Promise.all([
    reportQuery,
    supabase.from("report_categories").select("id, name").eq("is_active", true).order("sort_order"),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="text-sm font-semibold text-brand">Administrasi</p>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Laporan</h1>
        <p className="mt-2 text-sm text-muted">Cari dan kelola arsip laporan yang tersimpan di Supabase.</p>
      </header>
      {params.notice ? <p role="status" className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">Perubahan laporan tersimpan.</p> : null}
      {params.error ? <p role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Input tidak valid atau perubahan gagal. Periksa data dan relasi laporan.</p> : null}

      <section className="mb-7 rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
        <h2 className="font-heading text-lg font-bold text-ink">Tambah laporan</h2>
        <form action={createReport} className="mt-4 grid gap-4 md:grid-cols-4">
          <label className="text-sm font-semibold text-ink md:col-span-2">
            Judul
            <input name="title" required minLength={3} maxLength={160} className="mt-1 block h-11 w-full rounded-lg border border-line px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold text-ink">
            Kategori
            <select name="category_id" required className="mt-1 block h-11 w-full rounded-lg border border-line bg-white px-3 font-normal">
              {(categoriesResult.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-ink">
            Bulan laporan
            <input name="period" type="month" required className="mt-1 block h-11 w-full rounded-lg border border-line px-3 font-normal" />
          </label>
          <button disabled={!categoriesResult.data?.length} className="h-11 rounded-lg bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-50 md:col-start-4">Buat sebagai draft</button>
        </form>
        {categoriesResult.error ? <p className="mt-3 text-sm text-red-700">Kategori tidak dapat dimuat: {categoriesResult.error.message}</p> : null}
      </section>

      <form className="mb-4 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-4">
        <input name="search" defaultValue={params.search} placeholder="Cari judul laporan" className="h-10 rounded-lg border border-line px-3 text-sm sm:col-span-2" />
        <select name="category" defaultValue={params.category ?? ""} className="h-10 rounded-lg border border-line bg-white px-3 text-sm">
          <option value="">Semua kategori</option>
          {(categoriesResult.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <select name="status" defaultValue={params.status ?? ""} className="h-10 rounded-lg border border-line bg-white px-3 text-sm">
          <option value="">Semua status</option><option value="draft">Draft</option><option value="review">Review</option><option value="published">Published</option><option value="archived">Archived</option>
        </select>
        <button className="h-10 rounded-lg border border-brand px-4 text-sm font-bold text-brand sm:col-start-4">Terapkan filter</button>
      </form>

      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        {reportsResult.error ? <p className="p-6 text-sm text-red-800">Laporan tidak dapat dimuat: {reportsResult.error.message}</p> : !reportsResult.data?.length ? <p className="p-6 text-sm text-muted">Tidak ada laporan untuk filter ini.</p> : (
          <ul className="divide-y divide-line">
            {reportsResult.data.map((report) => (
              <li key={report.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <Link href={`/admin/laporan/${report.id}`} className="font-semibold text-brand-dark hover:underline">{report.title}</Link>
                  <p className="mt-1 text-sm text-muted">{report.report_categories?.[0]?.name ?? "Kategori tidak tersedia"} · {reportPeriodLabel(report.period_month, report.period_year)} · {report.status}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/admin/laporan/${report.id}`} className="rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:border-brand">Detail</Link>
                  <DeleteReportButton id={report.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
