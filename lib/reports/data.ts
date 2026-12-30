// Seluruh angka di berkas ini adalah data ilustrasi, bukan data keuangan resmi LAZISNU Pati.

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
    flow: { income: 40_000_000, expense: 28_000_000, color: "bg-brand" },
  },
  {
    id: "koin-mwc",
    name: "Laporan Koin MWC",
    description: "Rekap perolehan dan penggunaan Koin NU dari tingkat MWC.",
    flow: { income: 25_000_000, expense: 17_000_000, color: "bg-accent" },
  },
  {
    id: "donasi-bencana",
    name: "Laporan Donasi Bencana",
    description: "Donasi kemanusiaan yang dihimpun dan disalurkan untuk korban bencana.",
    flow: { income: 15_000_000, expense: 11_000_000, color: "bg-brand-edge" },
  },
  {
    id: "jual-beli-kaleng",
    name: "Laporan Jual Beli Kaleng",
    description: "Pemasukan dan biaya pengadaan kaleng infak.",
    flow: { income: 5_000_000, expense: 3_500_000, color: "bg-muted" },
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

const coverage = [
  { year: 2025, months: 12 },
  { year: 2026, months: 9 },
];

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

const incomeFactors = [92, 96, 135, 150, 104, 100, 110, 98, 106, 101, 108, 120];
const expenseFactors = [88, 90, 118, 160, 96, 102, 114, 100, 104, 98, 110, 125];

export function categoryAmounts(categoryId: CategoryId, period: Period) {
  const flow = categories.find((category) => category.id === categoryId)?.flow;
  if (!flow) return { income: 0, expense: 0 };
  return {
    income: (flow.income * incomeFactors[period.month - 1]) / 100,
    expense: (flow.expense * expenseFactors[period.month - 1]) / 100,
  };
}

export function donorCount(period: Period) {
  return Math.round((320 * incomeFactors[period.month - 1]) / 100);
}

let runningBalance = 0;

export const monthlyTotals = periods.map((period) => {
  const totals = categories.reduce(
    (sum, category) => {
      const amounts = categoryAmounts(category.id, period);
      return { income: sum.income + amounts.income, expense: sum.expense + amounts.expense };
    },
    { income: 0, expense: 0 },
  );
  runningBalance += totals.income - totals.expense;
  return { ...period, ...totals, balance: runningBalance };
});

export type Report = {
  id: string;
  category: ReportCategory;
  period: Period;
  publishedAt: string;
  href: string;
};

export const reports: Report[] = [...periods].reverse().flatMap((period) => {
  const publishYear = period.month === 12 ? period.year + 1 : period.year;
  const publishMonth = period.month === 12 ? 1 : period.month + 1;
  return categories.map((category) => ({
    id: `${category.id}-${period.id}`,
    category,
    period,
    publishedAt: `5 ${periodLabel({ year: publishYear, month: publishMonth })}`,
    href: `/laporan/${category.id}/${period.id}`,
  }));
});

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
