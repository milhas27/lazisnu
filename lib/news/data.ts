export type NewsArticle = {
  slug: string;
  title: string;
  category: string;
  dateLabel: string;
  excerpt: string;
  paragraphs: string[];
};

// Konten demo, bukan berita resmi. Diganti dengan data Blogger setelah integrasi tersedia.
export const newsArticles: NewsArticle[] = [
  {
    slug: "contoh-artikel-kegiatan",
    title: "Contoh Artikel Kegiatan Penyaluran",
    category: "Kegiatan",
    dateLabel: "Tanggal contoh",
    excerpt: "Contoh tampilan artikel kegiatan. Isi berita resmi akan tampil setelah sumber Blogger terhubung.",
    paragraphs: [
      "Ini adalah konten demo untuk memperlihatkan tata letak artikel kegiatan. Teks ini bukan berita resmi LAZISNU Kabupaten Pati.",
      "Setelah integrasi Blogger tersedia, judul, tanggal, kategori, dan isi artikel akan diambil dari sumber resmi.",
    ],
  },
  {
    slug: "contoh-artikel-dokumentasi",
    title: "Contoh Artikel Dokumentasi Program",
    category: "Dokumentasi",
    dateLabel: "Tanggal contoh",
    excerpt: "Contoh artikel dokumentasi dengan galeri foto. Gambar resmi belum tersedia.",
    paragraphs: [
      "Ini adalah konten demo untuk memperlihatkan format dokumentasi program. Foto dan keterangan di sini hanya placeholder.",
      "Dokumentasi resmi akan ditampilkan setelah foto kegiatan dan izin publikasi tersedia.",
    ],
  },
  {
    slug: "contoh-artikel-pengumuman",
    title: "Contoh Pengumuman Layanan",
    category: "Pengumuman",
    dateLabel: "Tanggal contoh",
    excerpt: "Contoh format pengumuman layanan untuk masyarakat.",
    paragraphs: [
      "Ini adalah konten demo untuk memperlihatkan format pengumuman. Informasi di sini tidak merujuk pada layanan yang sedang berjalan.",
      "Pengumuman resmi akan dipublikasikan setelah dikonfirmasi oleh pengurus LAZISNU Kabupaten Pati.",
    ],
  },
];

export function findNewsArticle(slug: string) {
  return newsArticles.find((article) => article.slug === slug);
}
