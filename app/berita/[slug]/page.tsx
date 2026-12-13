import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { MediaPlaceholder } from "@/components/home/MediaPlaceholder";
import { ArrowRightIcon, NewspaperIcon } from "@/components/ui/icons";
import { findNewsArticle, newsArticles } from "@/lib/news/data";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return newsArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = findNewsArticle(slug);
  if (!article) return { title: "Berita tidak ditemukan" };
  return { title: article.title, description: article.excerpt };
}

export default async function BeritaDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = findNewsArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-12 md:px-8 md:py-16">
      <Breadcrumb
        items={[
          { label: "Beranda", href: "/" },
          { label: "Berita", href: "/berita" },
          { label: article.title },
        ]}
      />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-brand-soft px-3 py-1 font-heading text-xs font-bold uppercase tracking-[0.6px] text-brand">
          {article.category}
        </span>
        <span className="rounded-full bg-amber-50 px-3 py-1 font-heading text-xs font-bold uppercase tracking-[0.6px] text-ink">
          Konten Demo
        </span>
        <time className="text-sm text-muted">{article.dateLabel}</time>
      </div>

      <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight text-brand-dark md:text-4xl">
        {article.title}
      </h1>

      <MediaPlaceholder
        label={`Placeholder gambar ${article.title}`}
        icon={<NewspaperIcon className="size-20" />}
        className="mt-8 aspect-[16/9] w-full rounded-2xl"
      />

      <div className="mt-8 space-y-5 text-base leading-7 text-ink">
        {article.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <Link
        href="/berita"
        className="mt-10 inline-flex items-center gap-2 font-heading text-sm font-semibold text-brand hover:underline"
      >
        <ArrowRightIcon className="size-4 rotate-180" />
        Kembali ke daftar berita
      </Link>
    </article>
  );
}
