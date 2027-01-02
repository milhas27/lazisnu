
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { MediaPlaceholder } from "@/components/home/MediaPlaceholder";
import { NewsCard } from "@/components/home/NewsCard";
import { NewsShare } from "@/components/news/NewsShare";

import {
  ArrowRightIcon,
  NewspaperIcon,
} from "@/components/ui/icons";

import {
  findNewsArticle,
  getPublishedNews,
} from "@/lib/news/data";

type Props = PageProps<"/berita/[slug]">;

// Daftar lima program unggulan LAZISNU.
const PROGRAM_LABELS = [
  "NU Care Cerdas",
  "NU Care Berdaya",
  "NU Care Sehat",
  "NU Care Damai",
  "NU Care Hijau",
];

/**
 * Mengambil label program unggulan dari seluruh label Blogger.
 * Label umum "Berita" tidak digunakan sebagai kategori utama.
 */
function getProgramLabel(
  labels: string[] = [],
): string | null {
  return (
    PROGRAM_LABELS.find((program) =>
      labels.some(
        (label) =>
          label.trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID") ===
          program.toLocaleLowerCase("id-ID"),
      ),
    ) ?? null
  );
}

/**
 * Menentukan kategori yang ditampilkan.
 * Prioritas pertama adalah label program unggulan.
 */
function getDisplayCategory(
  article: {
    category: string;
    labels?: string[];
  },
): string {
  return getProgramLabel(article.labels ?? []) ?? article.category;
}

// Metadata SEO dinamis untuk setiap artikel berita.
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await findNewsArticle(slug);

  if (!article) {
    return {
      title: "Berita tidak ditemukan",
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/berita/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      images: article.imageUrl
        ? [article.imageUrl]
        : [],
    },
  };
}

