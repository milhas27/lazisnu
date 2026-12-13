"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type HeroSlide = { src: string | null; alt: string };

// src null berarti foto resmi belum tersedia; slot tampil sebagai placeholder.
const heroSlides: HeroSlide[] = [
  { src: null, alt: "Foto hero 1 menunggu aset resmi" },
  { src: null, alt: "Foto hero 2 menunggu aset resmi" },
  { src: null, alt: "Foto hero 3 menunggu aset resmi" },
];

const AUTOPLAY_MS = 5000;

export function HeroCarousel() {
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

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri foto hero"
      className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-dashed border-brand/40 bg-white"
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
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
            i === index ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {slide.src ? (
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              priority={i === 0}
            />
          ) : (
            <span
              role="img"
              aria-label={slide.alt}
              className="text-sm font-semibold uppercase tracking-[0.6px] text-brand/70"
            >
              Foto hero menunggu aset resmi
            </span>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={() => goTo(index - 1)}
        aria-label="Foto sebelumnya"
        className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-dark shadow transition hover:bg-white"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => goTo(index + 1)}
        aria-label="Foto berikutnya"
        className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-dark shadow transition hover:bg-white"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {heroSlides.map((slide, i) => (
          <button
            key={slide.alt}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Tampilkan foto ${i + 1}`}
            aria-current={i === index}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-6 bg-brand" : "w-2 bg-brand/40 hover:bg-brand/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
