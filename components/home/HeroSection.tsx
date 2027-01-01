"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

type HeroTagline = {
  before: string;
  highlight: string;
  after: string;
};

type HeroSlide = {
  src: string;
  alt: string;
  tagline: HeroTagline;
};

const heroSlides: HeroSlide[] = [
  {
    src: "/images/hero/hero-masjid.webp",
    alt: "Kebersamaan masyarakat di masjid dalam kegiatan NU CARE LAZISNU",
    tagline: {
      before: "Menebar Kebaikan, ",
      highlight: "Menguatkan Kemandirian Umat",
      after: " di Pati",
    },
  },
  {
    src: "/images/hero/hero-kebersamaan.webp",
    alt: "Kunjungan dan kegiatan kebersamaan bersama masyarakat",
    tagline: {
      before: "Amanah Mengelola Zakat, ",
      highlight: "Infak, dan Sedekah",
      after: "",
    },
  },
  {
    src: "/images/hero/hero-musyawarah.webp",
    alt: "Musyawarah dan koordinasi pengurus bersama masyarakat",
    tagline: {
      before: "Profesional dan Transparan ",
      highlight: "untuk Mustahik",
      after: " di Kabupaten Pati",
    },
  },
];

const AUTOPLAY_MS = 3000;

export function HeroSection() {
  const total = heroSlides.length;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (total < 2) return;

    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(id);
  }, [total]);

  return (
    <>
      <style>{`
        .home-profile-hero {
          position: relative;
          isolation: isolate;
          width: 100%;
          height: 720px;
          min-height: 720px;
          overflow: hidden;
          color: #fff;
          background: #00391d;
          font-family: inherit;
        }

        .home-profile-hero * {
          box-sizing: border-box;
        }

        .home-profile-hero-slides,
        .home-profile-hero-slide,
        .home-profile-hero-slide img,
        .home-profile-hero-overlay {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .home-profile-hero-slides {
          z-index: -2;
        }

        .home-profile-hero-slide {
          overflow: hidden;
          transition: opacity 1.15s cubic-bezier(.22,1,.36,1);
          will-change: opacity;
        }

        .home-profile-hero-slide img {
          object-fit: cover;
          object-position: center 52%;
          transform: scale(1.015);
          filter: saturate(.92) contrast(1.04);
        }

        /* Overlay gambar */
        .home-profile-hero-overlay {
          z-index: -1;
          pointer-events: none;
          background:
            linear-gradient(
              90deg,
              rgba(0, 0, 0, .78) 0%,
              rgba(0, 0, 0, .66) 34%,
              rgba(0, 0, 0, .38) 66%,
              rgba(0, 0, 0, .34) 100%
            ),
            linear-gradient(
              0deg,
              rgba(0, 0, 0, .30),
              rgba(0, 0, 0, .16)
            );
        }

        /* Container utama */
        .home-profile-hero-inner {
          position: relative;
          z-index: 1;
          display: flex;
          width: min(1280px, 100%);
          height: 100%;
          min-height: 0;
          flex-direction: column;
          justify-content: center;
          margin-inline: auto;
          padding: 42px 32px 64px;
        }

        .home-profile-hero-breadcrumb {
          display: flex;
          flex: 0 0 auto;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: clamp(54px, 8vh, 86px);
          color: rgba(255,255,255,.72);
          font-size: 13px;
        }

        .home-profile-hero-breadcrumb a {
          transition: color .2s ease;
        }

        .home-profile-hero-breadcrumb a:hover {
          color: #fff;
        }

        /*
         * Konten dibuat memiliki tinggi minimum yang konsisten.
         * Ini menjaga posisi tombol tetap sama pada setiap slide.
         */
        .home-profile-hero-copy {
          display: flex;
          flex: 0 0 auto;
          flex-direction: column;
          width: min(760px, 72%);
          min-height: 470px;
          animation: home-profile-copy-in .75s cubic-bezier(.22,1,.36,1) both;
        }

        .home-profile-hero-tag {
          display: inline-block;
          flex: 0 0 auto;
          align-self: flex-start;
          padding-bottom: 9px;
          border-bottom: 2px solid #a8e5b9;
          color: rgba(255,255,255,.96);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
          text-transform: uppercase;
        }

        .home-profile-hero h1 {
          flex: 0 0 auto;
          max-width: 790px;
          min-height: calc(3 * 1.1em);
          margin-top: 25px;
          color: #fff;
          font-family: inherit;
          font-size: clamp(38px, 5.2vw, 68px);
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.048em;
          text-wrap: balance;
          text-shadow: 0 3px 22px rgba(0,0,0,.34);
        }

        .home-profile-hero-highlight {
          color: #b5e7c2;
          text-shadow: 0 3px 22px rgba(0,0,0,.34);
        }

        .home-profile-hero-description {
          flex: 0 0 auto;
          max-width: 620px;
          margin-top: 22px;
          color: rgba(255,255,255,.88);
          font-size: 16px;
          line-height: 1.9;
          text-shadow: 0 2px 14px rgba(0,0,0,.38);
        }

        /*
         * Tombol selalu terdorong ke bagian bawah area konten.
         * Padding menjaga jarak minimum dari deskripsi.
         */
        .home-profile-hero-actions {
          display: flex;
          flex: 0 0 auto;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: auto;
          padding-top: 34px;
        }

        .home-profile-hero-button {
          position: relative;
          isolation: isolate;
          display: inline-flex;
          min-height: 54px;
          align-items: center;
          justify-content: center;
          gap: 15px;
          overflow: hidden;
          padding: 0 27px;
          border: 1px solid rgba(255,255,255,.82);
          border-radius: 999px;
          color: #003e20;
          background: #fff;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: -.01em;
          box-shadow: 0 8px 24px rgba(0,0,0,.22);
          transition:
            transform .35s cubic-bezier(.22,1,.36,1),
            box-shadow .35s ease;
        }

        .home-profile-hero-button:hover {
          transform: translateY(-2px);
          color: #003e20;
          background: #fff;
          box-shadow: 0 13px 30px rgba(0,0,0,.28);
        }

        .home-profile-hero-button:active {
          transform: translateY(0) scale(.99);
        }

        .home-profile-hero-button:focus-visible {
          outline: 3px solid #b5e7c2;
          outline-offset: 5px;
        }

        .home-profile-hero-cta-icon-wrap {
          display: inline-flex;
          width: 31px;
          height: 31px;
          flex: 0 0 31px;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          color: #fff;
          background: linear-gradient(145deg, #08733e, #003e20);
        }

        @keyframes home-profile-copy-in {
          from {
            opacity: 0;
            filter: blur(3px);
            transform: translate3d(0, 12px, 0);
          }

          to {
            opacity: 1;
            filter: blur(0);
            transform: translate3d(0, 0, 0);
          }
        }

        /* Desktop */
        @media (min-width: 900px) {
          .home-profile-hero,
          .home-profile-hero-inner {
            height: 760px;
            min-height: 760px;
          }

          .home-profile-hero-inner {
            padding-inline: 48px;
          }

          .home-profile-hero-breadcrumb {
            margin-bottom: 72px;
          }

          .home-profile-hero-copy {
            min-height: 550px;
          }

          .home-profile-hero h1 {
            min-height: calc(4 * 1.1em);
          }
        }

        /* Mobile */
        @media (max-width: 639px) {
          .home-profile-hero,
          .home-profile-hero-inner {
            height: 760px;
            min-height: 760px;
          }

          .home-profile-hero-inner {
            justify-content: center;
            padding: 30px 22px 48px;
          }

          .home-profile-hero-breadcrumb {
            margin-bottom: 58px;
          }

          .home-profile-hero-copy {
            width: 100%;
            min-height: 570px;
          }

          .home-profile-hero h1 {
            min-height: calc(5 * 1.1em);
            font-size: clamp(35px, 10vw, 48px);
          }

          .home-profile-hero-description {
            font-size: 14px;
            line-height: 1.8;
          }

          .home-profile-hero-actions {
            margin-top: auto;
            padding-top: 28px;
          }

          .home-profile-hero-button {
            width: 100%;
          }

          .home-profile-hero-overlay {
            background:
              linear-gradient(
                90deg,
                rgba(0,0,0,.76),
                rgba(0,0,0,.48)
              ),
              linear-gradient(
                0deg,
                rgba(0,0,0,.42),
                rgba(0,0,0,.20)
              );
          }

          .home-profile-hero-slide img {
            object-position: center center;
          }
        }

        /* Menghormati preferensi pengurangan animasi */
        @media (prefers-reduced-motion: reduce) {
          .home-profile-hero *,
          .home-profile-hero *::before,
          .home-profile-hero *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <section
        aria-labelledby="hero-title"
        aria-roledescription="carousel"
        aria-label="Pesan utama NU CARE"
        className="home-profile-hero"
        data-slide={index}
      >
        {/* Background carousel */}
        <div className="home-profile-hero-slides" aria-hidden="true">
          {heroSlides.map((slide, i) => (
            <div
              key={slide.src}
              className="home-profile-hero-slide"
              style={{ opacity: i === index ? 1 : 0 }}
            >
              <Image
                src={slide.src}
                alt=""
                fill
                sizes="100vw"
                quality={90}
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {/* Overlay */}
        <div
          aria-hidden="true"
          className="home-profile-hero-overlay"
        />

        {/* Konten Hero */}
        <div className="home-profile-hero-inner">
          <nav
            aria-label="Breadcrumb"
            className="home-profile-hero-breadcrumb"
          >
            <Link href="/">Beranda</Link>

            <span aria-hidden="true">/</span>

            <span
              className="font-semibold text-white"
              aria-current="page"
            >
              Beranda
            </span>
          </nav>

          <div
            key={`copy-${index}`}
            className="home-profile-hero-copy"
          >
            <span className="home-profile-hero-tag">
              {siteConfig.headerSubtitle}
            </span>

            <h1 id="hero-title">
              {heroSlides[index].tagline.before}
              <span className="home-profile-hero-highlight">
                {heroSlides[index].tagline.highlight}
              </span>
              {heroSlides[index].tagline.after}
            </h1>

            <p className="home-profile-hero-description">
              {siteConfig.description}
            </p>

            <div className="home-profile-hero-actions">
              <Link
                href="/layanan-ziswaf"
                className="home-profile-hero-button"
              >
                <span>Ayo Tunaikan</span>

                <span
                  className="home-profile-hero-cta-icon-wrap"
                  aria-hidden="true"
                >
                  <ArrowRightIcon className="size-4" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}