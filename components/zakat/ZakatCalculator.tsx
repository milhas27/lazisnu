"use client";

import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  calculateNisabIdr,
  calculateZakat,
  formatRupiah,
  formatRupiahDigits,
  parseRupiahDigits,
  type ZakatCalculationResult,
  type ZakatConfig,
  type ZakatInput,
  type ZakatTypeId,
} from "@/lib/zakat/calculate";
import { zakatConfig } from "@/lib/zakat/config";

type Field = {
  key: string;
  label: string;
  hint: string;
  kind: "currency" | "number";
  placeholder: string;
  unit?: string;
  optional?: boolean;
};

type SelectField = {
  key: string;
  label: string;
  hint: string;
  options: { value: string; label: string }[];
};

const zakatTypes: {
  id: ZakatTypeId;
  label: string;
  short: string;
  icon: string;
}[] = [
  { id: "mal", label: "Zakat Mal", short: "Harta & simpanan", icon: "◈" },
  { id: "emas", label: "Emas, Perak & Perhiasan", short: "Logam mulia", icon: "◇" },
  { id: "perdagangan", label: "Zakat Perdagangan", short: "Usaha & niaga", icon: "▤" },
  { id: "saham", label: "Zakat Saham", short: "Investasi saham", icon: "▥" },
  { id: "peternakan", label: "Zakat Peternakan", short: "Kambing, domba, sapi", icon: "♧" },
  { id: "pertanian", label: "Zakat Pertanian", short: "Hasil panen", icon: "❧" },
  { id: "perusahaan", label: "Zakat Perusahaan", short: "Aset badan usaha", icon: "▦" },
  { id: "properti", label: "Zakat Properti", short: "Pendapatan sewa", icon: "⌂" },
  { id: "pertambangan", label: "Zakat Pertambangan", short: "Hasil tambang", icon: "⬡" },
  { id: "profesi", label: "Zakat Profesi", short: "Gaji rutin", icon: "♙" },
  { id: "pendapatan-jasa", label: "Pendapatan & Jasa", short: "Honor & proyek", icon: "↗" },
  { id: "tambak", label: "Zakat Tambak", short: "Budidaya ikan/udang", icon: "≋" },
  { id: "fitrah", label: "Zakat Fitrah", short: "Per jiwa", icon: "☾" },
];

const inputClassName =
  "w-full rounded-xl border border-line bg-white py-3 pl-12 pr-4 text-base text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/10";
const MAX_INPUT_DIGITS = 15;

function getSelectFields(type: ZakatTypeId): SelectField[] {
  switch (type) {
    case "emas":
      return [
        {
          key: "jenisLogam",
          label: "Jenis logam",
          hint: "Pilih logam yang dimiliki sebagai simpanan atau investasi.",
          options: [
            { value: "emas", label: "Emas" },
            { value: "perak", label: "Perak" },
          ],
        },
      ];
    case "peternakan":
      return [
        {
          key: "jenisTernak",
          label: "Jenis ternak",
          hint: "Tabel kalkulator mencakup kambing, domba, sapi, dan kerbau.",
          options: [
            { value: "kambing", label: "Kambing" },
            { value: "domba", label: "Domba" },
            { value: "sapi", label: "Sapi" },
            { value: "kerbau", label: "Kerbau" },
          ],
        },
        {
          key: "sudahHaul",
          label: "Sudah dimiliki satu tahun hijriah?",
          hint: "Zakat ternak mensyaratkan haul untuk ternak yang memenuhi ketentuan.",
          options: [
            { value: "ya", label: "Ya, sudah" },
            { value: "tidak", label: "Belum" },
          ],
        },
        {
          key: "digembalakan",
          label: "Apakah ternak digembalakan?",
          hint: "Ternak kandang/intensif dapat menggunakan pendekatan berbeda.",
          options: [
            { value: "ya", label: "Ya, digembalakan" },
            { value: "tidak", label: "Tidak, dipelihara intensif" },
          ],
        },
      ];
    case "pertanian":
      return [
        {
          key: "bentukHasil",
          label: "Bentuk hasil panen",
          hint: "Pilih satuan hasil panen yang Anda masukkan.",
          options: [
            { value: "gabah", label: "Gabah" },
            { value: "beras", label: "Beras" },
          ],
        },
        {
          key: "pengairan",
          label: "Sistem pengairan",
          hint: "Kadar berbeda sesuai sumber air dan biaya pengairan.",
          options: [
            { value: "alami", label: "Air hujan/sungai (10%)" },
            { value: "berbiaya", label: "Irigasi berbiaya (5%)" },
          ],
        },
      ];
    case "pertambangan":
      return [
        {
          key: "jenisHasilTambang",
          label: "Jenis harta yang dihitung",
          hint: "Rikaz adalah harta terpendam/temuan, bukan semua hasil tambang.",
          options: [
            { value: "usaha", label: "Hasil usaha pertambangan" },
            { value: "rikaz", label: "Rikaz / harta temuan" },
          ],
        },
      ];
    default:
      return [];
  }
}

