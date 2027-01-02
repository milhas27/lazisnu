import type { Metadata } from "next";
import Link from "next/link";
import { CategoryCards } from "@/components/laporan/CategoryCards";
import { ReportArchive, type ArchivePeriod } from "@/components/laporan/ReportArchive";
import { ReportDashboard, type DashboardCategoryTotal } from "@/components/laporan/ReportDashboard";
import { DownloadArea } from "@/components/laporan/shared";
import { categories, type CategoryId } from "@/lib/reports/data";
import { reportCategorySlugFromDatabaseId } from "@/lib/reports/category-ids";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Keuangan",
  description: "Laporan keuangan publik NU CARE-LAZISNU Kabupaten Pati.",
  alternates: {
    canonical: "/laporan",
  },
};
type ReportRow = {
  id: string;
  title: string;
  category_id: string;
  period_month: number;
  period_year: number;
};
type BookRow = {
  report_id: string;
  opening_balance: number | string;
  total_income: number | string;
  total_expense: number | string;
  closing_balance: number | string;
};

const categoryColors: Record<CategoryId, string> = {
  ziswaf: "bg-brand",
  "koin-mwc": "bg-accent",
  "donasi-bencana": "bg-sky-600",
  "jual-beli-kaleng": "bg-amber-500",
  "rekap-donatur": "bg-violet-500",
};

function numeric(value: number | string | null | undefined) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function getPublishedReportData() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reports")
    .select("id, title, category_id, period_month, period_year")
    .eq("status", "published")
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });
  if (error) throw error;

  const reports = (data ?? []) as unknown as ReportRow[];
  if (reports.length === 0) {
    return { monthlyTotals: [], categoryTotals: [], archivePeriods: [] as ArchivePeriod[], balanceDataError: false };
  }

  const { data: bookData, error: bookError } = await supabase
    .from("report_books")
    .select("report_id, opening_balance, total_income, total_expense, closing_balance")
    .in("report_id", reports.map((report) => report.id));
  if (bookError) {
    const archive = new Map<string, ArchivePeriod>();
    for (const report of reports) {
      const id = `${report.period_year}-${String(report.period_month).padStart(2, "0")}`;
      const slug = reportCategorySlugFromDatabaseId(report.category_id);
      const displayName = categories.find((category) => category.id === slug)?.name ?? "Laporan";
      const period: ArchivePeriod = archive.get(id) ?? { id, year: report.period_year, month: report.period_month, categories: [] };
      if (slug && !period.categories.some((item) => item.id === slug)) period.categories.push({ id: slug, name: displayName });
      archive.set(id, period);
    }
    return {
      monthlyTotals: [],
      categoryTotals: [],
      archivePeriods: [...archive.values()].sort((a, b) => b.year - a.year || b.month - a.month),
      balanceDataError: true,
    };
  }
  const books = (bookData ?? []) as BookRow[];
  const booksByReport = new Map<string, BookRow[]>();
  for (const book of books) booksByReport.set(book.report_id, [...(booksByReport.get(book.report_id) ?? []), book]);

  const monthly = new Map<string, { id: string; year: number; month: number; income: number; expense: number; balance: number; reportCount: number }>();
  const categoryIncome = new Map<CategoryId, Record<string, number>>();
  const archive = new Map<string, ArchivePeriod>();

  for (const report of reports) {
    const id = `${report.period_year}-${String(report.period_month).padStart(2, "0")}`;
    const reportBooks = booksByReport.get(report.id) ?? [];
    const reportIncome = reportBooks.reduce((sum, book) => sum + numeric(book.total_income), 0);
    const reportExpense = reportBooks.reduce((sum, book) => sum + numeric(book.total_expense), 0);
    const reportBalance = reportBooks.reduce((sum, book) => sum + numeric(book.closing_balance), 0);
    const current = monthly.get(id) ?? { id, year: report.period_year, month: report.period_month, income: 0, expense: 0, balance: 0, reportCount: 0 };
    current.income += reportIncome;
    current.expense += reportExpense;
    current.balance += reportBalance;
    current.reportCount += 1;
    monthly.set(id, current);

    const slug = reportCategorySlugFromDatabaseId(report.category_id);
    const displayName = categories.find((category) => category.id === slug)?.name ?? "Laporan";
    if (slug) {
      const monthlyIncome = categoryIncome.get(slug) ?? {};
      monthlyIncome[id] = (monthlyIncome[id] ?? 0) + reportIncome;
      categoryIncome.set(slug, monthlyIncome);
    }

    const period: ArchivePeriod = archive.get(id) ?? { id, year: report.period_year, month: report.period_month, categories: [] };
    if (slug && !period.categories.some((item) => item.id === slug)) period.categories.push({ id: slug, name: displayName });
    archive.set(id, period);
  }

  const monthlyTotals = [...monthly.values()].sort((a, b) => a.year - b.year || a.month - b.month);
  const categoryTotals: DashboardCategoryTotal[] = categories
    .filter((category) => category.id !== "rekap-donatur")
    .map((category) => ({
      id: category.id,
      name: category.name,
      color: categoryColors[category.id],
      monthlyIncome: categoryIncome.get(category.id) ?? {},
    }))
    .filter((category) => Object.keys(category.monthlyIncome).some((periodId) => category.monthlyIncome[periodId] > 0));

  return {
    monthlyTotals,
    categoryTotals,
    archivePeriods: [...archive.values()].sort((a, b) => b.year - a.year || b.month - a.month),
    balanceDataError: false,
  };
}

