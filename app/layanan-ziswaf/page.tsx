import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArrowRightIcon, GiftIcon, HeartIcon, WalletIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Layanan ZISWAF",
  description: "Ringkasan layanan Zakat, Infak, Sedekah, dan Wakaf di LAZISNU Kabupaten Pati.",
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
    ctaLabel: "Lihat Program",
    href: "/program",
  },
  {
    id: "sedekah",
    title: "Sedekah",
    description:
      "Sedekah adalah pemberian sukarela kepada sesama, baik berupa harta maupun tenaga, sebagai bentuk kepedulian sosial.",
    icon: <GiftIcon className="size-6" />,
    ctaLabel: "Lihat Program",
    href: "/program",
  },
  {
    id: "wakaf",
    title: "Wakaf",
    description:
      "Wakaf adalah penahanan aset untuk dimanfaatkan secara berkelanjutan sesuai tujuan wakif, sehingga manfaatnya berlangsung dalam jangka panjang.",
    icon: <HeartIcon className="size-6" />,
    ctaLabel: "Lihat Program",
    href: "/program",
  },
];

export default function LayananZiswafPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Layanan ZISWAF" }]}
        eyebrow="Layanan ZISWAF"
        title="Tunaikan Zakat, Infak, Sedekah, dan Wakaf"
        description="Ringkasan singkat setiap layanan. Perhitungan zakat dan informasi pembayaran resmi akan tersedia setelah data terverifikasi."
      />

      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <ul className="grid gap-6 md:grid-cols-2">
          {services.map((service) => (
            <li
              key={service.id}
              id={service.id}
              className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                {service.icon}
              </span>
              <div className="flex flex-1 flex-col gap-3">
                <h2 className="font-heading text-xl font-bold text-ink">{service.title}</h2>
                <p className="text-sm leading-6 text-muted md:text-base md:leading-7">
                  {service.description}
                </p>
              </div>
              <Link
                href={service.href}
                className="inline-flex w-fit items-center gap-2 rounded-lg border border-brand px-5 py-2.5 font-heading text-sm font-semibold text-brand transition hover:bg-brand-soft"
              >
                {service.ctaLabel}
                <ArrowRightIcon className="size-4" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface p-6 text-sm leading-6 text-muted">
          Donasi online belum tersedia. Silakan gunakan informasi pembayaran resmi setelah data rekening tersedia.
        </div>
      </div>
    </>
  );
}
