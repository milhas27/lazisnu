"use client";

import { useMemo, useState } from "react";
import { ActivityIcon, NewspaperIcon, WalletIcon, HeartIcon } from "@/components/ui/icons";
import { formatRupiah, monthNames, type CategoryId } from "@/lib/reports/data";
import { BalanceChart, ComparisonChart, ContributionChart, type ChartPeriod } from "./Charts";
import { SelectField } from "./shared";

export type DashboardCategoryTotal = {
  id: CategoryId;
  name: string;
  color: string;
  monthlyIncome: Record<string, number>;
};

type Props = {
  data: ChartPeriod[];
  categoryTotals: DashboardCategoryTotal[];
};

export function ReportDashboard({ data, categoryTotals }: Props) {
  const availableYears = useMemo(
    () => [...new Set(data.map((item) => item.year))].sort((a, b) => b - a),
    [data],
  );
  const [year, setYear] = useState<number>(availableYears[0] ?? new Date().getFullYear());
  const [month, setMonth] = useState(0);

  const selectedYear = availableYears.includes(year) ? year : (availableYears[0] ?? year);
  const yearData = data.filter((item) => item.year === selectedYear).sort((a, b) => a.month - b.month);
  const selected = month === 0 ? yearData : yearData.filter((item) => item.month === month);

  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
        <h2 className="font-heading text-xl font-bold text-ink">Ringkasan Laporan Keuangan</h2>
        <p className="mt-3 text-sm text-muted">Belum ada laporan yang dipublikasikan.</p>
      </div>
    );
  }

  const firstMonth = selected[0]?.month ?? 1;
  const lastMonth = selected[selected.length - 1]?.month ?? firstMonth;
  const label = month !== 0
    ? `${monthNames[month - 1]} ${selectedYear}`
    : `${monthNames[firstMonth - 1]}–${monthNames[lastMonth - 1]} ${selectedYear}`;
  const latest = selected[selected.length - 1];
  const publishedCount = selected.reduce((sum, item) => sum + item.reportCount, 0);
  const selectedPeriodIds = new Set(selected.map((item) => item.id));
  const selectedCategories = categoryTotals.map((category) => ({
    id: category.id,
    name: category.name,
    color: category.color,
    income: Object.entries(category.monthlyIncome)
      .filter(([periodId]) => selectedPeriodIds.has(periodId))
      .reduce((sum, [, value]) => sum + value, 0),
  }));
  const summaries = [
    { label: "Total Pemasukan", value: formatRupiah(selected.reduce((sum, item) => sum + item.income, 0)), icon: HeartIcon },
    { label: "Total Pengeluaran", value: formatRupiah(selected.reduce((sum, item) => sum + item.expense, 0)), icon: ActivityIcon },
    { label: "Saldo Akhir", value: formatRupiah(latest?.balance ?? 0), icon: WalletIcon },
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
              ...yearData.map((item) => ({ value: item.month, label: monthNames[item.month - 1] })),
            ]}
            onChange={setMonth}
          />
          <SelectField
            label="Tahun"
            value={selectedYear}
            options={availableYears.map((value) => ({ value, label: String(value) }))}
            onChange={(value) => { setYear(value); setMonth(0); }}
          />
        </div>
        <div aria-live="polite" className="md:text-right">
          <p className="text-sm text-muted">Periode {label}</p>
          <p className="mt-1.5 inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark">
            Status: Dipublikasikan
          </p>
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaries.map((summary) => (
          <li key={summary.label} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-muted">{summary.label}</p>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <summary.icon className="size-5" />
              </span>
            </div>
            <p className="mt-3 break-words font-heading text-2xl font-extrabold text-brand-dark">{summary.value}</p>
            <p className="mt-2 text-xs text-muted">Berdasarkan laporan yang dipublikasikan</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-2">
        <ComparisonChart data={selected} selectedMonth={month} />
        <BalanceChart data={selected} selectedMonth={month} />
      </div>
      <ContributionChart categories={selectedCategories} label={label} />
    </div>
  );
}
