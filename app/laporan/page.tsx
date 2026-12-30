import type { Metadata } from "next";
import { CategoryCards } from "@/components/laporan/CategoryCards";
import { ReportArchive } from "@/components/laporan/ReportArchive";
import { ReportDashboard } from "@/components/laporan/ReportDashboard";
import { DownloadArea } from "@/components/laporan/shared";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Laporan Keuangan",
  description: "Transparansi Pengelolaan Dana NU CARE–LAZISNU Kabupaten Pati.",
};

export default function LaporanPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Laporan Keuangan" }]}
        eyebrow="Laporan"
        title="Laporan Keuangan"
        description="Transparansi Pengelolaan Dana NU CARE–LAZISNU Kabupaten Pati."
      />
      <div className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-14 px-5 py-10 md:gap-20 md:px-8 md:py-14">
          <ReportDashboard />
          <CategoryCards />
          <ReportArchive />
          <DownloadArea periodText="yang tersedia di arsip" />
        </div>
      </div>
    </>
  );
}
