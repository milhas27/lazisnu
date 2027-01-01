import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { categories, type CategoryId } from "@/lib/reports/data";
import { reportCategoryDatabaseIds } from "@/lib/reports/category-ids";
import { reportPeriodLabel } from "@/lib/reports/period";
export const instant = false;

type Props = PageProps<"/laporan/[kategori]/[periode]">;
type ReportRow = { id: string; title: string; category_id: string; period_month: number; period_year: number };
type BookRow = {
  id: string;
  book_code: string;
  book_name: string;
  opening_balance: number | string;
  total_income: number | string;
  total_expense: number | string;
  closing_balance: number | string;
};
type DonorContributionRow = { donor_id: string | null; amount: number | string };
type TransactionRow = {
  id: string;
  book_id: string;
  transaction_date: string | null;
  description: string | null;
  transaction_code: string | null;
  income: number | string;
  expense: number | string;
  balance: number | string | null;
  activity_name: string | null;
  notes: string | null;
  quantity: number | string | null;
  unit: string | null;
  volume: number | string | null;
};

function categoryFromSlug(slug: string) {
  return categories.find((category) => category.id === slug) ?? null;
}
function money(value: number | string | null) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(Number(value ?? 0));
}
function dateLabel(value: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

async function loadReport(categorySlug: CategoryId, period: string) {
  if (!/^\d{4}-\d{2}$/.test(period)) return null;
  const [year, month] = period.split("-").map(Number);
  if (month < 1 || month > 12) return null;

  const category = categories.find((item) => item.id === categorySlug);
  if (!category) return null;

  const supabase = await createSupabaseServerClient();
  const { data: report, error: reportError } = await supabase
    .from("reports")
    .select("id, title, category_id, period_month, period_year")
    .eq("category_id", reportCategoryDatabaseIds[categorySlug])
    .eq("period_month", month)
    .eq("period_year", year)
    .eq("status", "published")
    .maybeSingle();
  if (reportError) throw reportError;
  if (!report) return null;

  const typedReport = report as ReportRow;
  const { data: bookData, error: bookReadError } = await supabase
    .from("report_books")
    .select("id, book_code, book_name, opening_balance, total_income, total_expense, closing_balance")
    .eq("report_id", typedReport.id)
    .order("book_name", { ascending: true });
  const books = (bookData ?? []) as BookRow[];
  const bookError = Boolean(bookReadError);

  let transactions: TransactionRow[] = [];
  let transactionError = false;
  if (books.length && !bookError) {
    const { data: transactionData, error } = await supabase
      .from("report_transactions")
      .select("id, book_id, transaction_date, description, transaction_code, income, expense, balance, activity_name, notes, quantity, unit, volume")
      .in("book_id", books.map((book) => book.id))
      .order("transaction_date", { ascending: true, nullsFirst: true })
      .order("source_row", { ascending: true, nullsFirst: true });
    if (error) transactionError = true;
    else transactions = (transactionData ?? []) as TransactionRow[];
  }

  let donorSummary: { donorCount: number; contributionCount: number; totalAmount: number } | null = null;
  let donorSummaryError = false;
  if (categorySlug === "rekap-donatur") {
    const { data: contributionData, error: contributionError } = await supabase
      .from("donor_contributions")
      .select("donor_id, amount")
      .eq("report_id", typedReport.id);
    if (contributionError) donorSummaryError = true;
    else {
      const contributions = (contributionData ?? []) as DonorContributionRow[];
      donorSummary = {
        donorCount: new Set(contributions.map((item) => item.donor_id).filter((id): id is string => Boolean(id))).size,
        contributionCount: contributions.length,
        totalAmount: contributions.reduce((sum, item) => sum + Number(item.amount), 0),
      };
    }
  }

  return { report: typedReport, category, books, bookError, transactions, transactionError, donorSummary, donorSummaryError };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kategori, periode } = await params;
  const category = categoryFromSlug(kategori);
  return { title: category ? `${category.name} ${periode}` : "Laporan tidak ditemukan" };
}

