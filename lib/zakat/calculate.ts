import type { ZakatConfig } from "./config";

export type ZakatAssets = {
  nilaiUangIdr: number;
  beratEmasGram: number;
};

export type ZakatResult =
  | { status: "belum-final" }
  | { status: "belum-mencapai-nisab"; totalHartaIdr: number; nisabIdr: number }
  | { status: "wajib-zakat"; totalHartaIdr: number; nisabIdr: number; zakatIdr: number };

export function calculateZakat(assets: ZakatAssets, config: ZakatConfig): ZakatResult {
  const { isVerified, goldPricePerGramIdr, nisabGoldGrams, zakatRate } = config;

  if (!isVerified || goldPricePerGramIdr === null || nisabGoldGrams === null || zakatRate === null) {
    return { status: "belum-final" };
  }

  const totalHartaIdr = assets.nilaiUangIdr + assets.beratEmasGram * goldPricePerGramIdr;
  const nisabIdr = nisabGoldGrams * goldPricePerGramIdr;

  if (totalHartaIdr < nisabIdr) {
    return { status: "belum-mencapai-nisab", totalHartaIdr, nisabIdr };
  }

  return {
    status: "wajib-zakat",
    totalHartaIdr,
    nisabIdr,
    zakatIdr: totalHartaIdr * zakatRate,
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

export function parseGramInput(raw: string) {
  const value = Number(raw.replace(",", "."));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
