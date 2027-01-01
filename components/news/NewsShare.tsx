
"use client";

import { useState } from "react";

type NewsShareProps = {
  title: string;
  url: string;
};

type ShareIconName = "whatsapp" | "facebook" | "instagram" | "link";

function ShareIcon({ name }: { name: ShareIconName }) {
  if (name === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.16 1.63 5.97L.06 24l6.25-1.64a11.95 11.95 0 0 0 5.76 1.47h.01c6.58 0 11.93-5.35 11.93-11.93a11.86 11.86 0 0 0-3.49-8.42ZM12.08 21.8a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.47 4.45-9.92 9.93-9.92a9.86 9.86 0 0 1 7.02 2.91 9.86 9.86 0 0 1 2.9 7.03c0 5.47-4.45 9.92-9.92 9.92Zm5.44-7.43c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.77-1.67-2.07-.18-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.38-.28.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.3 1.27.49 1.7.62.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    );
  }

  if (name === "facebook") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
        <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.71 4.53-4.71 1.31 0 2.68.24 2.68.24v2.97H15.83c-1.49 0-1.96.93-1.96 1.89v2.27h3.34l-.53 3.49h-2.81V24C19.61 23.1 24 18.1 24 12.07Z" />
      </svg>
    );
  }

  if (name === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.71-1.71" />
    </svg>
  );
}

export function NewsShare({ title, url }: NewsShareProps) {
  const [feedback, setFeedback] = useState("");

  function getShareUrl() {
    return new URL(url, window.location.origin).toString();
  }

  function shareWhatsApp() {
    const shareUrl = getShareUrl();
    const text = `${title}\n\nBaca selengkapnya: ${shareUrl}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function shareFacebook() {
    const shareUrl = getShareUrl();

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function shareInstagram() {
    const shareUrl = getShareUrl();

    // Instagram tidak menyediakan endpoint web umum
    // untuk membagikan URL artikel secara langsung.
    // Gunakan menu berbagi bawaan perangkat jika tersedia.
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: title,
          url: shareUrl,
        });

        setFeedback("Menu berbagi telah dibuka.");
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback("Tautan disalin. Tempelkan di Instagram.");
    } catch {
      setFeedback("Tidak dapat menyalin tautan. Periksa izin browser.");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setFeedback("Tautan berita berhasil disalin.");

      window.setTimeout(() => {
        setFeedback("");
      }, 2500);
    } catch {
      setFeedback("Gagal menyalin tautan. Periksa izin browser.");
    }
  }

  const buttonClass =
    "flex size-11 items-center justify-center rounded-full border border-line bg-white text-brand-dark shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:bg-brand-soft hover:text-brand hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand";

  return (
    <div className="flex flex-col gap-4">
      <p className="font-heading text-sm font-bold text-brand-dark">
        Bagikan berita
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={shareWhatsApp}
          className={`${buttonClass} hover:text-[#25D366]`}
          aria-label="Bagikan melalui WhatsApp"
          title="WhatsApp"
        >
          <ShareIcon name="whatsapp" />
        </button>

        <button
          type="button"
          onClick={shareFacebook}
          className={`${buttonClass} hover:text-[#1877F2]`}
          aria-label="Bagikan melalui Facebook"
          title="Facebook"
        >
          <ShareIcon name="facebook" />
        </button>

        <button
          type="button"
          onClick={shareInstagram}
          className={`${buttonClass} hover:text-[#C13584]`}
          aria-label="Bagikan melalui Instagram"
          title="Instagram"
        >
          <ShareIcon name="instagram" />
        </button>

        <button
          type="button"
          onClick={copyLink}
          className={buttonClass}
          aria-label="Salin tautan berita"
          title="Salin tautan"
        >
          <ShareIcon name="link" />
        </button>
      </div>

      <p
        className="min-h-4 text-xs text-muted"
        aria-live="polite"
      >
        {feedback}
      </p>
    </div>
  );
}
