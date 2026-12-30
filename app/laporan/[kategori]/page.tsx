import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportArchive } from "@/components/laporan/ReportArchive";
import { IllustrationNotice } from "@/components/laporan/shared";
import { PageHeader } from "@/components/layout/PageHeader";
import { categories } from "@/lib/reports/data";

export function generateStaticParams() {
  return categories.map((category) => ({ kategori: category.id }));
}

const findCategory = (id: string) => categories.find((category) => category.id === id);

export async function generateMetadata({
  params,
}: PageProps<"/laporan/[kategori]">): Promise<Metadata> {
  const category = findCategory((await params).kategori);
  return { title: category?.name, description: category?.description };
}

export default async function KategoriLaporanPage({ params }: PageProps<"/laporan/[kategori]">) {
  const category = findCategory((await params).kategori);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Laporan Keuangan", href: "/laporan" },
          { label: category.name },
        ]}
        eyebrow="Kategori laporan"
        title={category.name}
        description={category.description}
      />
      <div className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 py-10 md:px-8 md:py-14">
          <IllustrationNotice />
          <ReportArchive key={category.id} categoryId={category.id} />
        </div>
      </div>
    </>
  );
}
