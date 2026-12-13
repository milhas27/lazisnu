import {
  CalculatorIcon,
  GiftIcon,
  HeartIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { ZisServiceCard } from "./ZisServiceCard";

const services = [
  {
    href: "/layanan-ziswaf",
    title: "Zakat Mal & Fitrah",
    description: "Penyaluran zakat mal dan zakat fitrah dikelola secara amanah.",
    linkLabel: "Pelajari Zakat",
    icon: <WalletIcon className="size-6" />,
  },
  {
    href: "/program",
    title: "Gerakan Qurban Peduli",
    description: "Program qurban untuk menjangkau mustahik di seluruh Kabupaten Pati.",
    linkLabel: "Lihat Program",
    icon: <HeartIcon className="size-6" />,
  },
  {
    href: "/program",
    title: "Sedekah Subuh & Yatim",
    description: "Program sedekah dan dukungan bagi anak yatim dan dhuafa.",
    linkLabel: "Lihat Program",
    icon: <GiftIcon className="size-6" />,
  },
  {
    href: "/zakat",
    title: "Kalkulator Zakat",
    description: "Perhitungan zakat akan tersedia setelah nisab dan ketentuannya diverifikasi.",
    linkLabel: "Buka Kalkulator",
    icon: <CalculatorIcon className="size-6" />,
  },
];

export function QuickActions() {
  return (
    <section
      aria-labelledby="quick-actions-title"
      className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.6px] text-brand">
          Layanan ZISWAF
        </p>
        <h2
          id="quick-actions-title"
          className="mt-3 font-heading text-3xl font-extrabold leading-tight text-brand-dark md:text-4xl"
        >
          Pilihan Tunaikan Ibadah Sosial
        </h2>
        <span aria-hidden="true" className="mx-auto mt-5 block h-1 w-14 rounded-full bg-linear-to-r from-brand to-accent" />
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {services.map((service) => (
          <ZisServiceCard key={service.title} {...service} />
        ))}
      </div>
    </section>
  );
}
