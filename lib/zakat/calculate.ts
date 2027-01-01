import { zakatConfig } from "./config";

export type ZakatConfig = {
  goldPricePerGramIdr: number;
  nisabGoldGrams: number;
  zakatRate: number;
  silverPricePerGramIdr?: number;
  nisabSilverGrams?: number;
  agricultureNisabGabahKg?: number;
  agricultureNisabBerasKg?: number;
  fitrahKgPerPerson?: number;
  priceReferenceDate?: string;
};

export function calculateNisabIdr(config: ZakatConfig = zakatConfig) {
  return config.nisabGoldGrams * config.goldPricePerGramIdr;
}

export type ZakatResult =
  | { status: "belum-mencapai-nisab"; hartaBersihIdr: number }
  | { status: "wajib-zakat"; hartaBersihIdr: number; zakatIdr: number };

export function calculateZakatMal(
  hartaIdr: number,
  utangIdr: number,
  config: ZakatConfig = zakatConfig,
): ZakatResult {
  const hartaBersihIdr = Math.max(0, hartaIdr - utangIdr);

  if (hartaBersihIdr < calculateNisabIdr(config)) {
    return { status: "belum-mencapai-nisab", hartaBersihIdr };
  }

  return {
    status: "wajib-zakat",
    hartaBersihIdr,
    zakatIdr: Math.round(hartaBersihIdr * config.zakatRate),
  };
}

export type ZakatTypeId =
  | "mal"
  | "pertanian"
  | "perdagangan"
  | "emas"
  | "tambak"
  | "saham"
  | "peternakan"
  | "perusahaan"
  | "properti"
  | "pertambangan"
  | "pendapatan-jasa"
  | "profesi"
  | "fitrah";

export type ZakatInput = Record<string, string | number | boolean | undefined>;

export type ZakatCalculationResult = {
  status:
    | "wajib-zakat"
    | "belum-mencapai-nisab"
    | "wajib-zakat-hewan"
    | "tidak-wajib"
    | "perlu-konsultasi";
  typeLabel: string;
  objectLabel: string;
  hartaBersihIdr?: number;
  nisabIdr?: number;
  nisabLabel: string;
  rateLabel: string;
  zakatIdr?: number;
  zakatQuantity?: number;
  zakatUnit?: string;
  zakatText?: string;
  calculation: string;
  note: string;
};

