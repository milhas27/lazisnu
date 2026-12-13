"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  calculateZakat,
  formatRupiah,
  formatRupiahDigits,
  parseGramInput,
  parseRupiahDigits,
  type ZakatAssets,
} from "@/lib/zakat/calculate";
import { zakatConfig } from "@/lib/zakat/config";

type FieldDef = {
  key: string;
  label: string;
  hint: string;
  unit: "rupiah" | "gram";
};

type TabDef = {
  id: string;
  label: string;
  description: string;
  fields: FieldDef[];
  toAssets: (values: Record<string, number>) => ZakatAssets;
};

const tabs: TabDef[] = [
  {
    id: "penghasilan",
    label: "Penghasilan",
    description: "Masukkan penghasilan rutin yang Anda terima per bulan.",
    fields: [
      { key: "penghasilanBulanan", label: "Penghasilan bulanan", hint: "Gaji atau penghasilan rutin per bulan", unit: "rupiah" },
      { key: "penghasilanLain", label: "Penghasilan lain", hint: "Penghasilan tambahan per bulan", unit: "rupiah" },
    ],
    toAssets: (values) => ({
      nilaiUangIdr: values.penghasilanBulanan + values.penghasilanLain,
      beratEmasGram: 0,
    }),
  },
  {
    id: "emas-tabungan",
    label: "Emas & Tabungan",
    description: "Masukkan saldo tabungan dan berat emas yang Anda miliki.",
    fields: [
      { key: "tabungan", label: "Tabungan & deposito", hint: "Total saldo tabungan dan deposito", unit: "rupiah" },
      { key: "emas", label: "Berat emas", hint: "Dalam gram", unit: "gram" },
    ],
    toAssets: (values) => ({
      nilaiUangIdr: values.tabungan,
      beratEmasGram: values.emas,
    }),
  },
  {
    id: "perdagangan",
    label: "Perdagangan",
    description: "Masukkan nilai kas, piutang, dan persediaan barang usaha.",
    fields: [
      { key: "kasPiutang", label: "Kas & piutang", hint: "Uang tunai dan piutang usaha", unit: "rupiah" },
      { key: "persediaan", label: "Nilai persediaan barang", hint: "Nilai barang dagangan", unit: "rupiah" },
    ],
    toAssets: (values) => ({
      nilaiUangIdr: values.kasPiutang + values.persediaan,
      beratEmasGram: 0,
    }),
  },
];

const MAX_RUPIAH_DIGITS = 15;

