"use client";

import { useState } from "react";
import { ActivityIcon, NewspaperIcon, WalletIcon, HeartIcon } from "@/components/ui/icons";
import {
  formatRupiah,
  monthNames,
  monthlyTotals,
  monthsOfYear,
  periodLabel,
  reports,
  years,
} from "@/lib/reports/data";
import { BalanceChart, ComparisonChart, ContributionChart } from "./Charts";
import { IllustrationNotice, SelectField } from "./shared";

export function ReportDashboard() {
  const [year, setYear] = useState(years[0]);
  const [month, setMonth] = useState(0);

  const yearData = monthlyTotals.filter((item) => item.year === year);
  const selected = month === 0 ? yearData : yearData.filter((item) => item.month === month);
  const label =
    month !== 0
      ? periodLabel({ year, month })
      : `Januari–${monthNames[yearData.length - 1]} ${year}`;
  const publishedCount = reports.filter((report) =>
    selected.some((item) => item.id === report.period.id),
  ).length;

  const summaries = [
    {
      label: "Total Pemasukan",
      value: formatRupiah(selected.reduce((sum, item) => sum + item.income, 0)),
      icon: HeartIcon,
    },
    {
      label: "Total Pengeluaran",
      value: formatRupiah(selected.reduce((sum, item) => sum + item.expense, 0)),
      icon: ActivityIcon,
    },
    {
      label: "Saldo Akhir",
      value: formatRupiah(selected[selected.length - 1].balance),
      icon: WalletIcon,
    },
    { label: "Jumlah Laporan Diterbitkan", value: String(publishedCount), icon: NewspaperIcon },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <SelectField
            label="Bulan"
            value={month}
            options={[
              { value: 0, label: "Semua bulan" },
              ...monthsOfYear(year).map((value) => ({ value, label: monthNames[value - 1] })),
            ]}
            onChange={setMonth}
          />
          <SelectField
            label="Tahun"
            value={year}
            options={years.map((value) => ({ value, label: String(value) }))}
            onChange={(value) => {
              setYear(value);
              if (month > monthsOfYear(value).length) setMonth(0);
            }}
          />
        </div>
        <div aria-live="polite" className="md:text-right">
          <p className="text-sm text-muted">Periode {label}</p>
          <p className="mt-1.5 inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark">
            Status: Dipublikasikan (ilustrasi)
          </p>
        </div>
      </div>

      <IllustrationNotice />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaries.map((summary) => (
          <li key={summary.label} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-muted">{summary.label}</p>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <summary.icon className="size-5" />
              </span>
            </div>
            <p className="mt-3 break-words font-heading text-2xl font-extrabold text-brand-dark">
              {summary.value}
            </p>
            <p className="mt-2 text-xs text-muted">Data ilustrasi</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <ComparisonChart data={yearData} selectedMonth={month} />
        <BalanceChart data={yearData} selectedMonth={month} />
      </div>
      <ContributionChart periods={selected} label={label} />
    </div>
  );
}
