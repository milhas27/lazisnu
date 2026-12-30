"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  categories,
  periodLabel,
  periods,
  reports,
  years,
  monthNames,
  monthsOfYear,
  type CategoryId,
} from "@/lib/reports/data";
import { cardClass, SelectField } from "./shared";

const PAGE_SIZE = 6;

export function ReportArchive({ categoryId }: { categoryId?: CategoryId }) {
  const [year, setYear] = useState(years[0]);
  const [month, setMonth] = useState(0);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = periods
    .filter((period) => period.year === year && (month === 0 || period.month === month))
    .reverse();
  const visible = filtered.slice(0, limit);

  const categoryName = categories.find((category) => category.id === categoryId)?.name;

  return (
    <div className={cardClass}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="font-heading text-xl font-bold text-ink">
          {categoryName ? `Arsip ${categoryName}` : "Arsip Laporan Bulanan"}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <SelectField
            label="Tahun arsip"
            value={year}
            options={years.map((value) => ({ value, label: String(value) }))}
            onChange={(value) => {
              setYear(value);
              setMonth(0);
              setLimit(PAGE_SIZE);
            }}
          />
          <SelectField
            label="Bulan arsip"
            value={month}
            options={[
              { value: 0, label: "Semua bulan" },
              ...monthsOfYear(year).map((value) => ({ value, label: monthNames[value - 1] })),
            ]}
            onChange={(value) => {
              setMonth(value);
              setLimit(PAGE_SIZE);
            }}
          />
        </div>
      </div>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {visible.map((period) => {
          const periodReports = reports.filter(
            (report) =>
              report.period.id === period.id &&
              (!categoryId || report.category.id === categoryId),
          );
          const publishedAt = periodReports[0]?.publishedAt;
          const href = categoryId
            ? `/laporan/${categoryId}/${period.id}`
            : `/laporan/bulan/${period.id}`;
          const summary = categoryId
            ? categoryName
            : periodReports.map((report) => report.category.name.replace("Laporan ", "")).join(", ");

          return (
            <li
              key={period.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-semibold text-ink">{periodLabel(period)}</p>
                <p className="mt-1 text-sm text-muted">
                  {summary} · Dipublikasikan {publishedAt} (ilustrasi)
                </p>
              </div>
              <Link
                href={href}
                aria-label={`Buka laporan ${periodLabel(period)}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
              >
                {categoryId ? "Buka Laporan" : "Buka arsip"}
                <ArrowRightIcon className="size-4" />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {visible.length} dari {filtered.length} bulan
        </p>
        {limit < filtered.length ? (
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE_SIZE)}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Tampilkan lebih banyak
          </button>
        ) : null}
      </div>
    </div>
  );
}