async function NewsDetail({
  params,
}: {
  params: Props["params"];
}) {
  const { slug } = await params;

  const article = await findNewsArticle(slug);

  if (!article) {
    notFound();
  }

  // Kategori utama artikel berdasarkan label program Blogger.
  const displayCategory = getDisplayCategory(article);

  // Mengambil artikel lain untuk rekomendasi berita terkait.
  const latestArticles = await getPublishedNews(30);

  const otherArticles = latestArticles.filter(
    (item) => item.slug !== article.slug,
  );

  // Memprioritaskan artikel dari program unggulan yang sama.
  const sameCategory = otherArticles.filter(
    (item) =>
      getDisplayCategory(item).toLocaleLowerCase("id-ID") ===
      displayCategory.toLocaleLowerCase("id-ID"),
  );

  const differentCategory = otherArticles.filter(
    (item) =>
      getDisplayCategory(item).toLocaleLowerCase("id-ID") !==
      displayCategory.toLocaleLowerCase("id-ID"),
  );

  const relatedArticles = [
    ...sameCategory,
    ...differentCategory,
  ].slice(0, 3);

  return (
    <div className="relative overflow-hidden bg-white">

      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-40 top-20 size-96 rounded-full bg-brand/5 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 py-10 md:px-8 md:py-14">

        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: "Beranda", href: "/" },
            { label: "Berita", href: "/berita" },
            { label: article.title },
          ]}
        />

        {/* Main layout */}
        <div className="mt-8 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">

          {/* Main article */}
          <article className="min-w-0">

            {/* Article information */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <span className="rounded-full bg-brand-soft px-4 py-1.5 font-heading text-xs font-bold uppercase tracking-wider text-brand">
                {displayCategory}
              </span>

              <time className="text-xs font-medium text-muted sm:text-sm">
                {article.dateLabel}
              </time>
            </div>

            {/* Article title */}
            <h1 className="mt-6 max-w-4xl font-heading text-3xl font-extrabold leading-tight tracking-tight text-brand-dark sm:text-4xl lg:text-[42px]">
              {article.title}
            </h1>

            {/* Author information */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-line pb-6">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <NewspaperIcon className="size-5" />
              </div>

              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted">
                  Ditulis oleh
                </span>

                <span className="font-heading text-sm font-bold text-ink">
                  {article.author || "NU CARE–LAZISNU Pati"}
                </span>
              </div>
            </div>

            {/* Main image */}
            {article.imageUrl ? (
              <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-surface shadow-sm">
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 850px"
                  className="object-cover"
                  priority
                />
              </div>
            ) : (
              <MediaPlaceholder
                label={`Dokumentasi ${article.title}`}
                icon={<NewspaperIcon className="size-20" />}
                className="mt-8 aspect-[16/9] w-full rounded-2xl"
              />
            )}

            {/* Article body */}
            <div
              className="
                blogger-article-content mt-10
                min-w-0 max-w-none break-words
                text-base leading-[1.9] text-ink
                sm:text-[17px]

                [&_p]:mb-7
                [&_p]:text-left
                [&_p]:leading-[1.9]

                [&_h2]:mb-5
                [&_h2]:mt-12
                [&_h2]:font-heading
                [&_h2]:text-2xl
                [&_h2]:font-bold
                [&_h2]:leading-snug
                [&_h2]:text-brand-dark

                [&_h3]:mb-4
                [&_h3]:mt-10
                [&_h3]:font-heading
                [&_h3]:text-xl
                [&_h3]:font-bold
                [&_h3]:leading-snug
                [&_h3]:text-brand-dark

                [&_h4]:mb-3
                [&_h4]:mt-8
                [&_h4]:font-heading
                [&_h4]:text-lg
                [&_h4]:font-bold
                [&_h4]:text-brand-dark

                [&_strong]:font-bold
                [&_b]:font-bold
                [&_em]:italic
                [&_i]:italic
                [&_u]:underline

                [&_ul]:my-7
                [&_ul]:list-disc
                [&_ul]:pl-7

                [&_ol]:my-7
                [&_ol]:list-decimal
                [&_ol]:pl-7

                [&_li]:my-3
                [&_li]:pl-1

                [&_a]:break-words
                [&_a]:font-medium
                [&_a]:text-brand
                [&_a]:underline
                [&_a]:underline-offset-4

                [&_img]:mx-auto
                [&_img]:my-10
                [&_img]:block
                [&_img]:h-auto
                [&_img]:max-w-full
                [&_img]:rounded-2xl

                [&_figure]:my-10
                [&_figcaption]:mt-3
                [&_figcaption]:text-center
                [&_figcaption]:text-sm
                [&_figcaption]:leading-relaxed
                [&_figcaption]:text-muted

                [&_blockquote]:my-8
                [&_blockquote]:border-l-4
                [&_blockquote]:border-brand
                [&_blockquote]:rounded-r-xl
                [&_blockquote]:bg-surface
                [&_blockquote]:px-6
                [&_blockquote]:py-4
                [&_blockquote]:italic

                [&_pre]:my-7
                [&_pre]:overflow-x-auto
                [&_pre]:whitespace-pre-wrap
                [&_pre]:break-words
                [&_pre]:rounded-xl
                [&_pre]:bg-surface
                [&_pre]:p-5

                [&_table]:my-7
                [&_table]:block
                [&_table]:max-w-full
                [&_table]:overflow-x-auto
                [&_table]:border-collapse

                [&_th]:border
                [&_th]:border-line
                [&_th]:bg-surface
                [&_th]:p-3

                [&_td]:border
                [&_td]:border-line
                [&_td]:p-3
              "
              dangerouslySetInnerHTML={{
                __html: article.contentHtml,
              }}
            />

            {/* Share article */}
            <div className="mt-10 border-y border-line py-7">
              <NewsShare
                title={article.title}
                url={`/berita/${article.slug}`}
              />
            </div>

            {/* Article source information */}
            <div className="mt-6 rounded-xl border border-line bg-surface px-5 py-4">
              <p className="text-xs leading-6 text-muted">
                Artikel ini diterbitkan melalui media informasi
                Blogger NU CARE–LAZISNU Pati.
              </p>
            </div>

            {/* Back button */}
            <Link
              href="/berita"
              className="mt-10 inline-flex items-center gap-2 font-heading text-sm font-semibold text-brand transition-all duration-300 hover:gap-3 hover:text-brand-dark"
            >
              <ArrowRightIcon className="size-4 rotate-180" />
              Kembali ke daftar berita
            </Link>
          </article>

          {/* Related news sidebar */}
          <aside className="min-w-0 lg:sticky lg:top-28">

            {/* Sidebar heading */}
            <div className="border-b border-line pb-5">
              <p className="font-heading text-xs font-bold uppercase tracking-[1.5px] text-brand">
                Informasi
              </p>

              <h2 className="mt-2 font-heading text-xl font-bold text-brand-dark">
                Berita Terkait
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted">
                Artikel lainnya yang mungkin menarik untuk dibaca.
              </p>
            </div>

            {/* Related articles */}
            {relatedArticles.length > 0 ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                {relatedArticles.map((related) => (
                  <NewsCard
                    key={related.slug}
                    variant="default"
                    href={`/berita/${related.slug}`}
                    imageLabel={`Dokumentasi ${related.title}`}
                    imageUrl={related.imageUrl}
                    category={getDisplayCategory(related)}
                    title={related.title}
                    summary={related.excerpt}
                    date={related.dateLabel}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-line bg-surface p-5 text-sm leading-6 text-muted">
                Belum ada berita terkait lainnya.
              </div>
            )}

            {/* Sidebar action */}
            <Link
              href="/berita"
              className="
                group mt-7 flex w-full items-center justify-between gap-4
                rounded-2xl bg-brand px-5 py-4
                font-heading text-sm font-bold text-white
                shadow-md shadow-brand/15
                transition-all duration-300
                hover:-translate-y-1 hover:bg-brand-dark hover:shadow-lg
                focus-visible:outline-2 focus-visible:outline-offset-4
                focus-visible:outline-brand
              "
            >
              <span className="flex flex-col gap-1">
                <span>Jelajahi Semua Berita</span>
                <span className="text-xs font-normal text-white/75">
                  Temukan informasi terbaru LAZISNU Pati
                </span>
              </span>

              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 transition-all duration-300 group-hover:bg-white/25">
                <ArrowRightIcon className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function BeritaDetailPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-muted">
          Memuat artikel…
        </div>
      }
    >
      <NewsDetail params={params} />
    </Suspense>
  );
}
