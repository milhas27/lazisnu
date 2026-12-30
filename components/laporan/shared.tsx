import { reportDocuments } from "@/lib/reports/data";

export const cardClass = "rounded-2xl border border-line bg-white p-5 shadow-sm md:p-8";

export function IllustrationNotice() {
  return (
    <p
      role="note"
      className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm leading-6 text-ink"
    >
      <strong>Data ilustrasi.</strong> Seluruh angka, tanggal, dan status di halaman ini hanya
      contoh tampilan, bukan laporan keuangan resmi LAZISNU Kabupaten Pati.
    </p>
  );
}

type SelectFieldProps = {
  label: string;
  value: number;
  options: { value: number; label: string }[];
  onChange: (value: number) => void;
};

export function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-muted">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full rounded-lg border border-line bg-white px-3 py-2.5 font-medium text-ink focus-visible:outline-2 focus-visible:outline-brand sm:w-44"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DownloadArea({ periodText }: { periodText: string }) {
  return (
    <div className={cardClass}>
      <h2 className="font-heading text-xl font-bold text-ink">Unduh Dokumen</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Periode {periodText}. Dokumen hanya dapat diunduh setelah tersedia dan diizinkan untuk
        publikasi.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {reportDocuments.map((document) => (
          <li
            key={document.format}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-surface p-4"
          >
            <span className="font-semibold text-ink">Laporan {document.format}</span>
            {document.url && document.approved ? (
              <a
                href={document.url}
                download
                className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Unduh {document.format}
              </a>
            ) : (
              <span className="text-sm text-muted">Belum tersedia</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
