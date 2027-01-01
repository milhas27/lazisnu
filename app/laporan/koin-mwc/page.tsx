import type { Metadata } from "next";
import { PublishedCategoryArchive } from "@/components/laporan/PublishedCategoryArchive";
export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Koin MWC",
  description: "Arsip laporan Koin MWC NU CARE-LAZISNU Kabupaten Pati.",
};

export default function KoinMwcPage() {
  return <PublishedCategoryArchive categoryId="koin-mwc" />;
}
