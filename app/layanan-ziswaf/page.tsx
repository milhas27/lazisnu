import type { Metadata } from "next";
import Link from "next/link";
import { BrandedPageHero, PageSectionHeading } from "@/components/layout/PageHero";
import { PaymentPanel } from "@/components/zakat/PaymentPanel";
import { PaymentScrollButton } from "@/components/zakat/PaymentScrollButton";
import { ArrowRightIcon, GiftIcon, HeartIcon, WalletIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Layanan ZISWAF",
  description:
    "Ringkasan layanan Zakat, Infak, Sedekah, dan Wakaf di LAZISNU Kabupaten Pati.",
  alternates: {
    canonical: "/layanan-ziswaf",
  },
};

const services = [
  {
    id: "zakat",
    title: "Zakat",
    description:
      "Zakat adalah kewajiban menyisihkan sebagian harta yang telah memenuhi ketentuan syariat untuk disalurkan kepada yang berhak menerimanya.",
    icon: <WalletIcon className="size-6" />,
    ctaLabel: "Buka Kalkulator Zakat",
    href: "/zakat",
  },
  {
    id: "infak",
    title: "Infak",
    description:
      "Infak adalah pemberian harta di jalan kebaikan yang tidak terikat ketentuan jumlah tertentu, untuk mendukung kegiatan sosial.",
    icon: <HeartIcon className="size-6" />,
    ctaLabel: "Tunaikan Sekarang",
  },
  {
    id: "sedekah",
    title: "Sedekah",
    description:
      "Sedekah adalah pemberian sukarela kepada sesama, baik berupa harta maupun tenaga, sebagai bentuk kepedulian sosial.",
    icon: <GiftIcon className="size-6" />,
    ctaLabel: "Tunaikan Sekarang",
  },
  {
    id: "wakaf",
    title: "Wakaf",
    description:
      "Wakaf adalah penahanan aset untuk dimanfaatkan secara berkelanjutan sesuai tujuan wakif, sehingga manfaatnya berlangsung dalam jangka panjang.",
    icon: <HeartIcon className="size-6" />,
    ctaLabel: "Tunaikan Sekarang",
  },
];

export default function LayananZiswafPage() {
  return (
    <>
      <BrandedPageHero
        breadcrumb={[
          { label: "Beranda", href: "/" },
          { label: "Layanan ZISWAF" },
        ]}
        eyebrow="Layanan ZISWAF"
        title="Tunaikan Zakat, Infak, Sedekah, dan Wakaf"
        description="Kenali layanan ZISWAF dan pilih cara berkontribusi melalui NU CARE-LAZISNU Kabupaten Pati."
        artCaption={<>LAYANAN ZAKAT, INFAK, SEDEKAH, DAN WAKAF<br />KABUPATEN PATI</>}
        bottomText="Menebar manfaat melalui layanan ibadah dan kepedulian"
        showArtCard={false}
      />

      <main className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <section aria-labelledby="pilihan-layanan-title">
          <PageSectionHeading
            id="pilihan-layanan-title"
            eyebrow="Pilihan layanan"
            title="Layanan Ibadah dan Kebaikan"
            description="Pilih jenis layanan yang ingin Anda tunaikan bersama NU CARE-LAZISNU Kabupaten Pati."
          />

          <ul className="grid gap-5 md:grid-cols-2 md:gap-6">
            {services.map((service) => (
              <li
                key={service.id}
                id={service.id}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl focus-within:border-brand/50 focus-within:shadow-lg md:p-8"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-brand-soft/60 opacity-70 transition-transform duration-500 ease-out group-hover:scale-125"
                />
                <div className="relative flex items-start justify-between gap-4">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-brand/10 bg-brand-soft text-brand shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
                    {service.icon}
                  </span>
                  <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                    Layanan {service.title}
                  </span>
                </div>

                <div className="relative mt-6 flex flex-1 flex-col gap-3">
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-ink">
                    {service.title}
                  </h2>
                  <p className="max-w-xl text-sm leading-7 text-muted md:text-base">
                    {service.description}
                  </p>
                </div>

                <div className="relative mt-7">
                  {service.href ? (
                    <Link
                      href={service.href}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 py-3 font-heading text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      {service.ctaLabel}
                      <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  ) : (
                    <PaymentScrollButton
                      targetId="informasi-pembayaran"
                      label={service.ctaLabel}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="informasi-pembayaran"
          aria-labelledby="kanal-pembayaran-title"
          className="mt-14 scroll-mt-24 border-t border-line pt-10 md:mt-20 md:pt-14"
        >
          <PageSectionHeading
            id="kanal-pembayaran-title"
            eyebrow="Kanal pembayaran"
            title="Tunaikan melalui kanal resmi kami"
            description="Informasi rekening dan kanal pembayaran resmi NU CARE-LAZISNU PCNU Kabupaten Pati."
          />
          <PaymentPanel />
        </section>
      </main>
    </>
  );
}
