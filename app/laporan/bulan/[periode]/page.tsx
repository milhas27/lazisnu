import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadArea, IllustrationNotice } from "@/components/laporan/shared";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  categories,
  categoryAmounts,
  donorCount,
  formatRupiah,
  periodLabel,
  periods,
  reports,
} from "@/lib/reports/data";

type Props = PageProps<"/laporan/bulan/[periode]">;

export function generateStaticParams() {
  return periods.map((period) => ({ periode: period.id }));
}

async function findPeriod(params: Props["params"]) {
  const { periode } = await params;
  return periods.find((period) => period.id === periode);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const period = await findPeriod(params);
  return { title: period && `Laporan ${periodLabel(period)}` };
}

export default async function LaporanBulanPage({ params }: Props) {
  const period = await findPeriod(params);
  if (!period) notFound();

  const publishedAt = reports.find((report) => report.period.id === period.id)?.publishedAt;

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Laporan Keuangan", href: "/laporan" },
          { label: periodLabel(period) },
        ]}
        eyebrow="Laporan bulanan"
        title={`Laporan ${periodLabel(period)}`}
        description={`Dipublikasikan ${publishedAt} (ilustrasi). Pilih jenis laporan untuk melihat detailnya.`}
      />
      <div className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 py-10 md:px-8 md:py-14">
          <IllustrationNotice />
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => {
              const figure = category.flow
                ? `${formatRupiah(categoryAmounts(category.id, period).income)} pemasukan`
                : `${donorCount(period).toLocaleString("id-ID")} donatur`;
              return (
                <li key={category.id}>
                  <Link
                    href={`/laporan/${category.id}/${period.id}`}
                    className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-6 shadow-sm hover:border-brand"
                  >
                    <span className="font-heading text-lg font-bold text-ink">{category.name}</span>
                    <span className="text-sm leading-6 text-muted">{category.description}</span>
                    <span className="mt-auto flex items-center justify-between gap-3 pt-3 text-sm">
                      <span className="font-semibold text-brand-dark">{figure}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-brand">
                        Buka
                        <ArrowRightIcon className="size-4" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <DownloadArea periodText={periodLabel(period)} />
          <Link
            href="/laporan"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-brand hover:text-brand-dark"
          >
            Kembali ke arsip laporan
          </Link>
        </div>
      </div>
    </>
  );
}
