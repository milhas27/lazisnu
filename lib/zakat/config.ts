// Seluruh nilai null menandakan ketentuan belum diverifikasi. Kalkulator tidak menampilkan nominal zakat selama isVerified bernilai false.
export const zakatConfig = {
  isVerified: false,
  goldPricePerGramIdr: null as number | null,
  nisabGoldGrams: null as number | null,
  zakatRate: null as number | null,
};

export type ZakatConfig = typeof zakatConfig;
