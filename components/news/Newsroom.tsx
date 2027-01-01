
"use client";

import { useMemo, useState } from "react";

import { NewsCard } from "@/components/home/NewsCard";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { NewsArticle } from "@/lib/news/data";

type NewsroomProps = {
  articles: NewsArticle[];
};

const NEWS_PER_PAGE = 10;

const NEWS_CATEGORIES = [
  "NU Care Cerdas",
  "NU Care Berdaya",
  "NU Care Sehat",
  "NU Care Damai",
  "NU Care Hijau",
] as const;

function normalizeCategory(value: string): string {
  return value.toLocaleLowerCase("id-ID").replace(/[^a-z0-9]/g, "");
}

type PaginationItem = number | "ellipsis";

function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages];
}

export function Newsroom({ articles }: NewsroomProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);

  // Lima filter program dipertahankan tetap seperti kategori program situs.
  const categories = ["Semua", ...NEWS_CATEGORIES];

  // Filter berdasarkan kata kunci dan kategori.
  const filteredArticles = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return articles.filter((article) => {
      const articleCategories = article.categories?.length
        ? article.categories
        : [article.category];

      const matchesCategory =
        activeCategory === "Semua" ||
        articleCategories.some(
          (category) => normalizeCategory(category) === normalizeCategory(activeCategory),
        );

      const searchableContent = [
        article.title,
        article.category,
        ...articleCategories,
        article.excerpt,
        article.author,
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");

      const matchesSearch =
        !keyword || searchableContent.includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [articles, search, activeCategory]);

  // Setiap halaman menampilkan maksimal sepuluh berita.
  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / NEWS_PER_PAGE));
  const activePage = Math.min(currentPage, totalPages);
  const firstItemIndex = (activePage - 1) * NEWS_PER_PAGE;
  const pageArticles = filteredArticles.slice(
    firstItemIndex,
    firstItemIndex + NEWS_PER_PAGE,
  );

  // Susunan editorial dipertahankan: 1 berita utama, hingga 3 berita ringkas,
  // dan hingga 2 berita arsip pada setiap halaman.
  const featuredArticle = pageArticles[0];
  const latestArticles = pageArticles.slice(1, 4);
  const archiveArticles = pageArticles.slice(4);
  const paginationItems = getPaginationItems(activePage, totalPages);
  const firstVisibleNumber = filteredArticles.length ? firstItemIndex + 1 : 0;
  const lastVisibleNumber = Math.min(
    firstItemIndex + pageArticles.length,
    filteredArticles.length,
  );

  function goToPage(page: number) {
    setCurrentPage(page);
    document.getElementById("newsroom-content")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <section className="relative overflow-hidden bg-white">
      <style>{`
        @keyframes newsroomReveal {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .newsroom-reveal {
          animation: newsroomReveal 650ms cubic-bezier(.22,1,.36,1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .newsroom-reveal {
            animation: none;
          }
        }
      `}</style>

      <div className="pointer-events-none absolute -right-40 top-0 size-96 rounded-full bg-brand/5 blur-3xl" />

      <div id="newsroom-content" className="relative mx-auto w-full max-w-[1280px] scroll-mt-24 px-5 py-12 md:px-8 md:py-16">

        {/* Search and category filters */}
        <div className="newsroom-reveal mb-12">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

            {/* Search */}
            <div className="relative w-full lg:max-w-md">
              <label htmlFor="news-search" className="sr-only">
                Cari berita
              </label>

              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>

              <input
                id="news-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari berita atau kegiatan..."
                className="h-12 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-sm text-ink outline-none transition-all duration-300 placeholder:text-muted focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10"
              />
            </div>

            {/* Category filters */}
            <div
              className="flex max-w-full items-center gap-2 overflow-x-auto pb-2 lg:pb-0"
              role="group"
              aria-label="Filter kategori berita"
            >
              {categories.map((category) => {
                const isActive = activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveCategory(category);
                      setCurrentPage(1);
                    }}
                    className={`shrink-0 rounded-full px-4 py-2.5 font-heading text-xs font-bold transition-all duration-300 ${
                      isActive
                        ? "bg-brand text-white shadow-md shadow-brand/20"
                        : "border border-line bg-white text-muted hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-muted" aria-live="polite">
              {filteredArticles.length} berita ditemukan
            </p>

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="text-xs font-semibold text-brand transition-colors hover:text-brand-dark"
              >
                Hapus pencarian
              </button>
            )}
          </div>
        </div>

        {featuredArticle ? (
          <>
            {/* Featured editorial section */}
            <div className="newsroom-reveal">
              <div className="mb-6">
                <h2 className="font-heading text-2xl font-bold text-brand-dark sm:text-3xl">
                    Berita Pilihan
                </h2>
              </div>

              <div className="grid items-stretch gap-5 lg:grid-cols-5">

                {/* Main featured */}
                <div className="min-w-0 h-[420px] sm:h-[520px] lg:col-span-3 lg:h-[650px]">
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

                {/* Latest news sidebar */}
                {latestArticles.length > 0 && (
                  <div className="min-w-0 lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-heading text-base font-bold text-brand-dark">
                        Berita Terbaru
                      </h3>
                      <span className="text-xs text-muted">
                        Terbaru
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                      {latestArticles.map((article, index) => (
                        <div
                          key={article.slug}
                          className="newsroom-reveal min-w-0"
                          style={{
                            animationDelay: `${index * 100}ms`,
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
                  </div>
                )}
              </div>
            </div>

            {/* News archive */}
            {archiveArticles.length > 0 && (
              <div className="mt-16">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
                  <div>
                    <p className="font-heading text-xs font-bold uppercase tracking-[1.5px] text-brand">
                      Arsip Publikasi
                    </p>

                    <h2 className="mt-2 font-heading text-2xl font-bold text-brand-dark sm:text-3xl">
                      Berita Lainnya
                    </h2>

                    <p className="mt-2 text-sm text-muted">
                      Temukan informasi dan dokumentasi kegiatan lainnya.
                    </p>
                  </div>

                  <span className="text-xs font-medium text-muted">
                    {archiveArticles.length} artikel di halaman ini
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {archiveArticles.map((article, index) => (
                    <div
                      key={article.slug}
                      className="newsroom-reveal min-w-0"
                      style={{
                        animationDelay: `${(index % 9) * 70}ms`,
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
          /* Empty search state */
          <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="size-8"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>
            </div>

            <h2 className="mt-5 font-heading text-xl font-bold text-brand-dark">
              Berita tidak ditemukan
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">
              {search || activeCategory !== "Semua"
                ? "Coba gunakan kata kunci atau kategori berita lainnya."
                : "Berita resmi belum tersedia. Nantikan informasi terbaru dari NU CARE–LAZISNU Kabupaten Pati."}
            </p>

            {(search || activeCategory !== "Semua") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("Semua");
                  setCurrentPage(1);
                }}
                className="mt-5 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white transition-colors hover:bg-brand-dark"
              >
                Tampilkan Semua Berita
              </button>
            )}
          </div>
        )}


        {/* Numbered pagination: tetap tampil walau hanya ada satu halaman. */}
        {featuredArticle && (
          <div className="mt-14 border-t border-line pt-8">
            <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
              <p className="text-xs font-medium text-muted" aria-live="polite">
                Menampilkan <span className="font-bold text-ink">{firstVisibleNumber}–{lastVisibleNumber}</span> dari <span className="font-bold text-ink">{filteredArticles.length}</span> berita
                <span className="ml-2 text-muted">· Halaman {activePage} dari {totalPages}</span>
              </p>

              <nav
                aria-label="Navigasi halaman berita"
                className="flex w-full items-center justify-center gap-1.5 sm:w-auto sm:gap-2"
              >
                <button
                  type="button"
                  onClick={() => goToPage(activePage - 1)}
                  disabled={activePage <= 1}
                  aria-label="Ke halaman sebelumnya"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-3 text-xs font-semibold text-brand transition-all duration-200 hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-white sm:px-4"
                >
                  <ArrowRightIcon className="size-4 rotate-180" />
                  <span>Sebelumnya</span>
                </button>

                <div className="flex items-center justify-center gap-1 sm:gap-1.5">
                  {paginationItems.map((item, index) =>
                    item === "ellipsis" ? (
                      <span
                        key={`ellipsis-${index}`}
                        aria-hidden="true"
                        className="flex size-8 items-center justify-center text-sm text-muted sm:size-9"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToPage(item)}
                        aria-label={`Buka halaman ${item}`}
                        aria-current={activePage === item ? "page" : undefined}
                        className={`inline-flex size-9 items-center justify-center rounded-full font-heading text-sm font-bold transition-all duration-200 ${
                          activePage === item
                            ? "bg-brand text-white shadow-md shadow-brand/20 ring-2 ring-brand/15 ring-offset-2"
                            : "text-muted hover:bg-brand-soft hover:text-brand"
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => goToPage(activePage + 1)}
                  disabled={activePage >= totalPages}
                  aria-label="Ke halaman berikutnya"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-3 text-xs font-semibold text-brand transition-all duration-200 hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-white sm:px-4"
                >
                  <span>Berikutnya</span>
                  <ArrowRightIcon className="size-4" />
                </button>
              </nav>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
