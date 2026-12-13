"use client";

import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";

type HistoryItem = { year: string; text: string };

type HistoryTimelineProps = {
  items: HistoryItem[];
};

export function HistoryTimeline({ items }: HistoryTimelineProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = items[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === items.length - 1;

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Pilih tahun" className="flex flex-wrap gap-2">
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={item.year}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveIndex(index)}
              className={`rounded-full border px-4 py-1.5 font-heading text-base font-bold transition-colors ${
                isActive
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-muted hover:border-brand hover:text-brand"
              }`}
            >
              {item.year}
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="flex flex-col gap-6 rounded-2xl border border-line bg-brand-soft p-6 md:flex-row md:items-center md:justify-between md:p-8"
      >
        <div className="space-y-3">
          <p className="font-heading text-4xl font-extrabold text-brand md:text-5xl">{active.year}</p>
          <p className="max-w-xl text-lg leading-8 text-ink">{active.text}</p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            aria-label="Sebelumnya"
            onClick={() => setActiveIndex((index) => index - 1)}
            disabled={isFirst}
            className="flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeftIcon className="size-5" />
          </button>
          <span className="min-w-14 text-center text-base text-muted">
            {activeIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            aria-label="Berikutnya"
            onClick={() => setActiveIndex((index) => index + 1)}
            disabled={isLast}
            className="flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowRightIcon className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