function getFields(
  type: ZakatTypeId,
  selections: Record<string, string>,
): Field[] {
  switch (type) {
    case "mal":
      return [
        { key: "totalHarta", label: "Total harta yang dimiliki", hint: "Uang tunai, rekening, tabungan, deposito, dan investasi yang belum dihitung di tempat lain.", kind: "currency", placeholder: "Masukkan total harta" },
        { key: "utang", label: "Utang jatuh tempo", hint: "Utang jangka pendek yang harus dibayar dalam waktu dekat.", kind: "currency", placeholder: "Masukkan utang yang jatuh tempo" },
      ];
    case "emas":
      return [
        { key: "beratGram", label: "Berat logam yang dimiliki", hint: "Masukkan jumlah gram yang menjadi simpanan/investasi dan telah dimiliki selama satu tahun hijriah.", kind: "number", unit: "gram", placeholder: "Contoh: 100" },
        ...(selections.jenisLogam === "perak"
          ? [{ key: "hargaPerak", label: "Harga perak per gram", hint: "Sesuaikan dengan harga perak saat zakat ditunaikan. Nilai awal mengikuti referensi NU Care.", kind: "currency" as const, placeholder: "Masukkan harga per gram" }]
          : []),
      ];
    case "perdagangan":
      return [
        { key: "nilaiPersediaan", label: "Nilai persediaan barang dagang", hint: "Nilai barang yang memang disiapkan untuk dijual pada akhir periode haul.", kind: "currency", placeholder: "Masukkan nilai persediaan" },
        { key: "kasUsaha", label: "Kas dan simpanan usaha", hint: "Kas, saldo rekening usaha, dan laba yang masih tersimpan.", kind: "currency", placeholder: "Masukkan kas usaha" },
        { key: "piutangUsaha", label: "Piutang yang diperkirakan tertagih", hint: "Tagihan usaha yang realistis akan diterima.", kind: "currency", placeholder: "Masukkan piutang usaha" },
        { key: "utangUsaha", label: "Utang usaha jangka pendek", hint: "Kewajiban usaha yang jatuh tempo dan dapat dikurangkan.", kind: "currency", placeholder: "Masukkan utang usaha" },
      ];
    case "saham":
      return [
        { key: "nilaiPortofolio", label: "Nilai pasar portofolio saham", hint: "Gunakan nilai pasar saham yang dimiliki pada tanggal perhitungan.", kind: "currency", placeholder: "Masukkan nilai portofolio" },
        { key: "dividenTunai", label: "Dividen tunai yang dimiliki", hint: "Dividen yang sudah diterima dan masih menjadi bagian harta.", kind: "currency", placeholder: "Masukkan dividen", optional: true },
        { key: "utangJatuhTempo", label: "Kewajiban jangka pendek", hint: "Utang yang terkait langsung dan jatuh tempo dalam waktu dekat.", kind: "currency", placeholder: "Masukkan kewajiban", optional: true },
      ];
    case "peternakan":
      return [
        { key: "jumlahEkor", label: "Jumlah ternak", hint: "Hitung hanya ternak yang dimiliki penuh dan memenuhi syarat zakat.", kind: "number", unit: "ekor", placeholder: "Masukkan jumlah ekor" },
      ];
    case "pertanian":
      return [
        { key: "beratPanenKg", label: "Berat hasil panen", hint: "Nisab acuan: 653 kg gabah atau sekitar 520 kg beras.", kind: "number", unit: "kg", placeholder: "Masukkan berat panen" },
        { key: "hargaPerKg", label: "Harga per kilogram", hint: "Isi untuk melihat perkiraan nilai zakat dalam rupiah. Kosongkan bila zakat dibayar dalam hasil panen.", kind: "currency", placeholder: "Masukkan harga per kg", optional: true },
      ];
    case "perusahaan":
      return [
        { key: "kasPerusahaan", label: "Kas dan setara kas", hint: "Kas dan saldo bank yang dapat digunakan perusahaan.", kind: "currency", placeholder: "Masukkan kas perusahaan" },
        { key: "persediaanPerusahaan", label: "Persediaan lancar", hint: "Persediaan barang/bahan yang termasuk aset lancar.", kind: "currency", placeholder: "Masukkan nilai persediaan" },
        { key: "piutangPerusahaan", label: "Piutang lancar tertagih", hint: "Piutang usaha yang diperkirakan dapat ditagih.", kind: "currency", placeholder: "Masukkan piutang" },
        { key: "kewajibanLancar", label: "Kewajiban jangka pendek", hint: "Kewajiban yang jatuh tempo pada periode berjalan.", kind: "currency", placeholder: "Masukkan kewajiban" },
      ];
    case "properti":
      return [
        { key: "pendapatanSewaTahunan", label: "Pendapatan sewa selama setahun", hint: "Jumlah uang sewa yang benar-benar diterima selama 12 bulan.", kind: "currency", placeholder: "Masukkan pendapatan sewa" },
        { key: "biayaProperti", label: "Biaya langsung properti", hint: "Biaya perawatan/pengelolaan yang terkait langsung dengan pendapatan sewa.", kind: "currency", placeholder: "Masukkan biaya properti" },
        { key: "utangJatuhTempo", label: "Kewajiban jatuh tempo", hint: "Kewajiban jangka pendek terkait pengelolaan properti.", kind: "currency", placeholder: "Masukkan kewajiban", optional: true },
      ];
    case "pertambangan":
      return selections.jenisHasilTambang === "rikaz"
        ? [{ key: "nilaiTemuan", label: "Nilai rikaz/harta temuan", hint: "Masukkan nilai harta temuan yang telah dipastikan termasuk rikaz menurut ketentuan fikih.", kind: "currency", placeholder: "Masukkan nilai temuan" }]
        : [
            { key: "nilaiPenjualanTambang", label: "Nilai hasil penjualan tambang", hint: "Nilai penjualan hasil tambang dalam periode perhitungan.", kind: "currency", placeholder: "Masukkan nilai penjualan" },
            { key: "biayaTambang", label: "Biaya produksi langsung", hint: "Biaya yang langsung diperlukan untuk memperoleh hasil tambang.", kind: "currency", placeholder: "Masukkan biaya produksi" },
            { key: "utangJangkaPendek", label: "Kewajiban jangka pendek", hint: "Kewajiban yang terkait langsung dan jatuh tempo.", kind: "currency", placeholder: "Masukkan kewajiban", optional: true },
          ];
    case "profesi":
      return [
        { key: "gajiBulanan", label: "Gaji/penghasilan rutin per bulan", hint: "Pendapatan rutin dari pekerjaan atau profesi.", kind: "currency", placeholder: "Masukkan penghasilan bulanan" },
        { key: "penghasilanLainBulanan", label: "Penghasilan rutin lainnya", hint: "Tambahan penghasilan bulanan, seperti tunjangan atau honor rutin.", kind: "currency", placeholder: "Masukkan penghasilan lainnya", optional: true },
      ];
    case "pendapatan-jasa":
      return [
        { key: "pendapatanJasaTahunan", label: "Total pendapatan jasa setahun", hint: "Akumulasikan fee proyek, honorarium, freelance, atau jasa non-rutin selama setahun.", kind: "currency", placeholder: "Masukkan total pendapatan" },
        { key: "biayaJasa", label: "Biaya langsung pendapatan", hint: "Biaya langsung yang diperlukan untuk menghasilkan pendapatan jasa.", kind: "currency", placeholder: "Masukkan biaya terkait", optional: true },
      ];
    case "tambak":
      return [
        { key: "nilaiHasilTambak", label: "Nilai hasil/persediaan tambak", hint: "Nilai hasil panen ikan/udang atau persediaan usaha pada akhir periode.", kind: "currency", placeholder: "Masukkan nilai hasil tambak" },
        { key: "kasTambak", label: "Kas usaha tambak", hint: "Kas dan saldo usaha yang masih dimiliki.", kind: "currency", placeholder: "Masukkan kas tambak", optional: true },
        { key: "piutangTambak", label: "Piutang usaha yang tertagih", hint: "Tagihan hasil penjualan yang diperkirakan diterima.", kind: "currency", placeholder: "Masukkan piutang", optional: true },
        { key: "biayaOperasionalTambak", label: "Biaya operasional langsung", hint: "Biaya pakan, benih, energi, dan biaya langsung terkait siklus usaha.", kind: "currency", placeholder: "Masukkan biaya operasional" },
        { key: "utangTambak", label: "Utang usaha jangka pendek", hint: "Kewajiban usaha tambak yang jatuh tempo.", kind: "currency", placeholder: "Masukkan utang", optional: true },
      ];
    case "fitrah":
      return [
        { key: "jumlahJiwa", label: "Jumlah jiwa yang ditunaikan", hint: "Termasuk diri sendiri dan anggota keluarga/tanggungan yang wajib dizakati.", kind: "number", unit: "jiwa", placeholder: "Masukkan jumlah jiwa" },
        { key: "hargaBerasPerKg", label: "Harga beras per kilogram", hint: "Isi untuk mengetahui perkiraan nominal uang. Nilai uang mengikuti harga dan ketetapan amil setempat.", kind: "currency", placeholder: "Masukkan harga beras", optional: true },
      ];
  }
}

