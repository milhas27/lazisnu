import { PageHeader } from "@/components/layout/PageHeader";
import { ReportArchive, type ArchivePeriod } from "@/components/laporan/ReportArchive";
import { categories, type CategoryId } from "@/lib/reports/data";
import { reportCategoryDatabaseIds } from "@/lib/reports/category-ids";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type PublishedReport = { period_month: number; period_year: number };

export async function PublishedCategoryArchive({ categoryId }: { categoryId: CategoryId }) {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return null;

  let periods: ArchivePeriod[] = [];
  let failed = false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("reports")
      .select("period_month, period_year")
      .eq("category_id", reportCategoryDatabaseIds[categoryId])
      .eq("status", "published")
      .order("period_year", { ascending: false })
      .order("period_month", { ascending: false });
    if (error) throw error;
    const unique = new Map<string, ArchivePeriod>();
    for (const report of (data ?? []) as PublishedReport[]) {
      const id = `${report.period_year}-${String(report.period_month).padStart(2, "0")}`;
      unique.set(id, {
        id,
        year: report.period_year,
        month: report.period_month,
        categories: [{ id: categoryId, name: category.name }],
      });
    }
    periods = [...unique.values()];
  } catch {
    failed = true;
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Laporan Keuangan", href: "/laporan" }, { label: category.name }]}
        eyebrow="Kategori laporan"
        title={category.name}
        description={category.description}
      />
      <div className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 py-10 md:px-8 md:py-14">
          {failed ? <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">Arsip laporan belum dapat dimuat.</p> : <ReportArchive categoryId={categoryId} periods={periods} />}
        </div>
      </div>
    </>
  );
}
