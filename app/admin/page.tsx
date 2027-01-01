import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { reportPeriodLabel } from "@/lib/reports/period";

type Report = {
  id: string;
  title: string;
  status: string;
  period_month: number;
  period_year: number;
  created_at: string;
  report_categories: { name: string }[] | null;
};

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const [reportsResult, booksResult, transactionCountResult, donorsResult, contributionsResult] =
    await Promise.all([
      supabase
        .from("reports")
        .select("id, title, status, period_month, period_year, created_at, report_categories(name)", { count: "exact" })
        .order("created_at", { ascending: false }),
      supabase.from("report_books").select("id, opening_balance", { count: "exact" }),
      supabase.from("report_transactions").select("id", { count: "exact", head: true }),
      supabase.from("donors").select("id", { count: "exact", head: true }),
      supabase.from("donor_contributions").select("amount", { count: "exact" }),
    ]);

  const reports = (reportsResult.data ?? []) as Report[];
  const books = booksResult.data ?? [];
  const transactionsResult = await Promise.all(
    books.map((book) => supabase.rpc("admin_report_transactions", { p_book_id: book.id })),
  );
  let income = 0;
  let expense = 0;
  for (const result of transactionsResult) {
    for (const transaction of result.data ?? []) {
      if (transaction.direction === "income") income += Number(transaction.amount);
      if (transaction.direction === "expense") expense += Number(transaction.amount);
    }
  }

  const contributionTotal = (contributionsResult.data ?? []).reduce(
    (sum, row) => sum + Number(row.amount ?? 0),
    0,
  );
  const cards = [
    { label: "Laporan", value: reportsResult.count?.toLocaleString("id-ID") ?? "—" },
    { label: "Buku laporan", value: booksResult.count?.toLocaleString("id-ID") ?? "—" },
    { label: "Transaksi", value: transactionCountResult.count?.toLocaleString("id-ID") ?? "—" },
    { label: "Donatur", value: donorsResult.count?.toLocaleString("id-ID") ?? "—" },
    { label: "Total kontribusi", value: contributionsResult.error ? "Tidak tersedia" : formatRupiah(contributionTotal) },
    { label: "Pemasukan", value: formatRupiah(income) },
    { label: "Pengeluaran", value: formatRupiah(expense) },
    { label: "Draft", value: reports.filter((report) => report.status === "draft").length.toLocaleString("id-ID") },
    { label: "Review", value: reports.filter((report) => report.status === "review").length.toLocaleString("id-ID") },
    { label: "Published", value: reports.filter((report) => report.status === "published").length.toLocaleString("id-ID") },
  ];
  const hasErrors = [reportsResult, booksResult, transactionCountResult, donorsResult, contributionsResult]
    .some((result) => result.error) || transactionsResult.some((result) => result.error);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="text-sm font-semibold text-brand">Administrasi</p>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-brand-dark">Dashboard</h1>
        <p className="mt-2 text-sm text-muted">Ringkasan yang dimuat dari database Supabase.</p>
      </header>

      {hasErrors ? (
        <p role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Sebagian ringkasan belum dapat dimuat. Periksa ketersediaan tabel dan kebijakan akses Supabase.
        </p>
      ) : null}

      <section aria-label="Ringkasan data" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-muted">{card.label}</h2>
            <p className="mt-3 break-words font-heading text-xl font-extrabold text-ink">{card.value}</p>
          </article>
        ))}
      </section>

      <section className="mt-9 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 md:px-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-ink">Laporan terbaru</h2>
            <p className="mt-1 text-sm text-muted">Status laporan mengikuti nilai yang tersimpan di Supabase.</p>
          </div>
          <Link href="/admin/laporan" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            Kelola laporan
          </Link>
        </div>
        {reportsResult.error ? (
          <p className="p-6 text-sm text-muted">Laporan belum dapat dibaca: {reportsResult.error.message}</p>
        ) : reports.length === 0 ? (
          <p className="p-6 text-sm text-muted">Belum ada laporan tersimpan.</p>
        ) : (
          <ul className="divide-y divide-line">
            {reports.slice(0, 8).map((report) => (
              <li key={report.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-6">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{report.title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {report.report_categories?.[0]?.name ?? "Kategori tidak tersedia"} · {reportPeriodLabel(report.period_month, report.period_year)}
                  </p>
                </div>
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-dark">
                  {report.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
