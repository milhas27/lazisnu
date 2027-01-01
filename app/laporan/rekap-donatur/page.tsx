import type { Metadata } from "next";
import { PublishedCategoryArchive } from "@/components/laporan/PublishedCategoryArchive";
export const instant = false;

export const metadata: Metadata = {
  title: "Rekapitulasi Donatur",
  description: "Arsip rekapitulasi donatur NU CARE-LAZISNU Kabupaten Pati.",
};

export default function DonorRecapPage() {
  return <PublishedCategoryArchive categoryId="rekap-donatur" />;
}
