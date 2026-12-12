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
    "Pengelolaan amanah Zakat, Infak, dan Sedekah secara profesional, transparan, dan berlandaskan prinsip syariah untuk mengangkat harkat martabat mustahik di Kabupaten Pati.",
  copyright: "© 2026 NU Care-LAZISNU Kabupaten Pati. All rights reserved.",
};

export const navigation: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Profil", children: [{ label: "Tentang Kami", href: "/tentang" }] },
  { label: "Program", href: "/program" },
  {
    label: "Layanan ZISWAF",
    children: [
      { label: "Ringkasan Layanan", href: "/layanan-ziswaf" },
      { label: "Kalkulator Zakat", href: "/zakat" },
    ],
  },
  { label: "Berita", href: "/berita" },
  { label: "Laporan", href: "/transparansi" },
];

// Nilai null berarti belum diverifikasi; UI menampilkan status "belum tersedia", bukan data pengganti.
export const organizationContact = {
  address: "Gedung PCNU Kab. Pati, Jl. Dr. Susanto No. 4, Pati, Jawa Tengah",
  email: null as string | null,
  phone: null as string | null,
};

export const socialLinks: Record<SocialKey, string | null> = {
  facebook: null,
  instagram: null,
  youtube: null,
  tiktok: null,
};
