import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { categories, type CategoryId } from "@/lib/reports/data";
import { reportCategorySlugFromDatabaseId } from "@/lib/reports/category-ids";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { reportPeriodLabel } from "@/lib/reports/period";
export const instant = false;

type Props = PageProps<"/laporan/bulan/[periode]">;
type ReportRow = { id: string; title: string; category_id: string };

async function getPeriodReports(period: string) {
  if (!/^\d{4}-\d{2}$/.test(period)) return null;
  const [year, month] = period.split("-").map(Number);
  if (month < 1 || month > 12) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reports")
    .select("id, title, category_id")
    .eq("period_year", year)
    .eq("period_month", month)
    .eq("status", "published");
  if (error) throw error;
  return (data ?? []) as unknown as ReportRow[];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { periode } = await params;
  if (!/^\d{4}-\d{2}$/.test(periode)) return { title: "Laporan tidak ditemukan" };
  const [year, month] = periode.split("-").map(Number);
  return { title: `Arsip Laporan ${reportPeriodLabel(month, year)}` };
}

export default async function LaporanBulanPage({ params }: Props) {
  const { periode } = await params;
  const [year, month] = /^\d{4}-\d{2}$/.test(periode) ? periode.split("-").map(Number) : [0, 0];
  let reports: ReportRow[] | null;
  try {
    reports = await getPeriodReports(periode);
  } catch {
    return <PageHeader breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Laporan Keuangan", href: "/laporan" }]} eyebrow="Arsip laporan" title="Laporan belum tersedia" description="Data laporan belum dapat dimuat. Silakan coba kembali." />;
  }
  if (!reports || reports.length === 0) notFound();

  const entries = reports
    .map((report) => ({ ...report, categorySlug: reportCategorySlugFromDatabaseId(report.category_id) }))
    .filter((report): report is ReportRow & { categorySlug: CategoryId } => report.categorySlug !== null);

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Laporan Keuangan", href: "/laporan" }, { label: "Arsip Bulanan" }]}
        eyebrow="Arsip laporan bulanan"
        title={`Laporan ${reportPeriodLabel(month, year)}`}
        description="Pilih kategori laporan untuk melihat ringkasan dan rincian yang telah dipublikasikan."
      />
      <div className="bg-surface">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-10 md:px-8 md:py-14">
          <ul className="grid gap-4 md:grid-cols-2">
            {entries.map((report) => {
              const slug = report.categorySlug;
              const categoryName = categories.find((category) => category.id === slug)?.name ?? "Laporan";
              return (
                <li key={report.id}>
                  <Link href={`/laporan/${slug}/${periode}`} className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:border-brand hover:shadow-md">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand">{categoryName}</p>
                    <h2 className="mt-2 font-heading text-lg font-bold text-ink">{report.title}</h2>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand">Lihat laporan <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/laporan" className="mt-8 inline-block text-sm font-semibold text-brand hover:underline">← Kembali ke Laporan Keuangan</Link>
        </div>
      </div>
    </>
  );
}
