// Kategori diambil dari fondasi laporan. Nilai dan periode harus berasal dari database.

export type CategoryId =
  | "ziswaf"
  | "koin-mwc"
  | "donasi-bencana"
  | "jual-beli-kaleng"
  | "rekap-donatur";

export type ReportCategory = {
  id: CategoryId;
  name: string;
  description: string;
  // null: kategori rekap, tidak memiliki arus kas sendiri.
  flow: { income: number; expense: number; color: string } | null;
};

export const categories: ReportCategory[] = [
  {
    id: "ziswaf",
    name: "Laporan ZISWAF",
    description: "Penghimpunan dan penyaluran zakat, infak, sedekah, dan wakaf.",
    flow: null,
  },
  {
    id: "koin-mwc",
    name: "Laporan Koin MWC",
    description: "Rekap perolehan dan penggunaan Koin NU dari tingkat MWC.",
    flow: null,
  },
  {
    id: "donasi-bencana",
    name: "Laporan Donasi Bencana",
    description: "Donasi kemanusiaan yang dihimpun dan disalurkan untuk korban bencana.",
    flow: null,
  },
  {
    id: "jual-beli-kaleng",
    name: "Laporan Jual Beli Kaleng",
    description: "Pemasukan dan biaya pengadaan kaleng infak.",
    flow: null,
  },
  {
    id: "rekap-donatur",
    name: "Rekap Donatur",
    description: "Ringkasan jumlah donatur tanpa menampilkan data pribadi.",
    flow: null,
  },
];

export const monthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const coverage: { year: number; months: number }[] = [];

export const years = coverage.map((item) => item.year).reverse();

export function monthsOfYear(year: number) {
  const count = coverage.find((item) => item.year === year)?.months ?? 0;
  return Array.from({ length: count }, (_, index) => index + 1);
}

export type Period = { id: string; year: number; month: number };

export const periods: Period[] = coverage.flatMap(({ year }) =>
  monthsOfYear(year).map((month) => ({
    id: `${year}-${String(month).padStart(2, "0")}`,
    year,
    month,
  })),
);

export function periodLabel({ year, month }: Pick<Period, "year" | "month">) {
  return `${monthNames[month - 1]} ${year}`;
}

export function categoryAmounts(categoryId: CategoryId, period: Period) {
  void categoryId;
  void period;
  return { income: 0, expense: 0 };
}

export function donorCount(period: Period) {
  void period;
  return 0;
}

export const monthlyTotals: (Period & { income: number; expense: number; balance: number })[] = [];

export type Report = {
  id: string;
  category: ReportCategory;
  period: Period;
  publishedAt: string;
  href: string;
};

export const reports: Report[] = [];

export type ReportDocument = {
  format: "PDF" | "Excel";
  url: string | null;
  approved: boolean;
};

// Tautan unduhan hanya tampil bila url terisi DAN approved bernilai true.
export const reportDocuments: ReportDocument[] = [
  { format: "PDF", url: null, approved: false },
  { format: "Excel", url: null, approved: false },
];

export function formatRupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}
