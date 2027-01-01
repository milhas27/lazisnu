import type { Metadata } from "next";
import { PublishedCategoryArchive } from "@/components/laporan/PublishedCategoryArchive";
export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Donasi Bencana",
  description: "Arsip laporan donasi bencana NU CARE-LAZISNU Kabupaten Pati.",
};

export default function DisasterDonationPage() {
  return <PublishedCategoryArchive categoryId="donasi-bencana" />;
}
