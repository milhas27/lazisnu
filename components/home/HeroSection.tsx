import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-brand-soft/50"
    >
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-2 lg:gap-10 lg:py-24">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <p className="rounded-full border border-brand/20 bg-white px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-[0.6px] text-brand">
            {siteConfig.headerSubtitle}
          </p>

          <h1
            id="hero-title"
            className="font-heading text-4xl font-extrabold leading-[1.1] text-brand-dark sm:text-5xl lg:text-[56px]"
          >
            Menebar Kebaikan,{" "}
            <span className="text-brand">Menguatkan Kemandirian Umat</span> di Pati.
          </h1>

          <p className="max-w-xl text-base leading-7 text-muted md:text-lg">
            {siteConfig.description}
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <button
              type="button"
              disabled
              title="Segera tersedia"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 font-heading text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-70"
            >
              Donasi Sekarang
            </button>
            <Link
              href="/program"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-brand px-6 font-heading text-sm font-semibold text-brand transition hover:bg-brand-soft"
            >
              Pelajari Program Unggulan
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>

        <div className="relative min-w-0">
          <div
            role="img"
            aria-label="Placeholder foto hero, menunggu aset resmi"
            className="flex aspect-[4/3] w-full items-center justify-center rounded-3xl border border-dashed border-brand/40 bg-white text-sm font-semibold uppercase tracking-[0.6px] text-brand/70"
          >
            Foto hero menunggu aset resmi
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-lg sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0 sm:w-64">
            <p className="font-heading text-2xl font-extrabold text-brand-dark">
              Belum tersedia
            </p>
            <p className="mt-1 text-sm leading-5 text-muted">
              Statistik penyaluran akan ditampilkan setelah data resmi tersedia.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
