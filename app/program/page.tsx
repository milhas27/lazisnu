import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProgramCard } from "@/components/home/ProgramCard";
import { ArrowRightIcon } from "@/components/ui/icons";
import { programs } from "@/lib/programs/data";

export const metadata: Metadata = {
  title: "Program",
  description: "Daftar program unggulan dan kategori program LAZISNU Kabupaten Pati.",
};

const categories = [
  { name: "Zakat", description: "Penyaluran dana zakat kepada mustahik sesuai ketentuan syariat." },
  { name: "Infak", description: "Dukungan infak untuk kegiatan sosial dan kemanusiaan." },
  { name: "Sedekah", description: "Program sedekah yang menjangkau anak yatim dan dhuafa." },
  { name: "Wakaf", description: "Pengelolaan aset wakaf untuk manfaat jangka panjang." },
];

export default function ProgramPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Program" }]}
        eyebrow="Program"
        title="Program Unggulan LAZISNU Pati"
        description="Program dikelola untuk menjangkau mustahik dan masyarakat di Kabupaten Pati. Nama, deskripsi, dan progres program akan diperbarui setelah data resmi tersedia."
      />

      <div className="mx-auto w-full max-w-[1280px] space-y-14 px-5 py-14 md:px-8 md:py-20">
        <section aria-labelledby="kategori-title">
          <h2 id="kategori-title" className="font-heading text-2xl font-extrabold text-brand-dark">
            Kategori Program
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pengelompokan program per kategori menunggu data resmi.
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {categories.map((category) => (
              <li key={category.name}>
                <Link
                  href="/layanan-ziswaf"
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
                >
                  <p className="font-heading text-lg font-bold text-ink">{category.name}</p>
                  <p className="text-sm leading-6 text-muted">{category.description}</p>
                  <span className="mt-auto inline-flex items-center gap-2 font-heading text-sm font-semibold text-brand">
                    Lihat layanan
                    <ArrowRightIcon className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="daftar-program-title">
          <h2 id="daftar-program-title" className="font-heading text-2xl font-extrabold text-brand-dark">
            Daftar Program
          </h2>
          <p className="mt-2 text-sm text-muted">
            Judul dan progres di bawah adalah placeholder. Nominal target dan progres tidak ditampilkan sebelum data resmi tersedia.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {programs.map((program) => (
              <ProgramCard key={program.title} {...program} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