const inputClassName =
  "w-full rounded-xl border border-line bg-white py-3 text-base text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export function ZakatCalculator() {
  const baseId = useId();
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [rawValues, setRawValues] = useState<Record<string, string>>({});
  const caretRef = useRef<{
    inputId: string;
    digitsBefore: number;
    forward: boolean;
  } | null>(null);

  const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  const values: Record<string, number> = {};
  for (const field of activeTab.fields) {
    const raw = rawValues[field.key] ?? "";
    values[field.key] =
      field.unit === "gram" ? parseGramInput(raw) : parseRupiahDigits(raw);
  }

  const result = calculateZakat(activeTab.toAssets(values), zakatConfig);

  useLayoutEffect(() => {
    const pending = caretRef.current;
    if (!pending) return;
    caretRef.current = null;

    const element = document.getElementById(pending.inputId);
    if (!(element instanceof HTMLInputElement)) return;

    let position = 0;
    let seenDigits = 0;
    while (position < element.value.length && seenDigits < pending.digitsBefore) {
      if (/\d/.test(element.value[position])) seenDigits++;
      position++;
    }
    if (pending.forward) {
      while (position < element.value.length && !/\d/.test(element.value[position])) position++;
    }
    element.setSelectionRange(position, position);
  }, [rawValues]);

  function handleChange(field: FieldDef, event: ChangeEvent<HTMLInputElement>) {
    const typed = event.target.value;
    const isRupiah = field.unit === "rupiah";
    const typedDigits = typed.replace(/\D/g, "");
    const rejected = isRupiah && typedDigits.length > MAX_RUPIAH_DIGITS;
    const cleaned = isRupiah ? typedDigits : typed.replace(/[^0-9.,]/g, "");

    if (isRupiah) {
      const caret = event.target.selectionStart ?? typed.length;
      const digitsBefore = typed.slice(0, caret).replace(/\D/g, "").length;
      caretRef.current = {
        inputId: `${baseId}-${field.key}`,
        digitsBefore: rejected ? Math.max(0, digitsBefore - 1) : digitsBefore,
        forward: (event.nativeEvent as InputEvent).inputType === "deleteContentForward",
      };
    }

    setRawValues((previous) => ({
      ...previous,
      [field.key]: rejected ? (previous[field.key] ?? "") : cleaned,
    }));
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
      <h3 className="font-heading text-xl font-bold text-ink">Kalkulator Zakat</h3>

      <div
        role="tablist"
        aria-label="Jenis zakat"
        className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-surface p-1"
      >
        {tabs.map((tab) => {
          const selected = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              onClick={() => setActiveId(tab.id)}
              className={`rounded-lg px-2 py-2.5 font-heading text-xs font-semibold transition sm:text-sm ${
                selected ? "bg-white text-brand-dark shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${activeTab.id}`}
        className="mt-6 flex flex-col gap-5"
      >
        <p className="text-sm leading-6 text-muted">{activeTab.description}</p>

        {activeTab.fields.map((field) => {
          const inputId = `${baseId}-${field.key}`;
          const raw = rawValues[field.key] ?? "";
          const displayValue =
            field.unit === "gram" ? raw : formatRupiahDigits(raw);

          return (
            <div key={field.key} className="flex flex-col gap-2">
              <label htmlFor={inputId} className="font-heading text-sm font-semibold text-ink">
                {field.label}
              </label>
              <div className="relative">
                {field.unit === "rupiah" ? (
                  <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-semibold text-muted">
                    Rp
                  </span>
                ) : null}
                <input
                  id={inputId}
                  type="text"
                  inputMode={field.unit === "rupiah" ? "numeric" : "decimal"}
                  autoComplete="off"
                  placeholder="0"
                  value={displayValue}
                  onChange={(event) => handleChange(field, event)}
                  aria-describedby={`${inputId}-hint`}
                  className={`${inputClassName} ${field.unit === "rupiah" ? "pl-12 pr-4" : "pl-4 pr-16"}`}
                />
                {field.unit === "gram" ? (
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-muted">
                    gram
                  </span>
                ) : null}
              </div>
              <p id={`${inputId}-hint`} className="text-xs text-muted">
                {field.hint}
              </p>
            </div>
          );
        })}

        <div className="mt-2 rounded-xl border border-line bg-surface p-5" aria-live="polite">
          {result.status === "belum-final" ? (
            <div className="flex flex-col gap-2">
              <p className="font-heading text-base font-bold text-ink">
                Perhitungan belum dapat difinalisasi
              </p>
              <p className="text-sm leading-6 text-muted">
                Nisab dan harga emas belum terverifikasi, sehingga nominal zakat belum ditampilkan.
              </p>
            </div>
          ) : null}

          {result.status === "belum-mencapai-nisab" ? (
            <div className="flex flex-col gap-2">
              <p className="font-heading text-base font-bold text-ink">Harta belum mencapai nisab</p>
              <p className="text-sm text-muted">Total harta: {formatRupiah(result.totalHartaIdr)}</p>
              <p className="text-sm text-muted">Nisab: {formatRupiah(result.nisabIdr)}</p>
            </div>
          ) : null}

          {result.status === "wajib-zakat" ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-muted">Zakat yang perlu dikeluarkan</p>
              <p className="font-heading text-2xl font-extrabold text-brand-dark">
                {formatRupiah(result.zakatIdr)}
              </p>
              <p className="text-sm text-muted">Total harta: {formatRupiah(result.totalHartaIdr)}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
