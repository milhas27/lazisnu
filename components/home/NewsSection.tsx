import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

const newsItems = [
  {
    href: "/berita",
    imageLabel: "Placeholder gambar berita 1",
    category: "Kategori",
    title: "Judul berita menunggu data resmi",
    summary: "Ringkasan berita akan diambil dari sumber Blogger setelah Blog ID tersedia.",
    date: "Tanggal menunggu data",
  },
  {
    href: "/berita",
    imageLabel: "Placeholder gambar berita 2",
    category: "Kategori",
    title: "Judul berita menunggu data resmi",
    summary: "Ringkasan berita akan diambil dari sumber Blogger setelah Blog ID tersedia.",
    date: "Tanggal menunggu data",
  },
  {
    href: "/berita",
    imageLabel: "Placeholder gambar berita 3",
    category: "Kategori",
    title: "Judul berita menunggu data resmi",
    summary: "Ringkasan berita akan diambil dari sumber Blogger setelah Blog ID tersedia.",
    date: "Tanggal menunggu data",
  },
];

export function NewsSection() {
  return (
    <section aria-labelledby="news-title" className="bg-surface">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <SectionHeading id="news-title" eyebrow="Dokumentasi" title="Berita & Dokumentasi" />

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {newsItems.map((item, index) => (
            <NewsCard key={index} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
