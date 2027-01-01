import type { Metadata } from "next";
import { PublishedCategoryArchive } from "@/components/laporan/PublishedCategoryArchive";
export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Jual Beli Kaleng",
  description: "Arsip laporan jual beli kaleng NU CARE-LAZISNU Kabupaten Pati.",
};

export default function CanSalesPage() {
  return <PublishedCategoryArchive categoryId="jual-beli-kaleng" />;
}
