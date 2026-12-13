import {
  auditItems,
  asnafCategories,
  distributionHistory,
  fundSummaries,
  summaryMetrics,
} from "@/lib/transparency/data";
import { SectionHeading } from "./SectionHeading";

const PLACEHOLDER = "Data belum tersedia";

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
          LAZISNU Kabupaten Pati berkomitmen mengelola dan menyalurkan dana ZIS secara terbuka.
          Ringkasan, riwayat penyaluran, dan laporan akan ditampilkan di sini setelah data resmi
          tersedia.
        </p>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {summaryMetrics.map((metric) => (
            <li key={metric.id} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-muted">{metric.label}</p>
              <p
                className={`mt-3 font-heading font-extrabold ${
                  metric.value ? "text-3xl text-brand-dark" : "text-lg text-muted"
                }`}
              >
                {metric.value ?? PLACEHOLDER}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-10 rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
          <h3 className="font-heading text-xl font-bold text-ink">Ringkasan Keuangan Oktober 2026</h3>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="py-3 pr-4 font-semibold">Sumber dana</th>
                  <th className="py-3 pr-4 font-semibold">Pemasukan</th>
                  <th className="py-3 pr-4 font-semibold">Pengeluaran</th>
                  <th className="py-3 font-semibold">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {fundSummaries.map((fund) => (
                  <tr key={fund.id} className="border-b border-line">
                    <td className="py-3 pr-4 font-semibold text-ink">{fund.fund}</td>
                    <td className="py-3 pr-4 text-ink">{fund.income}</td>
                    <td className="py-3 pr-4 text-ink">{fund.expense}</td>
                    <td className="py-3 text-ink">{fund.balance ?? PLACEHOLDER}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
          <h3 className="font-heading text-xl font-bold text-ink">Distribusi Dana per Asnaf</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            Persentase distribusi akan ditampilkan setelah data penyaluran resmi tersedia.
          </p>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {asnafCategories.map((asnaf, index) => (
              <li key={asnaf.id} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft font-heading text-sm font-bold text-brand-dark">
                    {index + 1}
                  </span>
                  <p className="font-heading text-sm font-bold text-ink">{asnaf.name}</p>
                </div>
                <div
                  className="mt-4 h-2 w-full rounded-full border border-dashed border-line"
                  aria-hidden="true"
                />
                <p className="mt-2 text-xs text-muted">
                  {asnaf.percentage === null ? PLACEHOLDER : `${asnaf.percentage}%`}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
            <h3 className="font-heading text-xl font-bold text-ink">Riwayat Penyaluran Dana</h3>
            {distributionHistory.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
                Belum ada data penyaluran
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="py-3 pr-4 font-semibold">Tanggal</th>
                      <th className="py-3 pr-4 font-semibold">Program</th>
                      <th className="py-3 pr-4 font-semibold">Penerima/Manfaat</th>
                      <th className="py-3 font-semibold">Nominal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {distributionHistory.map((record) => (
                      <tr key={record.id} className="border-b border-line">
                        <td className="py-3 pr-4 text-ink">{record.date}</td>
                        <td className="py-3 pr-4 text-ink">{record.program}</td>
                        <td className="py-3 pr-4 text-ink">{record.beneficiary}</td>
                        <td className="py-3 text-ink">{record.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
            <h3 className="font-heading text-xl font-bold text-ink">Akuntabilitas</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Laporan dan status audit akan ditampilkan setelah dokumen resmi tersedia.
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {auditItems.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-3"
                >
                  <span className="text-sm font-semibold text-ink">{item.label}</span>
                  <span className="text-sm text-muted">{item.status ?? PLACEHOLDER}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