const amount = (value: ZakatInput[string]) => {
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const moneyResult = (
  typeLabel: string,
  objectLabel: string,
  netIdr: number,
  config: ZakatConfig,
  note: string,
  rate = config.zakatRate,
): ZakatCalculationResult => {
  const hartaBersihIdr = Math.max(0, netIdr);
  const nisabIdr = calculateNisabIdr(config);
  const rateLabel = `${(rate * 100).toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;

  if (hartaBersihIdr < nisabIdr) {
    return {
      status: "belum-mencapai-nisab",
      typeLabel,
      objectLabel,
      hartaBersihIdr,
      nisabIdr,
      nisabLabel: `85 gram emas (${formatRupiah(nisabIdr)})`,
      rateLabel,
      calculation: "Harta bersih belum mencapai nisab acuan.",
      note,
    };
  }

  return {
    status: "wajib-zakat",
    typeLabel,
    objectLabel,
    hartaBersihIdr,
    nisabIdr,
    nisabLabel: `85 gram emas (${formatRupiah(nisabIdr)})`,
    rateLabel,
    zakatIdr: Math.round(hartaBersihIdr * rate),
    calculation: `${formatRupiah(hartaBersihIdr)} × ${rateLabel}`,
    note,
  };
};

const belowNisab = (
  typeLabel: string,
  objectLabel: string,
  hartaBersihIdr: number,
  nisabIdr: number,
  rateLabel: string,
  note: string,
): ZakatCalculationResult => ({
  status: "belum-mencapai-nisab",
  typeLabel,
  objectLabel,
  hartaBersihIdr: Math.max(0, hartaBersihIdr),
  nisabIdr,
  nisabLabel: formatRupiah(nisabIdr),
  rateLabel,
  calculation: "Nilai belum mencapai nisab acuan.",
  note,
});

function calculateLivestock(input: ZakatInput): ZakatCalculationResult {
  const typeLabel = "Zakat Peternakan";
  const animal = String(input.jenisTernak ?? "");
  const count = Math.floor(amount(input.jumlahEkor));
  const hasHaul = input.sudahHaul === "ya";
  const grazes = input.digembalakan === "ya";

  if (!hasHaul) {
    return {
      status: "tidak-wajib",
      typeLabel,
      objectLabel: "Kepemilikan ternak",
      nisabLabel: "Haul satu tahun",
      rateLabel: "Berdasarkan jumlah dan jenis ternak",
      calculation: "Belum memenuhi syarat haul satu tahun.",
      note: "Kalkulator ini menerapkan ketentuan zakat ternak yang dipelihara selama satu tahun. Ternak yang diperjualbelikan dapat masuk perhitungan zakat perdagangan.",
    };
  }

  if (!grazes) {
    return {
      status: "perlu-konsultasi",
      typeLabel,
      objectLabel: "Ternak yang tidak digembalakan",
      nisabLabel: "Bergantung pada tujuan dan pola usaha",
      rateLabel: "Tidak dihitung otomatis",
      calculation: "Ternak intensif/kandang dapat memiliki pendekatan perhitungan berbeda.",
      note: "Apabila ternak dipelihara sebagai usaha jual-beli, pertimbangkan perhitungan zakat perdagangan. Konfirmasikan objek dan pengurang biaya kepada amil atau ahli fikih setempat.",
    };
  }

  if (animal === "kambing" || animal === "domba") {
    let due = 0;
    if (count >= 40 && count <= 120) due = 1;
    else if (count <= 200 && count >= 121) due = 2;
    else if (count <= 300 && count >= 201) due = 3;
    else if (count >= 301) due = Math.floor((count - 1) / 100) + 1;

    if (due === 0) {
      return {
        status: "belum-mencapai-nisab",
        typeLabel,
        objectLabel: `${count} ekor ${animal}`,
        nisabLabel: "40 ekor",
        rateLabel: "Berdasarkan jumlah ternak",
        calculation: "Jumlah ternak belum mencapai nisab 40 ekor.",
        note: "Ketentuan ini untuk kambing/domba yang memenuhi syarat kepemilikan, haul, dan penggembalaan.",
      };
    }

    return {
      status: "wajib-zakat-hewan",
      typeLabel,
      objectLabel: `${count} ekor ${animal}`,
      nisabLabel: "40 ekor",
      rateLabel: "Berdasarkan tabel zakat ternak",
      zakatText: `${due} ekor ${animal}`,
      calculation: `Kewajiban zakat: ${due} ekor ${animal}.`,
      note: "Ketentuan umum: 40–120 ekor = 1 ekor; 121–200 = 2 ekor; 201–300 = 3 ekor; selanjutnya bertambah 1 ekor untuk setiap tambahan 100 ekor. Perhatikan juga umur dan kualitas hewan yang menjadi zakat.",
    };
  }

  if (animal === "sapi" || animal === "kerbau") {
    let due = "";
    if (count >= 30 && count <= 39) due = "1 ekor tabi' (umur 1 tahun masuk 2 tahun)";
    else if (count <= 59 && count >= 40) due = "1 ekor musinnah (umur 2 tahun masuk 3 tahun)";
    else if (count <= 69 && count >= 60) due = "2 ekor tabi'";
    else if (count <= 79 && count >= 70) due = "1 ekor tabi' dan 1 ekor musinnah";
    else if (count <= 89 && count >= 80) due = "2 ekor musinnah";
    else if (count <= 99 && count >= 90) due = "3 ekor tabi'";
    else if (count <= 109 && count >= 100) due = "2 ekor musinnah";
    else if (count <= 119 && count >= 110) due = "2 ekor musinnah dan 1 ekor tabi'";
    else if (count <= 129 && count >= 120) due = "3 ekor musinnah atau 4 ekor tabi'";

    if (count < 30) {
      return {
        status: "belum-mencapai-nisab",
        typeLabel,
        objectLabel: `${count} ekor ${animal}`,
        nisabLabel: "30 ekor",
        rateLabel: "Berdasarkan jumlah ternak",
        calculation: "Jumlah ternak belum mencapai nisab 30 ekor.",
        note: "Ketentuan ini untuk sapi/kerbau yang memenuhi syarat kepemilikan, haul, dan penggembalaan.",
      };
    }

    if (!due) {
      return {
        status: "perlu-konsultasi",
        typeLabel,
        objectLabel: `${count} ekor ${animal}`,
        nisabLabel: "30 ekor",
        rateLabel: "Perhitungan lanjutan perlu pemeriksaan amil",
        calculation: "Jumlah ternak berada di luar tabel ringkas yang digunakan kalkulator.",
        note: "Untuk kepemilikan 130 ekor atau lebih, mintalah perhitungan rinci kepada amil karena kombinasi tabi' dan musinnah perlu ditentukan secara tepat.",
      };
    }

    return {
      status: "wajib-zakat-hewan",
      typeLabel,
      objectLabel: `${count} ekor ${animal}`,
      nisabLabel: "30 ekor",
      rateLabel: "Berdasarkan tabel zakat ternak",
      zakatText: due,
      calculation: `Kewajiban zakat: ${due}.`,
      note: "Perhatikan umur hewan: tabi' berumur satu tahun masuk tahun kedua; musinnah berumur dua tahun masuk tahun ketiga. Untuk jumlah di atas 129 ekor, konsultasikan perhitungan kepada amil.",
    };
  }

  return {
    status: "perlu-konsultasi",
    typeLabel,
    objectLabel: `${count} ekor ternak`,
    nisabLabel: "Bergantung pada jenis hewan",
    rateLabel: "Belum tersedia dalam kalkulator ini",
    calculation: "Jenis ternak belum dikenali.",
    note: "Untuk unta atau jenis ternak lain, mintalah perhitungan khusus kepada amil zakat.",
  };
}

export function calculateZakat(
  type: ZakatTypeId,
  input: ZakatInput,
  config: ZakatConfig = zakatConfig,
): ZakatCalculationResult {
  const n = amount;
  const tradeNote = "Pendekatan ini menghitung aset yang terkait usaha pada akhir haul. Pastikan nilai persediaan memakai harga penilaian yang sesuai dan utang yang dikurangkan adalah kewajiban jangka pendek yang benar-benar jatuh tempo.";

  switch (type) {
    case "mal":
      return moneyResult(
        "Zakat Mal",
        "Uang tunai, tabungan, deposito, investasi, dan harta mal lain yang memenuhi syarat",
        n(input.totalHarta) - n(input.utang),
        config,
        "Nisab setara 85 gram emas, kadar 2,5%, dan umumnya mensyaratkan kepemilikan satu tahun hijriah (haul). Pastikan tidak menghitung aset yang sama dua kali.",
      );

    case "emas": {
      const metal = String(input.jenisLogam ?? "emas");
      const grams = n(input.beratGram);
      const isSilver = metal === "perak";
      const price = isSilver
        ? n(input.hargaPerak) || config.silverPricePerGramIdr || 15000
        : config.goldPricePerGramIdr;
      const nisabGrams = isSilver
        ? config.nisabSilverGrams || 595
        : config.nisabGoldGrams;
      const nisabIdr = nisabGrams * price;
      const value = grams * price;
      const rateLabel = `${(config.zakatRate * 100).toLocaleString("id-ID")}%`;
      if (grams < nisabGrams) {
        return belowNisab(
          "Zakat Emas, Perak dan Perhiasan",
          `${grams} gram ${metal}`,
          value,
          nisabIdr,
          rateLabel,
          "Nisab emas 85 gram dan perak 595 gram. Kadar 2,5% setelah memenuhi haul satu tahun. Perhiasan yang dipakai sehari-hari dapat memiliki ketentuan berbeda menurut pendapat fikih dan kebijakan amil.",
        );
      }
      return {
        status: "wajib-zakat",
        typeLabel: "Zakat Emas, Perak dan Perhiasan",
        objectLabel: `${grams} gram ${metal}`,
        hartaBersihIdr: value,
        nisabIdr,
        nisabLabel: `${nisabGrams} gram ${metal} (${formatRupiah(nisabIdr)})`,
        rateLabel,
        zakatIdr: Math.round(value * config.zakatRate),
        calculation: `${formatRupiah(value)} × ${rateLabel}`,
        note: "Perhitungan ini mengasumsikan logam dimiliki penuh, mencapai haul satu tahun, dan merupakan simpanan/investasi. Ketentuan perhiasan yang digunakan sehari-hari bisa berbeda; konfirmasikan kepada amil.",
      };
    }

    case "perdagangan": {
      const net =
        n(input.nilaiPersediaan) +
        n(input.kasUsaha) +
        n(input.piutangUsaha) -
        n(input.utangUsaha);
      return moneyResult(
        "Zakat Perdagangan",
        "Persediaan barang dagang + kas usaha + piutang tertagih − utang usaha jangka pendek",
        net,
        config,
        `Nisab setara 85 gram emas, kadar 2,5%, dan haul satu tahun. ${tradeNote}`,
      );
    }

    case "saham": {
      const net = n(input.nilaiPortofolio) + n(input.dividenTunai) - n(input.utangJatuhTempo);
      return moneyResult(
        "Zakat Saham",
        "Nilai pasar portofolio saham + dividen tunai yang masih dimiliki − kewajiban jangka pendek",
        net,
        config,
        "Estimasi ini untuk saham/investasi yang dimiliki sebagai aset investasi dan telah memenuhi nisab serta haul. Jenis saham, tujuan kepemilikan, dan zakat yang telah dibayar oleh perusahaan dapat memengaruhi perhitungan; hindari penghitungan ganda.",
      );
    }

    case "peternakan":
      return calculateLivestock(input);

    case "pertanian": {
      const harvestKg = n(input.beratPanenKg);
      const grain = String(input.bentukHasil ?? "gabah");
      const irrigation = String(input.pengairan ?? "alami");
      const nisabKg = grain === "beras"
        ? config.agricultureNisabBerasKg || 520
        : config.agricultureNisabGabahKg || 653;
      const rate = irrigation === "berbiaya" ? 0.05 : 0.1;
      const rateLabel = `${rate * 100}%`;
      const zakatKg = harvestKg >= nisabKg ? harvestKg * rate : 0;
      const pricePerKg = n(input.hargaPerKg);
      const value = harvestKg * pricePerKg;
      if (harvestKg < nisabKg) {
        return {
          status: "belum-mencapai-nisab",
          typeLabel: "Zakat Pertanian",
          objectLabel: `${harvestKg.toLocaleString("id-ID")} kg ${grain}`,
          hartaBersihIdr: pricePerKg > 0 ? value : undefined,
          nisabLabel: `${nisabKg} kg ${grain}`,
          rateLabel,
          calculation: "Hasil panen belum mencapai nisab.",
          note: "Nisab acuan: 653 kg gabah atau sekitar 520 kg beras. Zakat pertanian dikeluarkan saat panen dan tidak menunggu haul. Kadar 10% untuk pengairan alami dan 5% untuk pengairan berbiaya.",
        };
      }
      return {
        status: "wajib-zakat",
        typeLabel: "Zakat Pertanian",
        objectLabel: `${harvestKg.toLocaleString("id-ID")} kg ${grain}`,
        hartaBersihIdr: pricePerKg > 0 ? value : undefined,
        nisabLabel: `${nisabKg} kg ${grain}`,
        rateLabel,
        zakatQuantity: zakatKg,
        zakatUnit: "kg hasil panen",
        zakatIdr: pricePerKg > 0 ? Math.round(zakatKg * pricePerKg) : undefined,
        calculation: `${harvestKg.toLocaleString("id-ID")} kg × ${rateLabel} = ${zakatKg.toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg`,
        note: "Dibayarkan setiap panen ketika mencapai nisab; tidak menunggu haul. Angka 653 kg gabah / sekitar 520 kg beras dan kadar 5–10% mengikuti rujukan umum Indonesia. Pastikan bentuk hasil panen dan ketentuan setempat sesuai.",
      };
    }

    case "perusahaan": {
      const net =
        n(input.kasPerusahaan) +
        n(input.persediaanPerusahaan) +
        n(input.piutangPerusahaan) -
        n(input.kewajibanLancar);
      return moneyResult(
        "Zakat Perusahaan",
        "Kas + persediaan + piutang lancar − kewajiban jangka pendek",
        net,
        config,
        "Pendekatan neraca aktiva lancar bersih. Nisab setara 85 gram emas, kadar 2,5%, dan penilaian dilakukan pada akhir haul/tahun buku. Praktik akuntansi dan kepemilikan perusahaan dapat mengubah komponen yang masuk.",
      );
    }

    case "properti": {
      const net =
        n(input.pendapatanSewaTahunan) -
        n(input.biayaProperti) -
        n(input.utangJatuhTempo);
      return moneyResult(
        "Zakat Properti",
        "Pendapatan sewa yang diterima selama setahun − biaya langsung − kewajiban jatuh tempo",
        net,
        config,
        "Yang dihitung pada formulir ini adalah hasil bersih properti sewaan, bukan harga rumah/tanah yang dipakai sendiri. Properti yang memang dibeli untuk dijual kembali perlu dinilai dengan pendekatan zakat perdagangan. Ketentuan haul dan penggabungan hasil sewa dengan harta lain perlu dikonfirmasi.",
      );
    }

    case "pertambangan": {
      const miningMode = String(input.jenisHasilTambang ?? "usaha");
      if (miningMode === "rikaz") {
        const gross = n(input.nilaiTemuan);
        return {
          status: gross > 0 ? "wajib-zakat" : "belum-mencapai-nisab",
          typeLabel: "Zakat Pertambangan",
          objectLabel: "Rikaz / harta temuan",
          hartaBersihIdr: gross,
          nisabLabel: "Tidak memakai nisab dalam ketentuan umum rikaz",
          rateLabel: "20%",
          zakatIdr: gross > 0 ? Math.round(gross * 0.2) : undefined,
          calculation: `${formatRupiah(gross)} × 20%`,
          note: "Pilihan rikaz hanya untuk harta terpendam/temuan yang memenuhi definisi rikaz, bukan otomatis semua hasil tambang modern. Pastikan status temuan dan kewajiban hukumnya kepada amil/ahli fikih.",
        };
      }
      return moneyResult(
        "Zakat Pertambangan",
        "Nilai hasil penjualan tambang − biaya produksi langsung − kewajiban jangka pendek",
        n(input.nilaiPenjualanTambang) - n(input.biayaTambang) - n(input.utangJangkaPendek),
        config,
        "Ini estimasi konservatif dengan pendekatan harta usaha bersih, nisab setara 85 gram emas dan kadar 2,5%. Jenis komoditas, status hasil tambang, waktu pengeluaran, dan pandangan fikih dapat berbeda; kalkulator ini bukan penetapan fatwa untuk semua tambang.",
      );
    }

    case "profesi": {
      const monthly = n(input.gajiBulanan) + n(input.penghasilanLainBulanan);
      const monthlyNisab = calculateNisabIdr(config) / 12;
      const rateLabel = `${(config.zakatRate * 100).toLocaleString("id-ID")}%`;
      if (monthly < monthlyNisab) {
        return {
          status: "belum-mencapai-nisab",
          typeLabel: "Zakat Profesi",
          objectLabel: "Penghasilan rutin per bulan",
          hartaBersihIdr: monthly,
          nisabIdr: monthlyNisab,
          nisabLabel: `${formatRupiah(monthlyNisab)} per bulan (1/12 nisab tahunan)`,
          rateLabel,
          calculation: "Penghasilan bulanan belum mencapai nisab bulanan acuan.",
          note: "Pendekatan bulanan menggunakan 1/12 dari nisab tahunan setara 85 gram emas. Jika penghasilan bulanan belum mencapai nisab, penghasilan dapat dikumpulkan dan dinilai kembali dalam periode tahunan. Ketentuan pengurang kebutuhan pokok dapat berbeda menurut pedoman yang digunakan.",
        };
      }
      return {
        status: "wajib-zakat",
        typeLabel: "Zakat Profesi",
        objectLabel: "Gaji + penghasilan rutin lain per bulan",
        hartaBersihIdr: monthly,
        nisabIdr: monthlyNisab,
        nisabLabel: `${formatRupiah(monthlyNisab)} per bulan (1/12 nisab tahunan)`,
        rateLabel,
        zakatIdr: Math.round(monthly * config.zakatRate),
        calculation: `${formatRupiah(monthly)} × ${rateLabel}`,
        note: "Perhitungan ini memakai pendekatan zakat penghasilan bulanan dengan nisab tahunan setara 85 gram emas dan kadar 2,5%. Pastikan acuan harga/jenis emas serta metode bruto atau netto sesuai keputusan lembaga zakat yang digunakan.",
      };
    }

    case "pendapatan-jasa": {
      const net = n(input.pendapatanJasaTahunan) - n(input.biayaJasa);
      return moneyResult(
        "Zakat Pendapatan dan Jasa",
        "Honorarium, fee proyek, freelance, atau pendapatan jasa selama setahun − biaya langsung untuk memperoleh pendapatan",
        net,
        config,
        "Formulir ini menghitung akumulasi pendapatan jasa bersih selama setahun terhadap nisab 85 gram emas, dengan kadar 2,5%. Untuk penerimaan tidak rutin, jumlahkan seluruh penerimaan dalam periode yang dipilih; waktu pembayaran dan pengurang yang sah perlu dikonfirmasi kepada amil.",
      );
    }

    case "tambak": {
      const net =
        n(input.nilaiHasilTambak) +
        n(input.kasTambak) +
        n(input.piutangTambak) -
        n(input.biayaOperasionalTambak) -
        n(input.utangTambak);
      return moneyResult(
        "Zakat Tambak",
        "Nilai hasil/persediaan + kas + piutang usaha − biaya/utang usaha jangka pendek",
        net,
        config,
        "Estimasi ini memakai pendekatan usaha/perdagangan untuk tambak ikan atau udang, dengan nisab 85 gram emas dan kadar 2,5% pada akhir periode haul. Jenis budidaya, siklus panen, dan komponen biaya dapat memerlukan penyesuaian oleh amil.",
      );
    }

    case "fitrah": {
      const people = Math.floor(n(input.jumlahJiwa));
      const kgPerPerson = config.fitrahKgPerPerson || 2.5;
      const totalKg = people * kgPerPerson;
      const pricePerKg = n(input.hargaBerasPerKg);
      if (people <= 0) {
        return {
          status: "belum-mencapai-nisab",
          typeLabel: "Zakat Fitrah",
          objectLabel: "Jumlah jiwa belum diisi",
          nisabLabel: `${kgPerPerson} kg per jiwa`,
          rateLabel: "Per jiwa",
          calculation: "Masukkan jumlah jiwa yang akan ditunaikan zakat fitrahnya.",
          note: "Zakat fitrah dihitung per jiwa dan ditunaikan pada bulan Ramadan sebelum salat Idulfitri.",
        };
      }
      return {
        status: "wajib-zakat",
        typeLabel: "Zakat Fitrah",
        objectLabel: `${people} jiwa`,
        nisabLabel: `${kgPerPerson} kg makanan pokok per jiwa`,
        rateLabel: `${kgPerPerson} kg per jiwa`,
        zakatQuantity: totalKg,
        zakatUnit: "kg beras/makanan pokok",
        zakatIdr: pricePerKg > 0 ? Math.round(totalKg * pricePerKg) : undefined,
        calculation: `${people} jiwa × ${kgPerPerson} kg = ${totalKg.toLocaleString("id-ID")} kg`,
        note: "Takaran umum yang digunakan di sini adalah 2,5 kg makanan pokok per jiwa. Jika membayar dengan uang, gunakan harga beras/makanan pokok yang ditetapkan amil atau otoritas setempat untuk tahun dan wilayah pembayaran; jangan memakai nominal tahun sebelumnya tanpa verifikasi.",
      };
    }
  }

  return {
    status: "perlu-konsultasi",
    typeLabel: "Jenis zakat",
    objectLabel: "Jenis perhitungan tidak dikenali",
    nisabLabel: "Perlu pemeriksaan",
    rateLabel: "Tidak dihitung",
    calculation: "Jenis zakat belum didukung oleh fungsi perhitungan.",
    note: "Silakan hubungi amil zakat untuk mendapatkan panduan perhitungan.",
  };
}

const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number) {
  return `Rp ${rupiahFormatter.format(Number.isFinite(value) ? value : 0)}`;
}

export function formatRupiahDigits(raw: string) {
  return raw === "" ? "" : rupiahFormatter.format(Number(raw));
}

export function parseRupiahDigits(raw: string) {
  if (raw === "") return 0;
  const value = Number(raw);
  return Number.isFinite(value) ? value : 0;
}