function getTypeNote(type: ZakatTypeId, config: ZakatConfig) {
  const nisab = formatRupiah(calculateNisabIdr(config));
  switch (type) {
    case "mal":
      return `Nisab setara 85 gram emas (${nisab}), kadar 2,5%, dan umumnya memenuhi haul satu tahun hijriah.`;
    case "emas":
      return "Emas: nisab 85 gram. Perak: nisab 595 gram. Kadar 2,5% setelah memenuhi haul. Perhiasan yang dipakai sehari-hari dapat memiliki ketentuan berbeda.";
    case "perdagangan":
    case "saham":
    case "perusahaan":
      return `Nisab acuan setara 85 gram emas (${nisab}), kadar 2,5%, dan penilaian umumnya dilakukan setelah haul satu tahun.`;
    case "peternakan":
      return "Peternakan memiliki nisab dan jumlah hewan yang dikeluarkan berbeda menurut jenis ternak. Kalkulator ini menampilkan tabel ringkas kambing, domba, sapi, dan kerbau.";
    case "pertanian":
      return "Zakat dikeluarkan saat panen, tanpa menunggu haul. Nisab acuan 653 kg gabah atau sekitar 520 kg beras; kadar 10% untuk pengairan alami dan 5% untuk irigasi berbiaya.";
    case "properti":
      return `Form ini menghitung hasil bersih sewa, bukan harga properti. Nisab acuan yang digunakan adalah 85 gram emas (${nisab}) dengan kadar 2,5%; konsultasikan cara penggabungan hasil sewa dan haul.`;
    case "pertambangan":
      return "Hasil tambang dan rikaz tidak selalu memiliki perlakuan yang sama. Pilih jenis harta dengan tepat; hasil tambang usaha di sini hanya estimasi, sedangkan rikaz memakai kadar 20%.";
    case "profesi":
      return `Nisab bulanan dihitung sebagai 1/12 dari nisab tahunan setara 85 gram emas (${formatRupiah(calculateNisabIdr(config) / 12)} per bulan), dengan kadar 2,5%.`;
    case "pendapatan-jasa":
      return `Form ini mengakumulasikan pendapatan jasa bersih selama setahun dan membandingkannya dengan nisab 85 gram emas (${nisab}), kadar 2,5%.`;
    case "tambak":
      return `Estimasi memakai pendekatan aset usaha/perdagangan: nisab 85 gram emas (${nisab}), kadar 2,5%, dengan penilaian akhir periode haul.`;
    case "fitrah":
      return "Takaran umum 2,5 kg makanan pokok per jiwa. Ditunaikan pada bulan Ramadan sebelum salat Idulfitri; nominal uang harus mengikuti harga dan ketetapan amil setempat.";
  }
}

