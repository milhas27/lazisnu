import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandedPageHero, PageSectionHeading } from "@/components/layout/PageHero";
import { PaymentPanel } from "@/components/zakat/PaymentPanel";
import { ZakatCalculator } from "@/components/zakat/ZakatCalculator";
import { zakatConfig } from "@/lib/zakat/config";
import { getSiteSetting } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Kalkulator Zakat",
  description:
    "Hitung berbagai jenis zakat berdasarkan nisab, kadar, dan ketentuan masing-masing.",
  alternates: {
    canonical: "/zakat",
  },
};

async function ZakatContent() {
  const setting = await getSiteSetting("zakat");

  const positiveNumber = (value: unknown, fallback: number) =>
    typeof value === "number" && Number.isFinite(value) && value > 0
      ? value
      : fallback;

  const rate =
    typeof setting?.zakatRate === "number" &&
    Number.isFinite(setting.zakatRate) &&
    setting.zakatRate > 0 &&
    setting.zakatRate <= 1
      ? setting.zakatRate
      : zakatConfig.zakatRate;

  const config = {
    ...zakatConfig,
    goldPricePerGramIdr: positiveNumber(
      setting?.goldPricePerGramIdr,
      zakatConfig.goldPricePerGramIdr,
    ),
    nisabGoldGrams: positiveNumber(
      setting?.nisabGoldGrams,
      zakatConfig.nisabGoldGrams,
    ),
    zakatRate: rate,
    priceReferenceDate:
      typeof setting?.goldPricePerGramIdr === "number" &&
      Number.isFinite(setting.goldPricePerGramIdr) &&
      setting.goldPricePerGramIdr > 0
        ? "Pengaturan harga pada website"
        : zakatConfig.priceReferenceDate,
  };

  return (
    <>
      <BrandedPageHero
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Layanan ZISWAF", href: "/layanan-ziswaf" },
          { label: "Kalkulator Zakat" },
        ]}
        eyebrow="Layanan ZISWAF"
        title="Hitung Zakatmu dengan Kalkulator Zakat"
        artCaption={
          <>
            PERHITUNGAN BERBAGAI JENIS ZAKAT
            <br />
            NU CARE-LAZISNU KABUPATEN PATI
          </>
        }
        bottomText="Menghitung zakat dengan mudah sesuai jenis harta dan ketentuannya"
        showArtCard={false}
      />

      <main className="bg-surface">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
          <section aria-labelledby="zakat-section-title">
            <PageSectionHeading
              id="zakat-section-title"
              eyebrow="Perhitungan zakat"
              title="Pilih dan Hitung Jenis Zakat Anda"
              description="Tersedia perhitungan zakat mal, emas dan perak, perdagangan, saham, peternakan, pertanian, perusahaan, properti, pertambangan, profesi, pendapatan jasa, tambak, dan fitrah."
            />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
              <ZakatCalculator config={config} />
              <PaymentPanel />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

export default function ZakatPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-muted">
          Memuat konfigurasi zakat…
        </div>
      }
    >
      <ZakatContent />
    </Suspense>
  );
}
