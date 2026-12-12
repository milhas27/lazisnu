export type Program = {
  imageLabel: string;
  title: string;
  description: string;
  progress: number | null;
};

// Judul dan deskripsi masih placeholder; progres null berarti belum ada data resmi.
export const programs: Program[] = Array.from({ length: 5 }, (_, index) => ({
  imageLabel: `Placeholder gambar program ${index + 1}`,
  title: `Nama Program Strategis ${index + 1}`,
  description: "Deskripsi program menunggu data resmi dari LAZISNU Kabupaten Pati.",
  progress: null,
}));
