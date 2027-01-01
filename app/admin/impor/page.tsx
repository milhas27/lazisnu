import Link from "next/link";
import { ImportPreview } from "@/components/admin/ImportPreview";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminImportPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string; batches?: string }> }) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [reportsResult, batchesResult, booksResult] = await Promise.all([
    supabase.from("reports").select("id, title, period_month, period_year").order("period_year", { ascending: false }).order("period_month", { ascending: false }).limit(500),
    supabase.from("import_batches").select("id, file_name, report_id, status, total_rows, created_at").order("created_at", { ascending: false }).limit(50),
    supabase.from("report_books").select("id, report_id, opening_balance, closing_balance").limit(5000),
  ]);
  const reportNames = new Map((reportsResult.data ?? []).map((report) => [report.id, report.title]));
  return <div className="mx-auto max-w-6xl">
    <Link href="/admin" className="text-sm font-semibold text-brand hover:underline">← Dashboard</Link>
    <header className="mb-7 mt-4"><p className="text-sm font-semibold text-brand">Administrasi</p><h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Impor Excel</h1><p className="mt-2 text-sm text-muted">Impor kontribusi donatur dengan review Admin dan commit atomik di database.</p></header>
    {query.error ? <p role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">Impor tidak dapat diproses. Periksa format file, mapping, dan koneksi Supabase.</p> : null}
    {query.notice === "staged" ? <p role="status" className="mb-5 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">Workbook tersimpan sebagai {query.batches ?? "beberapa"} batch terpisah berdasarkan laporan. Periksa setiap batch pada riwayat.</p> : null}
    {reportsResult.error || batchesResult.error ? <p className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">Daftar laporan atau batch impor belum dapat dimuat.</p> : null}
    <ImportPreview reports={reportsResult.data ?? []} books={booksResult.data ?? []} />
    <section className="mt-8 overflow-hidden rounded-2xl border border-line bg-white shadow-sm"><div className="border-b border-line p-5"><h2 className="font-heading text-lg font-bold">Riwayat batch</h2></div>{batchesResult.data?.length ? <ul className="divide-y divide-line">{batchesResult.data.map((batch) => <li key={batch.id} className="flex flex-wrap items-center justify-between gap-3 p-5"><div><Link href={`/admin/impor/${batch.id}`} className="font-semibold text-brand-dark hover:underline">{batch.file_name}</Link><p className="mt-1 text-sm text-muted">{reportNames.get(batch.report_id ?? "") ?? "Tanpa laporan"} · {batch.total_rows ?? 0} baris · {new Date(batch.created_at).toLocaleString("id-ID")}</p></div><span className="rounded-full bg-surface px-3 py-1 text-xs font-bold uppercase text-brand-dark">{batch.status}</span></li>)}</ul> : <p className="p-5 text-sm text-muted">Belum ada batch impor.</p>}</section>
  </div>;
}
