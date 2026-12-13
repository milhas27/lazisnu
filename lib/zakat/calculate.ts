import { zakatConfig } from "./config";

export const nisabIdr = zakatConfig.nisabGoldGrams * zakatConfig.goldPricePerGramIdr;

export type ZakatResult =
  | { status: "belum-mencapai-nisab"; hartaBersihIdr: number }
  | { status: "wajib-zakat"; hartaBersihIdr: number; zakatIdr: number };

export function calculateZakatMal(hartaIdr: number, utangIdr: number): ZakatResult {
  const hartaBersihIdr = Math.max(0, hartaIdr - utangIdr);

  if (hartaBersihIdr < nisabIdr) {
    return { status: "belum-mencapai-nisab", hartaBersihIdr };
  }

  return {
    status: "wajib-zakat",
    hartaBersihIdr,
    zakatIdr: hartaBersihIdr * zakatConfig.zakatRate,
  };
}

const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number) {
  return `Rp ${rupiahFormatter.format(value)}`;
}

export function formatRupiahDigits(raw: string) {
  return raw === "" ? "" : rupiahFormatter.format(Number(raw));
}

export function parseRupiahDigits(raw: string) {
  return raw === "" ? 0 : Number(raw);
}
