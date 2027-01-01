"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import { categories, monthNames, type CategoryId } from "@/lib/reports/data";
import { cardClass, SelectField } from "./shared";

export type ArchiveCategory = { id: CategoryId; name: string };
export type ArchivePeriod = { id: string; year: number; month: number; categories: ArchiveCategory[] };

const PAGE_SIZE = 6;

export function ReportArchive({ categoryId, periods = [] }: { categoryId?: CategoryId; periods?: ArchivePeriod[] }) {
  const years = useMemo(() => [...new Set(periods.map((period) => period.year))].sort((a, b) => b - a), [periods]);
  const [year, setYear] = useState(years[0] ?? new Date().getFullYear());
  const [month, setMonth] = useState(0);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const categoryName = categories.find((category) => category.id === categoryId)?.name;
  const selectedYear = years.includes(year) ? year : (years[0] ?? year);
  const months = periods.filter((period) => period.year === selectedYear).map((period) => period.month).sort((a, b) => a - b);
  const filtered = periods
    .filter((period) => period.year === selectedYear && (month === 0 || period.month === month))
    .filter((period) => !categoryId || period.categories.some((item) => item.id === categoryId))
    .sort((a, b) => b.year - a.year || b.month - a.month);
  const visible = filtered.slice(0, limit);

  return (
    <div className={cardClass}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="font-heading text-xl font-bold text-ink">{categoryName ? `Arsip ${categoryName}` : "Arsip Laporan Bulanan"}</h2>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <SelectField label="Tahun arsip" value={selectedYear} options={years.map((value) => ({ value, label: String(value) }))} onChange={(value) => { setYear(value); setMonth(0); setLimit(PAGE_SIZE); }} />
          <SelectField label="Bulan arsip" value={month} options={[{ value: 0, label: "Semua bulan" }, ...months.map((value) => ({ value, label: monthNames[value - 1] }))]} onChange={(value) => { setMonth(value); setLimit(PAGE_SIZE); }} />
        </div>
      </div>

      {visible.length === 0 ? <p className="mt-6 border-y border-line py-6 text-sm text-muted">Belum ada arsip laporan yang dapat ditampilkan.</p> : <ul className="mt-6 divide-y divide-line border-y border-line">
        {visible.map((period) => {
          const availableCategories = categoryId ? period.categories.filter((item) => item.id === categoryId) : period.categories;
          const summary = availableCategories.map((item) => item.name.replace(/^Laporan /, "")).join(", ");
          const href = categoryId ? `/laporan/${categoryId}/${period.id}` : `/laporan/bulan/${period.id}`;
          return <li key={period.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0"><p className="font-semibold text-ink">{monthNames[period.month - 1]} {period.year}</p><p className="mt-1 text-sm text-muted">{summary}</p></div>
            <Link href={href} aria-label={`Buka laporan ${monthNames[period.month - 1]} ${period.year}`} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white">
              {categoryId ? "Buka Laporan" : "Buka arsip"}<ArrowRightIcon className="size-4" />
            </Link>
          </li>;
        })}
      </ul>}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">Menampilkan {visible.length} dari {filtered.length} bulan</p>
        {limit < filtered.length ? <button type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">Tampilkan lebih banyak</button> : null}
      </div>
    </div>
  );
}