export function ZakatCalculator({
  config = zakatConfig,
}: {
  config?: ZakatConfig;
}) {
  const baseId = useId();
  const [selectedType, setSelectedType] = useState<ZakatTypeId>("mal");
  const [rawValues, setRawValues] = useState<Record<string, string>>({});
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ZakatCalculationResult | null>(null);
  const [formError, setFormError] = useState("");
  const caretRef = useRef<{
    inputId: string;
    digitsBefore: number;
    forward: boolean;
  } | null>(null);

  const selectFields = useMemo(() => getSelectFields(selectedType), [selectedType]);
  const fields = useMemo(
    () => getFields(selectedType, selections),
    [selectedType, selections],
  );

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
    const rejected = typedDigits.length > MAX_INPUT_DIGITS;
    const caret = event.target.selectionStart ?? typed.length;
    const digitsBefore = typed.slice(0, caret).replace(/\D/g, "").length;

    caretRef.current = {
      inputId: `${baseId}-${key}`,
      digitsBefore: rejected ? Math.max(0, digitsBefore - 1) : digitsBefore,
      forward: (event.nativeEvent as InputEvent).inputType === "deleteContentForward",
    };

    setFormError("");
    setResult(null);
    setRawValues((previous) => ({
      ...previous,
      [key]: rejected ? previous[key] ?? "" : typedDigits,
    }));
  }

  function selectType(type: ZakatTypeId) {
    setSelectedType(type);
    setRawValues({});
    setSelections({});
    setResult(null);
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missingField = fields.find(
      (field) => !field.optional && (rawValues[field.key] ?? "").trim() === "",
    );
    const missingSelect = selectFields.find((field) => !selections[field.key]);

    if (missingSelect) {
      setFormError(`Silakan pilih ${missingSelect.label.toLocaleLowerCase("id-ID")} terlebih dahulu.`);
      setResult(null);
      return;
    }

    if (missingField) {
      setFormError(`Silakan isi ${missingField.label.toLocaleLowerCase("id-ID")} terlebih dahulu.`);
      setResult(null);
      return;
    }

    const input: ZakatInput = { ...selections };
    for (const [key, value] of Object.entries(rawValues)) {
      input[key] = parseRupiahDigits(value);
    }

    setFormError("");
    setResult(calculateZakat(selectedType, input, config));
  }

  function handleReset() {
    setRawValues({});
    setSelections({});
    setResult(null);
    setFormError("");
  }

  const selectedTypeInfo = zakatTypes.find((type) => type.id === selectedType)!;
  const success = result?.status === "wajib-zakat" || result?.status === "wajib-zakat-hewan";
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <style>{`
        @keyframes zakatPanelEnter {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes zakatResultEnter {
          from { opacity: 0; transform: translateY(9px) scale(.99); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .zakat-step-panel {
          animation: zakatPanelEnter 460ms cubic-bezier(.22,1,.36,1) both;
          transform-origin: top center;
        }

        .zakat-type-card {
          transition: transform 220ms ease, border-color 220ms ease,
            background-color 220ms ease, box-shadow 220ms ease;
        }

        .zakat-type-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 9px 22px rgba(0, 75, 36, .07);
        }

        .zakat-type-card:active,
        .zakat-action-button:active {
          transform: scale(.985);
        }

        .zakat-form-field {
          min-height: 158px;
          border: 1px solid var(--zakat-field-border, #e5e9e6);
          background: #fff;
          transition: transform 220ms ease, border-color 220ms ease,
            box-shadow 220ms ease;
        }

        .zakat-form-field:hover {
          transform: translateY(-1px);
          border-color: rgba(0, 90, 46, .28);
          box-shadow: 0 8px 20px rgba(0, 75, 36, .045);
        }

        .zakat-field-label {
          display: flex;
          min-height: 2.6rem;
          align-items: flex-end;
        }

        .zakat-field-hint {
          min-height: 2.5rem;
        }

        .zakat-input-control {
          transition: border-color 180ms ease, box-shadow 180ms ease,
            background-color 180ms ease;
        }

        .zakat-action-button {
          transition: transform 200ms ease, box-shadow 200ms ease,
            background-color 200ms ease, border-color 200ms ease;
        }

        .zakat-action-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 18px rgba(0, 75, 36, .12);
        }

        .zakat-result-panel.is-calculated {
          animation: zakatResultEnter 420ms cubic-bezier(.22,1,.36,1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .zakat-step-panel,
          .zakat-result-panel.is-calculated {
            animation: none !important;
          }

          .zakat-type-card,
          .zakat-form-field,
          .zakat-input-control,
          .zakat-action-button {
            transition: none !important;
          }
        }
      `}</style>

      <div className="border-b border-line bg-gradient-to-br from-brand-dark via-brand to-emerald-700 px-5 py-6 text-white sm:px-7 sm:py-7">
        <div className="flex items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">Layanan ZISWAF</p>
            <h3 className="mt-1 font-heading text-xl font-extrabold sm:text-2xl">Kalkulator Zakat</h3>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
              Pilih jenis zakat, lengkapi data harta, lalu lihat estimasi kewajiban sesuai ketentuan masing-masing.
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 md:p-7">
        <section aria-labelledby={`${baseId}-type-heading`}>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">Langkah 1</p>
              <h4 id={`${baseId}-type-heading`} className="mt-1 font-heading text-base font-bold text-ink">
                Pilih jenis zakat
              </h4>
            </div>
            <span className="text-xs text-muted">{zakatTypes.length} jenis perhitungan</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {zakatTypes.map((type) => {
              const active = selectedType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectType(type.id)}
                  className={`zakat-type-card group min-h-[94px] rounded-2xl border p-3 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 ${
                    active
                      ? "border-brand bg-brand-soft shadow-sm ring-1 ring-brand/20"
                      : "border-line bg-white hover:border-brand/40 hover:bg-surface"
                  }`}
                >
                  <span className={`flex size-8 items-center justify-center rounded-xl text-lg ${active ? "bg-brand text-white" : "bg-surface text-brand"}`}>
                    {type.icon}
                  </span>
                  <span className={`mt-2 block font-heading text-xs font-bold leading-snug sm:text-sm ${active ? "text-brand-dark" : "text-ink"}`}>
                    {type.label}
                  </span>
                  <span className="mt-1 block text-[10px] leading-4 text-muted sm:text-[11px]">{type.short}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div key={selectedType} className="zakat-step-panel mt-7 rounded-2xl border border-brand/10 bg-brand-soft/40 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">Langkah 2</p>
              <h4 className="mt-1 font-heading text-lg font-bold text-brand-dark">{selectedTypeInfo.label}</h4>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-brand shadow-sm">Formulir zakat</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">{getTypeNote(selectedType, config)}</p>

          <form onSubmit={handleSubmit} className="mt-5" noValidate>
            {selectFields.length > 0 && (
              <div className={`mb-4 grid gap-4 ${selectFields.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                {selectFields.map((field, index) => {
                  const selectId = `${baseId}-${field.key}`;
                  return (
                    <div
                      key={field.key}
                      className={`zakat-form-field flex min-w-0 flex-col gap-2 rounded-xl p-4 ${selectFields.length > 1 && selectFields.length % 2 === 1 && index === selectFields.length - 1 ? "sm:col-span-2" : ""}`}
                    >
                      <label htmlFor={selectId} className="zakat-field-label font-heading text-sm font-semibold text-ink">{field.label}</label>
                      <select
                        id={selectId}
                        value={selections[field.key] ?? ""}
                        onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                          setSelections((previous) => ({ ...previous, [field.key]: event.target.value }));
                          if (field.key === "jenisLogam" && event.target.value === "perak") {
                            setRawValues((previous) => ({
                              ...previous,
                              hargaPerak: previous.hargaPerak ?? String(config.silverPricePerGramIdr ?? 15000),
                            }));
                          }
                          setResult(null);
                          setFormError("");
                        }}
                        required
                        className="zakat-input-control h-[50px] w-full rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                      >
                        <option value="">Pilih {field.label.toLocaleLowerCase("id-ID")}</option>
                        {field.options.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                      <p className="zakat-field-hint text-xs leading-5 text-muted">{field.hint}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className={`grid gap-4 ${fields.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
              {fields.map((field, index) => {
                const inputId = `${baseId}-${field.key}`;
                const raw = rawValues[field.key] ?? "";
                const isCurrency = field.kind === "currency";
                return (
                  <div
                    key={field.key}
                    className={`zakat-form-field flex min-w-0 flex-col gap-2 rounded-xl p-4 ${fields.length > 1 && fields.length % 2 === 1 && index === fields.length - 1 ? "sm:col-span-2" : ""}`}
                  >
                    <label htmlFor={inputId} className="zakat-field-label font-heading text-sm font-semibold text-ink">
                      {field.label}{field.optional ? <span className="ml-1 font-normal text-muted">(opsional)</span> : null}
                    </label>
                    <div className="relative">
                      {isCurrency ? (
                        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-semibold text-muted">Rp</span>
                      ) : null}
                      <input
                        id={inputId}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder={field.placeholder}
                        value={isCurrency ? formatRupiahDigits(raw) : raw}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => handleChange(field.key, event)}
                        aria-describedby={`${inputId}-hint`}
                        required={!field.optional}
                        className={`zakat-input-control ${inputClassName} ${isCurrency ? "pl-12" : "pl-4"} ${field.unit ? "pr-16" : "pr-4"}`}
                      />
                      {field.unit ? (
                        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-medium text-muted">{field.unit}</span>
                      ) : null}
                    </div>
                    <p id={`${inputId}-hint`} className="zakat-field-hint text-xs leading-5 text-muted">{field.hint}</p>
                  </div>
                );
              })}
            </div>

            {formError ? (
              <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</p>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleReset}
                className="zakat-action-button rounded-xl border border-line bg-white px-5 py-3 font-heading text-sm font-bold text-ink hover:bg-surface"
              >
                Reset
              </button>
              <button
                type="submit"
                className="zakat-action-button flex-1 rounded-xl bg-brand px-6 py-3 font-heading text-sm font-bold text-white shadow-sm hover:bg-brand-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20"
              >
                Hitung {selectedTypeInfo.label}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Harga emas acuan</p>
            <p className="mt-1 font-heading text-lg font-bold text-ink">{formatRupiah(config.goldPricePerGramIdr)}<span className="ml-1 text-xs font-medium text-muted">/gram</span></p>
            <p className="mt-1 text-[11px] text-muted">Nisab mal: {config.nisabGoldGrams} gram emas</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Harga perak acuan</p>
            <p className="mt-1 font-heading text-lg font-bold text-ink">{formatRupiah(config.silverPricePerGramIdr ?? 15000)}<span className="ml-1 text-xs font-medium text-muted">/gram</span></p>
            <p className="mt-1 text-[11px] text-muted">Nisab perak: {config.nisabSilverGrams ?? 595} gram</p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Nisab zakat mal</p>
            <p className="mt-1 font-heading text-lg font-bold text-brand-dark">{formatRupiah(calculateNisabIdr(config))}</p>
            <p className="mt-1 text-[11px] text-muted">Referensi: {config.priceReferenceDate ?? "harga perlu diperbarui berkala"}</p>
          </div>
        </div>

        <section className={`zakat-result-panel mt-6 overflow-hidden rounded-2xl border border-line ${result ? "is-calculated" : ""}`} aria-live="polite">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-4 sm:px-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">Langkah 3</p>
              <h4 className="mt-1 font-heading text-base font-bold text-ink">Hasil perhitungan</h4>
            </div>
            {result ? (
              <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${success ? "bg-emerald-100 text-emerald-800" : result.status === "perlu-konsultasi" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>
                {success ? "Perlu ditunaikan" : result.status === "perlu-konsultasi" ? "Perlu konfirmasi" : result.status === "tidak-wajib" ? "Belum wajib" : "Belum wajib zakat"}
              </span>
            ) : null}
          </div>

          <div className="p-4 sm:p-5">
            {!result ? (
              <p className="text-sm leading-6 text-muted">Lengkapi formulir dan tekan tombol Hitung untuk melihat estimasi zakat yang perlu ditunaikan.</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted">{result.typeLabel}</p>
                  <p className="mt-1 font-heading text-lg font-bold text-ink">{result.objectLabel}</p>
                </div>

                {result.zakatIdr !== undefined || result.zakatQuantity !== undefined || result.zakatText !== undefined ? (
                  <div className="rounded-2xl bg-brand-dark p-4 text-white sm:p-5">
                    <p className="text-xs font-medium text-white/70">Zakat yang perlu dikeluarkan</p>
                    {result.zakatIdr !== undefined ? (
                      <p className="mt-1 font-heading text-2xl font-extrabold sm:text-3xl">{formatRupiah(result.zakatIdr)}</p>
                    ) : null}
                    {result.zakatText ? (
                      <p className="mt-1 font-heading text-xl font-bold sm:text-2xl">{result.zakatText}</p>
                    ) : null}
                    {result.zakatQuantity !== undefined ? (
                      <p className="mt-1 font-heading text-xl font-bold sm:text-2xl">
                        {result.zakatQuantity.toLocaleString("id-ID", { maximumFractionDigits: 2 })} {result.zakatUnit}
                      </p>
                    ) : null}
                    {result.zakatIdr === undefined && result.zakatQuantity !== undefined && selectedType === "fitrah" ? (
                      <p className="mt-2 text-xs text-white/70">Masukkan harga beras per kg untuk melihat estimasi pembayaran dalam rupiah.</p>
                    ) : null}
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  {result.hartaBersihIdr !== undefined ? (
                    <div className="rounded-xl border border-line p-3">
                      <p className="text-xs text-muted">Nilai bersih/objek</p>
                      <p className="mt-1 font-semibold text-ink">{formatRupiah(result.hartaBersihIdr)}</p>
                    </div>
                  ) : null}
                  <div className="rounded-xl border border-line p-3">
                    <p className="text-xs text-muted">Nisab</p>
                    <p className="mt-1 text-sm font-semibold text-ink">{result.nisabLabel}</p>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <p className="text-xs text-muted">Kadar/ketentuan</p>
                    <p className="mt-1 text-sm font-semibold text-ink">{result.rateLabel}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-surface p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Dasar perhitungan</p>
                  <p className="mt-2 text-sm leading-6 text-ink">{result.calculation}</p>
                  <p className="mt-3 text-xs leading-5 text-muted">{result.note}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <p className="mt-5 text-[11px] leading-5 text-muted">
          Kalkulator ini memberikan estimasi berdasarkan parameter yang ditampilkan, bukan fatwa atau penetapan kewajiban individual. Untuk kondisi khusus—terutama perhiasan, peternakan intensif, tambak, perusahaan, pertambangan, dan properti—konfirmasikan perhitungan kepada amil zakat atau ahli fikih. Rujukan: {" "}
          <a href="https://www.nucare.id/kalkulator-zakat" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-2">NU Care-LAZISNU</a>
          {" · "}
          <a href="https://www.baznas.go.id/kalkulatorzakat" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-2">BAZNAS</a>.
        </p>
      </div>
    </div>
  );
}
