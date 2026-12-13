import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PaymentPanel } from "@/components/zakat/PaymentPanel";
import { ZakatCalculator } from "@/components/zakat/ZakatCalculator";

export const metadata: Metadata = {
  title: "Kalkulator Zakat",
  description: "Kalkulator zakat penghasilan, emas dan tabungan, serta perdagangan LAZISNU Kabupaten Pati.",
};

export default function ZakatPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Layanan ZISWAF", href: "/layanan-ziswaf" },
          { label: "Kalkulator Zakat" },
        ]}
        eyebrow="Layanan ZISWAF"
        title="Kalkulator Zakat"
        description="Hitung estimasi zakat dari penghasilan, emas dan tabungan, atau perdagangan. Nominal zakat final belum ditampilkan sampai parameter resmi terverifikasi."
      />

      <div className="bg-surface">
        <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <ZakatCalculator />
          <PaymentPanel />
        </div>
      </div>
    </>
  );
}
