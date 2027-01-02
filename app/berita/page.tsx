import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";

import { Newsroom } from "@/components/news/Newsroom";
import { getPublishedNews } from "@/lib/news/data";

export const metadata: Metadata = {
  title: "Berita & Dokumentasi",
  description:
    "Berita, informasi, dan dokumentasi kegiatan NU CARE–LAZISNU Kabupaten Pati.",
  alternates: {
    canonical: "/berita",
  },
};

function NewsHero() {
  return (
    <>
      <style>{`
        .news-page-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          color: white;
          background:
            radial-gradient(ellipse at 83% 14%, rgba(132, 213, 155, .25), transparent 29%),
            radial-gradient(ellipse at 7% 100%, rgba(39, 139, 82, .25), transparent 38%),
            linear-gradient(118deg, #00391d 0%, #005a2e 52%, #08733e 100%);
        }

        .news-page-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          top: -245px;
          right: -155px;
          width: 620px;
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.10);
          border-radius: 50%;
          box-shadow:
            0 0 0 34px rgba(255,255,255,.025),
            0 0 0 82px rgba(255,255,255,.02),
            0 0 0 138px rgba(255,255,255,.015);
          pointer-events: none;
        }

        .news-page-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .13;
          background-image: radial-gradient(rgba(255,255,255,.7) .8px, transparent .8px);
          background-size: 23px 23px;
          mask-image: linear-gradient(90deg, black, transparent 85%);
          pointer-events: none;
        }

        .news-page-hero-inner {
          position: relative;
          z-index: 1;
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 40px 20px 76px;
        }

        .news-page-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 62px;
          color: rgba(255,255,255,.65);
          font-size: 13px;
        }

        .news-page-breadcrumb a { transition: color .25s ease; }
        .news-page-breadcrumb a:hover { color: white; }

        .news-page-hero-grid {
          display: grid;
          align-items: center;
          gap: 48px;
        }

        .news-page-hero-copy {
          max-width: 720px;
          animation: news-page-rise .85s cubic-bezier(.2,.7,.2,1) both;
        }

        .news-page-hero-tag {
          display: inline-block;
          padding-bottom: 9px;
          border-bottom: 2px solid #a8e5b9;
          color: rgba(255,255,255,.94);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
          text-transform: uppercase;
        }

        .news-page-hero h1 {
          max-width: 790px;
          margin-top: 25px;
          font-size: clamp(36px, 5.3vw, 66px);
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.048em;
          text-wrap: balance;
          text-shadow: 0 8px 30px rgba(0,0,0,.12);
        }

        .news-page-hero-description {
          max-width: 620px;
          margin-top: 22px;
          color: rgba(255,255,255,.76);
          font-size: 16px;
          line-height: 1.9;
        }

        .news-page-hero-art {
          position: relative;
          display: flex;
          min-height: 310px;
          align-items: center;
          justify-content: center;
          animation: news-page-rise .85s .16s cubic-bezier(.2,.7,.2,1) both;
        }

        .news-page-orbit {
          position: absolute;
          width: min(310px, 78vw);
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.17);
          border-radius: 50%;
          animation: news-page-rotate 36s linear infinite;
        }

        .news-page-orbit::before,
        .news-page-orbit::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 50%;
        }

        .news-page-orbit::before { inset: 22px; }
        .news-page-orbit::after { inset: 48px; }

        .news-page-orbit-dot {
          position: absolute;
          top: 19%;
          right: 13%;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #b2e7bf;
          box-shadow: 0 0 24px rgba(178,231,191,.8);
        }


        .news-page-hero-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 64px;
          color: rgba(255,255,255,.6);
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .news-page-hero-bottom::before {
          content: "";
          width: 34px;
          height: 1px;
          background: rgba(255,255,255,.55);
        }

        @keyframes news-page-rise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }


        @keyframes news-page-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (min-width: 640px) {
          .news-page-hero-inner { padding-inline: 32px; }
        }

        @media (min-width: 900px) {
          .news-page-hero-inner { padding-top: 43px; padding-bottom: 67px; }
          .news-page-hero-grid {
            grid-template-columns: minmax(0, 1.35fr) minmax(300px, .65fr);
            gap: 30px;
          }
        }

        @media (max-width: 639px) {
          .news-page-hero-inner { padding-top: 27px; padding-bottom: 48px; }
          .news-page-breadcrumb { margin-bottom: 42px; }
          .news-page-hero-grid { gap: 24px; }
          .news-page-hero-description { font-size: 14px; }
          .news-page-hero-art { min-height: 275px; }
          .news-page-orbit { width: 260px; }
          .news-page-hero-bottom { margin-top: 42px; line-height: 1.7; }
        }

        @media (prefers-reduced-motion: reduce) {
          .news-page-hero *,
          .news-page-hero *::before,
          .news-page-hero *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <section className="news-page-hero">
        <div className="news-page-hero-inner">
          <nav aria-label="Breadcrumb" className="news-page-breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-white" aria-current="page">
              Berita
            </span>
          </nav>

          <div className="news-page-hero-grid">
            <div className="news-page-hero-copy">
              <span className="news-page-hero-tag">
                Informasi & Dokumentasi
              </span>
              <h1>Berita & Dokumentasi NU CARE–LAZISNU Kabupaten Pati</h1>
              <p className="news-page-hero-description">
                Ikuti kabar kegiatan, informasi program, dan dokumentasi berbagai
                ikhtiar kebaikan NU CARE–LAZISNU Kabupaten Pati.
              </p>
            </div>

            <div className="news-page-hero-art" aria-hidden="true">
              <div className="news-page-orbit">
                <span className="news-page-orbit-dot" />
              </div>
            </div>
          </div>

          <div className="news-page-hero-bottom">
            Menyampaikan kabar kebaikan dari Kabupaten Pati
          </div>
        </div>
      </section>
    </>
  );
}

async function BeritaContent() {
  const newsArticles = await getPublishedNews(100);
  return <Newsroom articles={newsArticles} />;
}

export default function BeritaPage() {
  return (
    <main className="news-page">
      <NewsHero />
      <Suspense
        fallback={
          <div className="bg-white p-8 text-center text-sm text-muted">
            Memuat berita…
          </div>
        }
      >
        <BeritaContent />
      </Suspense>
    </main>
  );
}
