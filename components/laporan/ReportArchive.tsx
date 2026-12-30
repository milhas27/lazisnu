"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  monthNames,
  monthsOfYear,
  periodLabel,
  reports,
  years,
  type CategoryId,
} from "@/lib/reports/data";
import { cardClass, SelectField } from "./shared";

const PAGE_SIZE = 3;

export function ReportArchive({ categoryId }: { categoryId?: CategoryId }) {
  const [year, setYear] = useState(years[0]);
  const [month, setMonth] = useState(0);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = reports.filter(
    (report) =>
      report.period.year === year &&
      (month === 0 || report.period.month === month) &&
      (!categoryId || report.category.id === categoryId),
  );

  const groups = Array.from(
    filtered.reduce((map, report) => {
      const list = map.get(report.period.id) ?? [];
      list.push(report);
      map.set(report.period.id, list);
      return map;
    }, new Map<string, typeof filtered>()),
    ([id, items]) => ({ id, period: items[0].period, items }),
  );

  return (
    <div className={cardClass}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="font-heading text-xl font-bold text-ink">Arsip Laporan Bulanan</h2>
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

      <div className="mt-6 flex flex-col gap-6">
        {groups.slice(0, limit).map((group) => (
          <section key={group.id} aria-labelledby={`arsip-${group.id}`}>
            <h3
              id={`arsip-${group.id}`}
              className="font-heading text-base font-bold text-brand-dark"
            >
              {periodLabel(group.period)}
            </h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {group.items.map((report) => (
                <li
                  key={report.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{report.category.name}</p>
                    <p className="mt-1 text-sm text-muted">
                      Dipublikasikan {report.publishedAt} (ilustrasi)
                    </p>
                  </div>
                  <Link
                    href={report.href}
                    aria-label={`Buka ${report.category.name} ${periodLabel(report.period)}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
                  >
                    Buka Laporan
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {Math.min(limit, groups.length)} dari {groups.length} bulan ({filtered.length}{" "}
          laporan)
        </p>
        {limit < groups.length ? (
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
