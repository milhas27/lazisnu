export type Program = {
  imageLabel: string;
  title: string;
  progress: number | null;
};

const titles = [
  "NU Care Cerdas",
  "NU Care Berdaya",
  "NU Care Sehat",
  "NU Care Damai",
  "NU Care Hijau",
];

// Progres null berarti belum ada data resmi.
export const programs: Program[] = titles.map((title, index) => ({
  imageLabel: `Placeholder gambar program ${index + 1}`,
  title,
  progress: null,
}));
