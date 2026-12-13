import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center gap-5 px-5 py-20 text-center md:px-8">
      <p className="font-heading text-sm font-bold uppercase tracking-[0.6px] text-brand">Error 404</p>
      <h1 className="font-heading text-3xl font-extrabold text-brand-dark md:text-4xl">
        Halaman tidak ditemukan
      </h1>
      <p className="max-w-md text-base leading-7 text-muted">
        Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>
      <Link
        href="/"
        className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand px-6 font-heading text-sm font-semibold text-white"
      >
        Kembali ke Beranda
        <ArrowRightIcon className="size-4" />
      </Link>
    </section>
  );
}