export default async function LaporanPage() {
  let content: Awaited<ReturnType<typeof getPublishedReportData>> | null = null;
  let hasError = false;
  try {
    content = await getPublishedReportData();
  } catch {
    hasError = true;
  }

  return (
    <>
      <style>{`
        .report-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          color: white;
          background:
            radial-gradient(ellipse at 83% 14%, rgba(132, 213, 155, .25), transparent 29%),
            radial-gradient(ellipse at 7% 100%, rgba(39, 139, 82, .25), transparent 38%),
            linear-gradient(118deg, #00391d 0%, #005a2e 52%, #08733e 100%);
        }

        .report-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          top: -245px;
          right: -155px;
          width: 620px;
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.10);
          border-radius: 50%;
          box-shadow:
            0 0 0 34px rgba(255,255,255,.025),
            0 0 0 82px rgba(255,255,255,.02),
            0 0 0 138px rgba(255,255,255,.015);
          pointer-events: none;
        }

        .report-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: .13;
          background-image: radial-gradient(rgba(255,255,255,.7) .8px, transparent .8px);
          background-size: 23px 23px;
          mask-image: linear-gradient(90deg, black, transparent 85%);
        }

        .report-hero-inner {
          position: relative;
          z-index: 1;
          width: min(1280px, 100%);
          margin-inline: auto;
          padding: 40px 20px 76px;
        }

        .report-hero-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 62px;
          color: rgba(255,255,255,.65);
          font-size: 13px;
        }

        .report-hero-breadcrumb a {
          transition: color .25s ease;
        }

        .report-hero-breadcrumb a:hover {
          color: white;
        }

        .report-hero-grid {
          display: grid;
          align-items: center;
          gap: 48px;
        }

        .report-hero-copy {
          max-width: 720px;
          animation: report-hero-rise .85s cubic-bezier(.2,.7,.2,1) both;
        }

        .report-hero-tag {
          display: inline-block;
          padding-bottom: 9px;
          border-bottom: 2px solid #a8e5b9;
          color: rgba(255,255,255,.94);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .18em;
          text-transform: uppercase;
        }

        .report-hero h1 {
          max-width: 790px;
          margin-top: 25px;
          font-size: clamp(36px, 5.3vw, 66px);
          font-weight: 850;
          line-height: 1.1;
          letter-spacing: -.048em;
          text-wrap: balance;
          text-shadow: 0 8px 30px rgba(0,0,0,.12);
        }

        .report-hero-description {
          max-width: 620px;
          margin-top: 22px;
          color: rgba(255,255,255,.76);
          font-size: 16px;
          line-height: 1.9;
        }

        .report-hero-art {
          position: relative;
          display: flex;
          min-height: 310px;
          align-items: center;
          justify-content: center;
          animation: report-hero-rise .85s .16s cubic-bezier(.2,.7,.2,1) both;
        }

        .report-hero-orbit {
          position: absolute;
          width: min(310px, 78vw);
          aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.17);
          border-radius: 50%;
          animation: report-hero-rotate 36s linear infinite;
        }

        .report-hero-orbit::before,
        .report-hero-orbit::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 50%;
        }

        .report-hero-orbit::before { inset: 22px; }
        .report-hero-orbit::after { inset: 48px; }

        .report-hero-orbit-dot {
          position: absolute;
          top: 19%;
          right: 13%;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #b2e7bf;
          box-shadow: 0 0 24px rgba(178,231,191,.8);
        }

        .report-hero-art-card {
          position: relative;
          z-index: 1;
          display: flex;
          width: min(310px, 78%);
          aspect-ratio: 1 / 1.06;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          padding: 32px;
          border: 1px solid rgba(235,255,240,.28);
          border-radius: 34px;
          background:
            linear-gradient(145deg, rgba(255,255,255,.20), rgba(255,255,255,.055)),
            rgba(255,255,255,.06);
          box-shadow:
            0 35px 90px rgba(0,0,0,.23),
            inset 0 1px 0 rgba(255,255,255,.2);
          backdrop-filter: blur(16px);
          animation: report-hero-float 7s ease-in-out infinite;
        }

        .report-hero-art-card::before {
          content: "";
          position: absolute;
          top: -70px;
          left: -65px;
          width: 190px;
          height: 190px;
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 50%;
          box-shadow: 0 0 0 18px rgba(255,255,255,.025), 0 0 0 38px rgba(255,255,255,.02);
          pointer-events: none;
        }

        .report-hero-art-card::after {
          content: "";
          position: absolute;
          right: -50px;
          bottom: -70px;
          width: 190px;
          height: 190px;
          border: 1px solid rgba(255,255,255,.18);
          border-radius: 50%;
          box-shadow: 0 0 0 20px rgba(255,255,255,.025), 0 0 0 42px rgba(255,255,255,.025);
        }

        .report-hero-art-small {
          color: rgba(255,255,255,.72);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .18em;
        }

        .report-hero-art-title {
          position: relative;
          z-index: 1;
          margin-top: auto;
          font-size: clamp(48px, 5.2vw, 66px);
          font-weight: 900;
          line-height: .86;
          letter-spacing: -.08em;
          text-shadow: 0 8px 28px rgba(0,0,0,.12);
        }

        .report-hero-art-title span {
          display: block;
          margin-top: 9px;
          color: #b5e7c2;
        }

        .report-hero-art-caption {
          position: relative;
          z-index: 1;
          margin-top: 25px;
          padding-top: 15px;
          border-top: 1px solid rgba(255,255,255,.22);
          color: rgba(255,255,255,.78);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .13em;
          line-height: 1.8;
        }

        .report-hero-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 64px;
          color: rgba(255,255,255,.6);
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .report-hero-bottom::before {
          content: "";
          width: 34px;
          height: 1px;
          background: rgba(255,255,255,.55);
        }

        @keyframes report-hero-rise {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes report-hero-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-11px); }
        }

        @keyframes report-hero-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (min-width: 640px) {
          .report-hero-inner { padding-inline: 32px; }
        }

        @media (min-width: 900px) {
          .report-hero-inner {
            padding-top: 43px;
            padding-bottom: 67px;
          }
          .report-hero-grid {
            grid-template-columns: minmax(0, 1.35fr) minmax(300px, .65fr);
            gap: 30px;
          }
        }

        @media (max-width: 639px) {
          .report-hero-inner {
            padding-top: 27px;
            padding-bottom: 48px;
          }
          .report-hero-breadcrumb { margin-bottom: 42px; }
          .report-hero-grid { gap: 24px; }
          .report-hero-description { font-size: 14px; }
          .report-hero-art { min-height: 275px; }
          .report-hero-art-card {
            width: 230px;
            padding: 25px;
          }
          .report-hero-orbit { width: 260px; }
          .report-hero-bottom { margin-top: 42px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .report-hero-copy,
          .report-hero-art,
          .report-hero-orbit,
          .report-hero-art-card {
            animation: none !important;
          }
        }
      `}</style>

      <section className="report-hero">
        <div className="report-hero-inner">
          <nav aria-label="Breadcrumb" className="report-hero-breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">Laporan Keuangan</span>
          </nav>

          <div className="report-hero-grid">
            <div className="report-hero-copy">
              <span className="report-hero-tag">Transparansi dan akuntabilitas</span>
              <h1>Laporan Keuangan</h1>
              <p className="report-hero-description">
                Pantau penghimpunan, penyaluran, dan laporan keuangan NU CARE-LAZISNU Kabupaten Pati secara terbuka.
              </p>
            </div>

            <div className="report-hero-art" aria-hidden="true">
              <div className="report-hero-orbit">
                <span className="report-hero-orbit-dot" />
              </div>

            </div>
          </div>

          <div className="report-hero-bottom">
            Transparansi pengelolaan dana untuk kemaslahatan umat
          </div>
        </div>
      </section>

      <div className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-14 px-5 py-10 md:gap-20 md:px-8 md:py-14">
          {hasError ? (
            <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
              Data laporan belum dapat dimuat. Silakan muat ulang halaman.
            </p>
          ) : content ? (
            <>
              {content.balanceDataError ? (
                <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
                  Arsip laporan tersedia, tetapi ringkasan saldo belum dapat dibaca oleh akses publik.
                </p>
              ) : (
                <ReportDashboard data={content.monthlyTotals} categoryTotals={content.categoryTotals} />
              )}
              <CategoryCards />
              <ReportArchive periods={content.archivePeriods} />
              <DownloadArea periodText="yang telah dipublikasikan" />
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
