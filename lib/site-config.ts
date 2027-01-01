
export type NavLink = {
  label: string;
  href: string;
};

export type NavItem =
  | { label: string; href: string; children?: undefined }
  | { label: string; children: NavLink[]; href?: undefined };

export type SocialKey = "facebook" | "instagram" | "youtube" | "tiktok";

export const siteConfig = {
  name: "NU Care-LAZISNU Kabupaten Pati",
  brandName: "NU Care-LAZISNU",
  headerSubtitle: "PCNU Kab. Pati",
  footerSubtitle: "PCNU Kabupaten Pati",
  description:
  "NU Care-LAZISNU Kabupaten Pati mengelola zakat, infak, dan sedekah (ZIS), serta menghadirkan program sosial, kemanusiaan, dan pemberdayaan masyarakat dengan pengelolaan yang transparan.",
  copyright: "© 2027 NU Care-LAZISNU Kabupaten Pati. All rights reserved.",
};

export const navigation: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Profil", href: "/tentang" },
  { label: "Program", href: "/program" },
  {
    label: "Layanan ZISWAF",
    children: [
      { label: "Ringkasan Layanan", href: "/layanan-ziswaf" },
      { label: "Kalkulator Zakat", href: "/zakat" },
    ],
  },
  { label: "Berita", href: "/berita" },
  { label: "Laporan", href: "/laporan" },
];

// Nilai null berarti belum diverifikasi; UI menampilkan status "belum tersedia", bukan data pengganti.
export const organizationContact = {
  address: "Gedung PCNU Kab. Pati, Jl. Dr. Susanto No. 4, Pati, Jawa Tengah",
  email: null as string | null,
  phone: "0851 3884 1220",
  phoneHref: "tel:+6285138841220",
};

// Nomor rekening dan nama pemilik null sampai data resmi tersedia; QRIS belum memiliki data.
export type PaymentChannel =
  | {
      kind: "bank";
      label: string;
      accountNumber: string | null;
      accountName: string | null;
    }
  | { kind: "qris"; label: string };

export const paymentChannels: PaymentChannel[] = [
  { kind: "bank", label: "Bank Syariah Indonesia (BSI)", accountNumber: null, accountName: null },
  { kind: "bank", label: "Bank Jateng Syariah", accountNumber: null, accountName: null },
  { kind: "bank", label: "Bank Mandiri", accountNumber: null, accountName: null },
  { kind: "qris", label: "QRIS" },
];

export const socialLinks: Record<SocialKey, string | null> = {
  facebook: null,
  instagram: "https://www.instagram.com/lazisnupati.official/",
  youtube: null,
  tiktok: null,
};
