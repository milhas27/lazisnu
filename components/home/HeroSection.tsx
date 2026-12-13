"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import { siteConfig } from "@/lib/site-config";

type HeroTagline = { before: string; highlight: string; after: string };
type HeroSlide = { src: string | null; alt: string; tagline: HeroTagline };

// src null berarti foto resmi belum tersedia; slot tampil sebagai latar hijau tanpa foto.
const heroSlides: HeroSlide[] = [
  {
    src: null,
    alt: "Foto hero 1 menunggu aset resmi",
    tagline: {
      before: "Menebar Kebaikan, ",
      highlight: "Menguatkan Kemandirian Umat",
      after: " di Pati.",
    },
  },
  {
    src: null,
    alt: "Foto hero 2 menunggu aset resmi",
    tagline: {
      before: "Amanah Mengelola Zakat, ",
      highlight: "Infak, dan Sedekah",
      after: ".",
    },
  },
  {
    src: null,
    alt: "Foto hero 3 menunggu aset resmi",
    tagline: {
      before: "Profesional dan Transparan ",
      highlight: "untuk Mustahik",
      after: " di Kabupaten Pati.",
    },
  },
];

const AUTOPLAY_MS = 5000;

export function HeroSection() {
  const total = heroSlides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || total < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, total]);

  const goTo = (next: number) => setIndex((next + total) % total);
  const active = heroSlides[index];

  return (
    <section
      aria-labelledby="hero-title"
      aria-roledescription="carousel"
      aria-label="Galeri foto hero"
      className="relative isolate overflow-hidden bg-brand-deep text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      {heroSlides.map((slide, i) => (
        <div
          key={slide.alt}
          aria-roledescription="slide"
          aria-label={`${i + 1} dari ${total}`}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {slide.src ? (
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="100vw"
              className="object-cover"
              priority={i === 0}
            />
          ) : (
            <div className="size-full bg-brand" />
          )}
        </div>
      ))}
      <div aria-hidden="true" className="absolute inset-0 bg-brand-deep/85" />

      <div className="relative mx-auto grid w-full max-w-[1280px] items-center gap-12 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-2 lg:gap-10 lg:py-24">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <p className="rounded-full border border-white/20 bg-white px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-[0.6px] text-brand">
            {siteConfig.headerSubtitle}
          </p>

          <h1
            id="hero-title"
            className="font-heading text-4xl font-extrabold leading-[1.1] text-white sm:text-5xl lg:text-[56px]"
          >
            {active.tagline.before}
            <span className="text-accent">{active.tagline.highlight}</span>
            {active.tagline.after}
          </h1>

          <p className="max-w-xl text-base leading-7 text-brand-soft md:text-lg">
            {siteConfig.description}
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              href="/layanan-ziswaf"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 font-heading text-sm font-semibold text-ink transition hover:opacity-90"
            >
              Donasi Sekarang
            </Link>
            <Link
              href="/program"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white px-6 font-heading text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Pelajari Program Unggulan
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Foto sebelumnya"
              className="flex size-9 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <div className="flex gap-2">
              {heroSlides.map((slide, i) => (
                <button
                  key={slide.alt}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Tampilkan foto ${i + 1}`}
                  aria-current={i === index}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? "w-6 bg-accent" : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Foto berikutnya"
              className="flex size-9 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex min-w-0 justify-start lg:justify-end lg:self-end">
          <div className="w-full rounded-2xl border border-line bg-white p-5 text-ink shadow-lg sm:w-64">
            <p className="font-heading text-2xl font-extrabold text-brand-dark">
              Belum tersedia
            </p>
            <p className="mt-1 text-sm leading-5 text-muted">
              Statistik penyaluran akan ditampilkan setelah data resmi tersedia.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
