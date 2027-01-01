import { formatRupiah, monthNames } from "@/lib/reports/data";
import { cardClass } from "./shared";

export type ChartPeriod = {
  id: string;
  year: number;
  month: number;
  income: number;
  expense: number;
  balance: number;
  reportCount: number;
};

type ChartProps = { data: ChartPeriod[]; selectedMonth: number };

const juta = (value: number) => `${Math.round(value / 1_000_000).toLocaleString("id-ID")} jt`;
const safeMax = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / (step / 2)) * (step / 2);
};
const label = (item: ChartPeriod) => `${monthNames[item.month - 1]} ${item.year}`;

function YAxis({ max }: { max: number }) {
  return (
    <div className="flex h-52 w-12 shrink-0 flex-col justify-between text-right text-[11px] text-muted">
      <span>{juta(max)}</span><span>{juta(max / 2)}</span><span>0</span>
    </div>
  );
}

function MonthLabels({ data, selectedMonth }: ChartProps) {
  return (
    <div className="mt-2 flex pl-14">
      {data.map((item) => (
        <span key={item.id} className={`flex-1 text-center text-[11px] ${item.month === selectedMonth ? "font-bold text-brand" : "text-muted"}`}>
          <span className="sm:hidden">{monthNames[item.month - 1][0]}</span>
          <span className="hidden sm:inline">{monthNames[item.month - 1].slice(0, 3)}</span>
        </span>
      ))}
    </div>
  );
}

function DataTable({ caption, data }: { caption: string; data: ChartPeriod[] }) {
  return (
    <div className="sr-only">
      <table><caption>{caption}</caption><thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Saldo</th></tr></thead>
        <tbody>{data.map((item) => <tr key={item.id}><th>{label(item)}</th><td>{formatRupiah(item.income)}</td><td>{formatRupiah(item.expense)}</td><td>{formatRupiah(item.balance)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function ComparisonChart({ data, selectedMonth }: ChartProps) {
  const max = safeMax(Math.max(0, ...data.flatMap((item) => [item.income, item.expense])));
  return (
    <figure className={`${cardClass} min-w-0`}>
      <figcaption className="font-heading text-lg font-bold text-ink">Pemasukan dan Pengeluaran</figcaption>
      <div className="mt-3 flex gap-4 text-sm text-muted">
        <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-brand" /> Pemasukan</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-accent" /> Pengeluaran</span>
      </div>
      <div aria-hidden="true" className="mt-5">
        <div className="flex gap-2"><YAxis max={max} /><div className="flex h-52 min-w-0 flex-1 border-b border-line">
          {data.map((item) => <div key={item.id} title={`${label(item)}: masuk ${formatRupiah(item.income)}, keluar ${formatRupiah(item.expense)}`} className={`flex h-full flex-1 items-end justify-center gap-px rounded-t-md px-px sm:gap-1 ${item.month === selectedMonth ? "bg-brand-soft" : ""}`}>
            <span className="w-full max-w-3 rounded-t-sm bg-brand" style={{ height: `${(item.income / max) * 100}%` }} />
            <span className="w-full max-w-3 rounded-t-sm bg-accent" style={{ height: `${(item.expense / max) * 100}%` }} />
          </div>)}
        </div></div>
        <MonthLabels data={data} selectedMonth={selectedMonth} />
      </div>
      <DataTable caption="Pemasukan dan pengeluaran bulanan" data={data} />
    </figure>
  );
}

export function BalanceChart({ data, selectedMonth }: ChartProps) {
  const max = safeMax(Math.max(0, ...data.map((item) => item.balance)));
  const points = data.map((item, index) => ({ ...item, x: ((index + 0.5) / Math.max(data.length, 1)) * 100, y: 100 - (item.balance / max) * 100 }));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <figure className={`${cardClass} min-w-0`}>
      <figcaption className="font-heading text-lg font-bold text-ink">Perkembangan Saldo Bulanan</figcaption>
      <p className="mt-3 text-sm text-muted">Akumulasi saldo akhir buku pada setiap bulan laporan.</p>
      <div aria-hidden="true" className="mt-5">
        <div className="flex gap-2"><YAxis max={max} /><div className="relative h-52 min-w-0 flex-1 border-b border-line">
          {points.length > 0 ? <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible text-brand">
            <polygon points={`${points[0].x},100 ${line} ${points[points.length - 1].x},100`} className="fill-brand/10" />
            <polyline points={line} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg> : null}
          {points.map((point) => <span key={point.id} title={`${label(point)}: ${formatRupiah(point.balance)}`} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand ${point.month === selectedMonth ? "size-3.5 bg-accent" : "size-2.5 bg-white"}`} style={{ left: `${point.x}%`, top: `${point.y}%` }} />)}
        </div></div>
        <MonthLabels data={data} selectedMonth={selectedMonth} />
      </div>
      <DataTable caption="Saldo bulanan" data={data} />
    </figure>
  );
}

export function ContributionChart({ categories, label }: { categories: { id: string; name: string; income: number; color: string }[]; label: string }) {
  const rows = categories.filter((category) => category.income > 0);
  const total = rows.reduce((sum, row) => sum + row.income, 0);
  return (
    <figure className={cardClass}>
      <figcaption className="font-heading text-lg font-bold text-ink">Kontribusi Pemasukan per Kategori</figcaption>
      <p className="mt-2 text-sm text-muted">Periode {label}. Rekap Donatur tidak dihitung karena merupakan rekapitulasi.</p>
      {rows.length === 0 ? <p className="mt-6 text-sm text-muted">Belum ada pemasukan untuk periode ini.</p> : <ul className="mt-6 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {rows.map((row) => {
          const share = total > 0 ? (row.income / total) * 100 : 0;
          return <li key={row.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm"><span className="font-semibold text-ink">{row.name}</span><span className="text-muted">{formatRupiah(row.income)} · {share.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%</span></div>
            <div aria-hidden="true" className="mt-2 h-2.5 rounded-full bg-surface"><div className={`h-full rounded-full ${row.color}`} style={{ width: `${share}%` }} /></div>
          </li>;
        })}
      </ul>}
    </figure>
  );
}
