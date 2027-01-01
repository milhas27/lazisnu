import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublishedCategoryArchive } from "@/components/laporan/PublishedCategoryArchive";
import { categories, type CategoryId } from "@/lib/reports/data";
export const instant = false;

type Props = PageProps<"/laporan/[kategori]">;
function findCategory(value: string) {
  return categories.find((category) => category.id === value) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = findCategory((await params).kategori);
  return { title: category?.name ?? "Kategori laporan", description: category?.description };
}

export default async function KategoriLaporanPage({ params }: Props) {
  const category = findCategory((await params).kategori);
  if (!category) notFound();
  return <PublishedCategoryArchive categoryId={category.id as CategoryId} />;
}
