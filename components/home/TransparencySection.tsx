
import { Suspense } from "react";
import Link from "next/link";
import {
  ActivityIcon,
  HeartIcon,
  NewspaperIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { ComparisonChart, type ChartPeriod } from "@/components/laporan/Charts";
import { SectionHeading } from "./SectionHeading";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatRupiah, monthNames } from "@/lib/reports/data";

type PublishedReportRow = {
  id: string;
  period_month: number;
  period_year: number;
};

type ReportBookRow = {
  report_id: string;
  total_income: number | string;
  total_expense: number | string;
  closing_balance: number | string;
};

type SummaryItem = {
  label: string;
  value: string;
  icon: typeof HeartIcon;
};

type TransparencyData = {
  status: "success";
  yearData: ChartPeriod[];
  latestYear: number;
  periodLabel: string;
  summaries: SummaryItem[];
};

type TransparencyResult =
  | TransparencyData
  | { status: "empty" }
  | { status: "error" };

function numeric(value: number | string | null | undefined) {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
}

async function getFinancialTransparencyData(): Promise<TransparencyResult> {
  try {
    const supabase = await createSupabaseServerClient();

    const { data: reportData, error: reportError } = await supabase
      .from("reports")
      .select("id, period_month, period_year")
      .eq("status", "published")
      .order("period_year", { ascending: true })
      .order("period_month", { ascending: true });

    if (reportError) throw reportError;

    const publishedReports = (reportData ?? []) as unknown as PublishedReportRow[];

    if (publishedReports.length === 0) {
      return { status: "empty" };
    }

    const { data: bookData, error: bookError } = await supabase
      .from("report_books")
      .select("report_id, total_income, total_expense, closing_balance")
      .in("report_id", publishedReports.map((report) => report.id));

    if (bookError) throw bookError;

    const books = (bookData ?? []) as unknown as ReportBookRow[];
    const booksByReport = new Map<string, ReportBookRow[]>();

    for (const book of books) {
      booksByReport.set(book.report_id, [
        ...(booksByReport.get(book.report_id) ?? []),
        book,
      ]);
    }

    const monthly = new Map<string, ChartPeriod>();

    for (const report of publishedReports) {
      const id = `${report.period_year}-${String(report.period_month).padStart(2, "0")}`;
      const reportBooks = booksByReport.get(report.id) ?? [];

      const current = monthly.get(id) ?? {
        id,
        year: report.period_year,
        month: report.period_month,
        income: 0,
        expense: 0,
        balance: 0,
        reportCount: 0,
      };

      current.income += reportBooks.reduce(
        (sum, book) => sum + numeric(book.total_income),
        0,
      );

      current.expense += reportBooks.reduce(
        (sum, book) => sum + numeric(book.total_expense),
        0,
      );

      current.balance += reportBooks.reduce(
        (sum, book) => sum + numeric(book.closing_balance),
        0,
      );

      current.reportCount += 1;
      monthly.set(id, current);
    }

    const allPeriods = [...monthly.values()].sort(
      (a, b) => a.year - b.year || a.month - b.month,
    );

    const latestYear = allPeriods[allPeriods.length - 1]?.year;

    if (latestYear === undefined) {
      return { status: "empty" };
    }

    const yearData = allPeriods.filter(
      (period) => period.year === latestYear,
    );

    const latestPeriod = yearData[yearData.length - 1];

    const totalIncome = yearData.reduce(
      (sum, period) => sum + period.income,
      0,
    );

    const totalExpense = yearData.reduce(
      (sum, period) => sum + period.expense,
      0,
    );

    const publishedCount = yearData.reduce(
      (sum, period) => sum + period.reportCount,
      0,
    );

    const firstMonth = yearData[0]?.month ?? 1;
    const lastMonth = latestPeriod?.month ?? firstMonth;

    const periodLabel =
      firstMonth === lastMonth
        ? `${monthNames[firstMonth - 1]} ${latestYear}`
        : `${monthNames[firstMonth - 1]}–${monthNames[lastMonth - 1]} ${latestYear}`;

    const summaries: SummaryItem[] = [
      {
        label: "Total Pemasukan",
        value: formatRupiah(totalIncome),
        icon: HeartIcon,
      },
      {
        label: "Total Pengeluaran",
        value: formatRupiah(totalExpense),
        icon: ActivityIcon,
      },
      {
        label: "Saldo Akhir",
        value: formatRupiah(latestPeriod?.balance ?? 0),
        icon: WalletIcon,
      },
      {
        label: "Jumlah Laporan Diterbitkan",
        value: String(publishedCount),
        icon: NewspaperIcon,
      },
    ];

    return {
      status: "success",
      yearData,
      latestYear,
      periodLabel,
      summaries,
    };
  } catch {
    return { status: "error" };
  }
}

async function FinancialTransparencyContent() {
  const result = await getFinancialTransparencyData();

  if (result.status === "empty") {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
        <p className="text-sm text-muted">
          Belum ada laporan keuangan yang diterbitkan.
        </p>
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <p
        role="status"
        className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
      >
        Ringkasan laporan keuangan belum dapat dimuat. Silakan lihat arsip
        laporan.
      </p>
    );
  }

  const { yearData, latestYear, periodLabel, summaries } = result;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Ringkasan periode {periodLabel}
        </p>
        <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark">
          Data laporan dipublikasikan
        </span>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaries.map((summary) => (
          <li
            key={summary.label}
            className="rounded-2xl border border-line bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-muted">
                {summary.label}
              </p>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <summary.icon className="size-5" />
              </span>
            </div>

            <p className="mt-3 break-words font-heading text-2xl font-extrabold text-brand-dark">
              {summary.value}
            </p>

            <p className="mt-2 text-xs text-muted">
              Berdasarkan laporan tahun {latestYear}
            </p>
          </li>
        ))}
      </ul>

      <ComparisonChart data={yearData} selectedMonth={0} />

      <div>
        <Link
          href="/laporan"
          className="inline-flex rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Buka Laporan Keuangan
        </Link>
      </div>
    </div>
  );
}

export function TransparencySection() {
  return (
    <section aria-labelledby="transparansi-title" className="bg-surface">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <SectionHeading
          id="transparansi-title"
          eyebrow="Transparansi"
          title="Transparansi & Akuntabilitas"
        />

        <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-7 text-muted">
          Ringkasan pemasukan, pengeluaran, dan saldo berdasarkan laporan
          keuangan yang telah diterbitkan NU CARE-LAZISNU Kabupaten Pati.
        </p>

        <div className="mt-10">
          <h3 className="mb-5 font-heading text-xl font-bold text-ink">
            Laporan Keuangan
          </h3>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-muted">
                Memuat ringkasan laporan keuangan…
              </div>
            }
          >
            <FinancialTransparencyContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
