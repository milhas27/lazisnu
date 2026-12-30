import Link from "next/link";
import {
  ArrowRightIcon,
  GiftIcon,
  HeartIcon,
  ShieldIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { SectionHeading } from "@/components/home/SectionHeading";
import { categories, type CategoryId } from "@/lib/reports/data";

const icons: Record<CategoryId, (props: { className?: string }) => React.ReactNode> = {
  ziswaf: HeartIcon,
  "koin-mwc": WalletIcon,
  "donasi-bencana": ShieldIcon,
  "jual-beli-kaleng": GiftIcon,
  "rekap-donatur": UsersIcon,
};

export function CategoryCards() {
  return (
    <section aria-labelledby="kategori-title">
      <SectionHeading id="kategori-title" eyebrow="Kategori" title="Kategori Laporan" />
      <ul className="mt-10 flex flex-wrap justify-center gap-5">
        {categories.map((category) => {
          const Icon = icons[category.id];
          return (
            <li key={category.id} className="w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]">
              <Link
                href={`/laporan/${category.id}`}
                className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:border-brand hover:shadow-md"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold text-ink">{category.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted">{category.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand">
                  Lihat detail
                  <ArrowRightIcon className="size-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
