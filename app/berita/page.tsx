import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { NewsCard } from "@/components/home/NewsCard";
import { newsArticles } from "@/lib/news/data";

export const metadata: Metadata = {
  title: "Berita & Dokumentasi",
  description: "Berita dan dokumentasi kegiatan NU Care-LAZISNU Kabupaten Pati.",
};

export default function BeritaPage() {
  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Berita" }]}
        eyebrow="Dokumentasi"
        title="Berita & Dokumentasi"
        description="Kabar kegiatan dan dokumentasi LAZISNU Kabupaten Pati."
      />

      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <p className="mb-8 rounded-xl border border-accent/40 bg-amber-50 px-4 py-3 text-sm text-ink">
          <span className="font-semibold">Konten Demo.</span> Artikel di halaman ini adalah contoh tampilan. Integrasi Blogger belum terhubung, sehingga bukan berita resmi.
        </p>

        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {newsArticles.map((article) => (
            <li key={article.slug} className="flex">
              <NewsCard
                href={`/berita/${article.slug}`}
                imageLabel={`Placeholder gambar ${article.title}`}
                category={article.category}
                title={article.title}
                summary={article.excerpt}
                date={article.dateLabel}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
