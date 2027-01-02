import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TransparencySection } from "@/components/home/TransparencySection";

export const metadata: Metadata = {
  title: "Transparansi",
  description:
    "Informasi transparansi dan akuntabilitas pengelolaan dana NU CARE-LAZISNU Kabupaten Pati.",
  alternates: {
    canonical: "/transparansi",
  },
};

export default function TransparansiPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Transparansi" }]}
        eyebrow="Laporan"
        title="Transparansi Pengelolaan Dana"
        description="Halaman ini menampilkan ringkasan dan laporan pengelolaan dana. Angka dan dokumen akan ditampilkan setelah data resmi tersedia."
      />
      <TransparencySection />
    </>
  );
}
