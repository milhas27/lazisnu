
import Link from "next/link";

import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

import { getPublishedNews } from "@/lib/news/data";
import { ArrowRightIcon } from "@/components/ui/icons";

export async function NewsSection() {
  const newsArticles = await getPublishedNews(6);

  const featuredArticle = newsArticles[0];
  const supportingArticles = newsArticles.slice(1, 3);
  const additionalArticles = newsArticles.slice(3, 6);

  return (
    <section
      aria-labelledby="news-title"
      className="relative overflow-hidden bg-surface"
    >
      <style>{`
        @keyframes newsEditorialReveal {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .news-editorial-reveal {
          animation: newsEditorialReveal 750ms cubic-bezier(.22,1,.36,1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .news-editorial-reveal {
            animation: none;
          }
        }
      `}</style>

      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 top-20 size-96 rounded-full bg-brand/5 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 bottom-0 size-80 rounded-full bg-brand/5 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">

        {/* Section heading */}
        <div className="news-editorial-reveal">
          <SectionHeading
            id="news-title"
            eyebrow="Informasi & Kegiatan"
            title="Berita & Dokumentasi"
          />
        </div>

        {featuredArticle ? (
          <>
            {/* Editorial Bento Grid */}
            <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-5">

              {/* Featured article */}
              <div
                className="news-editorial-reveal min-w-0 lg:col-span-3"
                style={{ animationDelay: "100ms" }}
              >
                <NewsCard
                  variant="featured"
                  href={`/berita/${featuredArticle.slug}`}
                  imageLabel={`Dokumentasi ${featuredArticle.title}`}
                  imageUrl={featuredArticle.imageUrl}
                  category={featuredArticle.category}
                  title={featuredArticle.title}
                  summary={featuredArticle.excerpt}
                  date={featuredArticle.dateLabel}
                />
              </div>

              {/* Supporting articles */}
              {supportingArticles.length > 0 && (
                <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
                  {supportingArticles.map((article, index) => (
                    <div
                      key={article.slug}
                      className="news-editorial-reveal min-w-0"
                      style={{
                        animationDelay: `${220 + index * 130}ms`,
                      }}
                    >
                      <NewsCard
                        variant="compact"
                        href={`/berita/${article.slug}`}
                        imageLabel={`Dokumentasi ${article.title}`}
                        imageUrl={article.imageUrl}
                        category={article.category}
                        title={article.title}
                        summary={article.excerpt}
                        date={article.dateLabel}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Additional news */}
            {additionalArticles.length > 0 && (
              <div className="mt-14">

                <div
                  className="news-editorial-reveal mb-7 flex items-end justify-between gap-4"
                  style={{ animationDelay: "400ms" }}
                >
                  <h3 className="font-heading text-xl font-bold text-brand-dark sm:text-2xl">
                    Berita Terbaru Lainnya
                  </h3>

                  <span className="hidden text-xs text-muted sm:block">
                    3 berita terbaru
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {additionalArticles.map((article, index) => (
                    <div
                      key={article.slug}
                      className="news-editorial-reveal min-w-0"
                      style={{
                        animationDelay: `${480 + index * 130}ms`,
                      }}
                    >
                      <NewsCard
                        variant="default"
                        href={`/berita/${article.slug}`}
                        imageLabel={`Dokumentasi ${article.title}`}
                        imageUrl={article.imageUrl}
                        category={article.category}
                        title={article.title}
                        summary={article.excerpt}
                        date={article.dateLabel}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="news-editorial-reveal mt-10 rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <ArrowRightIcon className="size-6 -rotate-45" />
            </div>

            <h3 className="mt-5 font-heading text-lg font-bold text-ink">
              Berita resmi belum tersedia
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Nantikan informasi terbaru dan dokumentasi kegiatan
              NU CARE–LAZISNU Kabupaten Pati melalui halaman berita kami.
            </p>
          </div>
        )}

        {/* Single bottom action */}
        {newsArticles.length > 0 && (
          <div
            className="news-editorial-reveal mt-12 flex justify-center"
            style={{ animationDelay: "700ms" }}
          >
            <Link
              href="/berita"
              className="group inline-flex items-center gap-3 rounded-full border border-brand/20 bg-white px-7 py-3.5 font-heading text-sm font-bold text-brand shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:bg-brand hover:text-white hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              Jelajahi Semua Berita
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