async function ReportContent({ categorySlug, period }: { categorySlug: CategoryId; period: string }) {
  const data = await loadReport(categorySlug, period);
  if (!data) notFound();
  const { report, category, books, bookError, transactions, transactionError, donorSummary, donorSummaryError } = data;
  const transactionsByBook = new Map<string, TransactionRow[]>();
  for (const transaction of transactions) {
    transactionsByBook.set(transaction.book_id, [...(transactionsByBook.get(transaction.book_id) ?? []), transaction]);
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Laporan Keuangan", href: "/laporan" }, { label: category.name, href: `/laporan/${category.id}` }, { label: period }]}
        eyebrow="Laporan publik"
        title={report.title}
        description={`Periode ${reportPeriodLabel(report.period_month, report.period_year)}. Rincian berikut bersumber dari data laporan yang telah dipublikasikan.`}
      />
      <div className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 py-10 md:px-8 md:py-14">
          {bookError && categorySlug !== "rekap-donatur" ? (
            <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">Ringkasan buku belum dapat dibaca oleh akses publik.</p>
          ) : categorySlug === "rekap-donatur" ? (
            donorSummaryError || !donorSummary ? (
              <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">Rekap donatur belum dapat dimuat.</p>
            ) : (
              <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
                <h2 className="font-heading text-xl font-bold text-ink">Ringkasan Donatur</h2>
                <p className="mt-2 text-sm text-muted">Informasi ditampilkan dalam bentuk agregat tanpa membuka identitas pribadi donatur.</p>
                <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                  {[["Jumlah donatur teridentifikasi", donorSummary.donorCount], ["Jumlah kontribusi", donorSummary.contributionCount], ["Total kontribusi", donorSummary.totalAmount]].map(([label, value]) => (
                    <div key={String(label)} className="rounded-xl bg-surface p-4"><dt className="text-xs font-semibold text-muted">{label}</dt><dd className="mt-2 font-heading text-xl font-bold text-brand-dark">{label === "Total kontribusi" ? money(value as number) : Number(value).toLocaleString("id-ID")}</dd></div>
                  ))}
                </dl>
              </section>
            )
          ) : books.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">Ringkasan buku untuk laporan ini belum tersedia.</p>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {books.map((book) => (
                  <article key={book.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand">{book.book_code}</p>
                    <h2 className="mt-1 font-heading text-lg font-bold text-ink">{book.book_name}</h2>
                    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                      {[["Saldo awal", book.opening_balance], ["Pemasukan", book.total_income], ["Pengeluaran", book.total_expense], ["Saldo akhir", book.closing_balance]].map(([label, value]) => (
                        <div key={String(label)} className="border-b border-line pb-2"><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 font-semibold text-brand-dark">{money(value as number | string)}</dd></div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
              <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
                <h2 className="font-heading text-xl font-bold text-ink">Rincian Transaksi</h2>
                {transactionError ? (
                  <p role="status" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">Rincian transaksi tidak dapat dimuat dengan akses publik.</p>
                ) : books.every((book) => !transactionsByBook.has(book.id)) ? (
                  <p className="mt-4 text-sm text-muted">Belum ada rincian transaksi untuk laporan ini.</p>
                ) : (
                  <div className="mt-4 space-y-6">
                    {books.map((book) => {
                      // Transaction query returns book_id for grouping; keep empty books out of the table.
                      const rows = transactions.filter((row) => row.book_id === book.id);
                      if (!rows.length) return null;
                      return (
                        <div key={book.id}>
                          <h3 className="mb-3 font-semibold text-ink">{book.book_name}</h3>
                          <div className="overflow-x-auto rounded-xl border border-line">
                            <table className="w-full min-w-[760px] text-left text-sm">
                              <thead className="bg-surface text-xs text-muted"><tr><th className="px-3 py-3">Tanggal</th><th className="px-3 py-3">Uraian</th><th className="px-3 py-3 text-right">Pemasukan</th><th className="px-3 py-3 text-right">Pengeluaran</th><th className="px-3 py-3 text-right">Saldo</th></tr></thead>
                              <tbody className="divide-y divide-line">{rows.map((row) => <tr key={row.id}>
                                <td className="whitespace-nowrap px-3 py-3">{dateLabel(row.transaction_date)}</td>
                                <td className="px-3 py-3"><span>{row.description || row.activity_name || row.transaction_code || "—"}</span>{row.notes ? <span className="mt-1 block text-xs text-muted">{row.notes}</span> : null}</td>
                                <td className="whitespace-nowrap px-3 py-3 text-right">{money(row.income)}</td>
                                <td className="whitespace-nowrap px-3 py-3 text-right">{money(row.expense)}</td>
                                <td className="whitespace-nowrap px-3 py-3 text-right font-medium">{row.balance === null ? "—" : money(row.balance)}</td>
                              </tr>)}</tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
          <Link href={`/laporan/bulan/${period}`} className="inline-block self-start text-sm font-semibold text-brand hover:underline">← Kembali ke arsip {reportPeriodLabel(report.period_month, report.period_year)}</Link>
        </div>
      </div>
    </>
  );
}

async function ReportFromParams({ params }: { params: Props["params"] }) {
  const { kategori, periode } = await params;
  const category = categoryFromSlug(kategori);
  if (!category) notFound();
  return <ReportContent categorySlug={category.id} period={periode} />;
}

export default function LaporanBulananPage({ params }: Props) {
  return <Suspense fallback={<div className="p-8 text-sm text-muted">Memuat laporan…</div>}><ReportFromParams params={params} /></Suspense>;
}
