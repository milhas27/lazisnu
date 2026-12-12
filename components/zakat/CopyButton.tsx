"use client";

import { useState } from "react";

type CopyButtonProps = {
  value: string | null;
};

export function CopyButton({ value }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      className="shrink-0 rounded-lg border border-brand px-3 py-2 font-heading text-xs font-semibold text-brand transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent"
    >
      {copied ? "Tersalin" : "Salin"}
    </button>
  );
}
