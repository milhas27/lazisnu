"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  calculateZakatMal,
  formatRupiah,
  formatRupiahDigits,
  nisabIdr,
  parseRupiahDigits,
  type ZakatResult,
} from "@/lib/zakat/calculate";
import { zakatConfig } from "@/lib/zakat/config";

const zakatTypes = [
  { id: "mal", label: "Zakat Mal", available: true },
  { id: "pertanian", label: "Zakat Pertanian", available: false },
  { id: "perdagangan", label: "Zakat Perdagangan", available: false },
  { id: "emas", label: "Zakat Emas, Perak dan Perhiasan", available: false },
  { id: "tambak", label: "Zakat Tambak", available: false },
  { id: "saham", label: "Zakat Saham", available: false },
  { id: "peternakan", label: "Zakat Peternakan", available: false },
  { id: "perusahaan", label: "Zakat Perusahaan", available: false },
  { id: "properti", label: "Zakat Properti", available: false },
  { id: "pertambangan", label: "Zakat Pertambangan", available: false },
  { id: "pendapatan-jasa", label: "Zakat Pendapatan Dan Jasa", available: false },
  { id: "profesi", label: "Zakat Profesi", available: false },
];

const MAX_RUPIAH_DIGITS = 15;

const inputClassName =
  "w-full rounded-xl border border-line bg-white py-3 pl-12 pr-4 text-base text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export function ZakatCalculator() {
  const baseId = useId();
  const [rawValues, setRawValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ZakatResult | null>(null);
  const caretRef = useRef<{
    inputId: string;
    digitsBefore: number;
    forward: boolean;
  } | null>(null);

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

  function handleChange(key: string, event: ChangeEvent<HTMLInputElement>) {
    const typed = event.target.value;
    const typedDigits = typed.replace(/\D/g, "");
    const rejected = typedDigits.length > MAX_RUPIAH_DIGITS;

    const caret = event.target.selectionStart ?? typed.length;
    const digitsBefore = typed.slice(0, caret).replace(/\D/g, "").length;
    caretRef.current = {
      inputId: `${baseId}-${key}`,
      digitsBefore: rejected ? Math.max(0, digitsBefore - 1) : digitsBefore,
      forward: (event.nativeEvent as InputEvent).inputType === "deleteContentForward",
    };

    setResult(null);
    setRawValues((previous) => ({
      ...previous,
      [key]: rejected ? (previous[key] ?? "") : typedDigits,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(
      calculateZakatMal(
        parseRupiahDigits(rawValues.harta ?? ""),
        parseRupiahDigits(rawValues.utang ?? ""),
      ),
    );
  }

  function handleReset() {
    setRawValues({});
    setResult(null);
  }

  const fields = [
    {
      key: "harta",
      label: "Total Harta",
      placeholder: "Masukkan total harta",
      hint: "Termasuk tabungan, deposito, investasi, dll",
    },
    {
      key: "utang",
      label: "Total Utang - Opsional",
      placeholder: "Masukkan total utang",
      hint: "Utang yang harus dibayar dalam waktu dekat",
    },
  ];

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-sm md:p-8">
      <h3 className="font-heading text-xl font-bold text-ink">Kalkulator Zakat</h3>
      <p className="mt-2 text-sm leading-6 text-muted">Hitung zakat Anda dengan mudah dan akurat</p>

      <div className="mt-6">
        <p className="font-heading text-sm font-semibold text-ink">Pilih Jenis Zakat</p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {zakatTypes.map((type) => (
            <button
              key={type.id}
              type="button"
              disabled={!type.available}
              aria-pressed={type.available}
              className={`rounded-xl border px-4 py-3 text-left font-heading text-sm font-semibold transition ${
                type.available
                  ? "border-brand bg-brand-soft text-brand-dark"
                  : "border-line bg-surface text-muted/70 cursor-not-allowed"
              }`}
            >
              {type.label}
              {type.available ? null : <span className="ml-2 text-xs font-normal">(segera hadir)</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-line bg-surface p-4 text-sm leading-6 text-muted">
        <p>
          Nisab: <span className="font-semibold text-ink">{formatRupiah(nisabIdr)}</span> (setara{" "}
          {zakatConfig.nisabGoldGrams} gram emas)
        </p>
        <p>
          Harga emas: <span className="font-semibold text-ink">{formatRupiah(zakatConfig.goldPricePerGramIdr)}/gram</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        {fields.map((field) => {
          const inputId = `${baseId}-${field.key}`;
          const raw = rawValues[field.key] ?? "";

          return (
            <div key={field.key} className="flex flex-col gap-2">
              <label htmlFor={inputId} className="font-heading text-sm font-semibold text-ink">
                {field.label}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-semibold text-muted">
                  Rp
                </span>
                <input
                  id={inputId}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={field.placeholder}
                  value={formatRupiahDigits(raw)}
                  onChange={(event) => handleChange(field.key, event)}
                  aria-describedby={`${inputId}-hint`}
                  className={inputClassName}
                />
              </div>
              <p id={`${inputId}-hint`} className="text-xs text-muted">
                {field.hint}
              </p>
            </div>
          );
        })}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-xl bg-brand px-6 py-3 font-heading text-sm font-bold text-white transition hover:bg-brand-dark"
          >
            Hitung Zakat
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-line bg-white px-6 py-3 font-heading text-sm font-bold text-ink transition hover:bg-surface"
          >
            Reset
          </button>
        </div>
      </form>

      <div className="mt-6 rounded-xl border border-line bg-surface p-5" aria-live="polite">
        <p className="font-heading text-base font-bold text-ink">Hasil Perhitungan</p>

        {result === null ? (
          <p className="mt-2 text-sm leading-6 text-muted">
            Isi form kalkulator dan klik &quot;Hitung Zakat&quot; untuk melihat hasil perhitungan zakat Anda
          </p>
        ) : null}

        {result?.status === "belum-mencapai-nisab" ? (
          <div className="mt-2 flex flex-col gap-2">
            <p className="text-sm font-semibold text-ink">Harta belum mencapai nisab</p>
            <p className="text-sm text-muted">Harta bersih: {formatRupiah(result.hartaBersihIdr)}</p>
            <p className="text-sm text-muted">Nisab: {formatRupiah(nisabIdr)}</p>
          </div>
        ) : null}

        {result?.status === "wajib-zakat" ? (
          <div className="mt-2 flex flex-col gap-2">
            <p className="text-sm text-muted">Zakat yang perlu dikeluarkan</p>
            <p className="font-heading text-2xl font-extrabold text-brand-dark">
              {formatRupiah(result.zakatIdr)}
            </p>
            <p className="text-sm text-muted">Harta bersih: {formatRupiah(result.hartaBersihIdr)}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
