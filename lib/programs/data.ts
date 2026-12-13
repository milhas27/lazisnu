import {
  ActivityIcon,
  BookOpenIcon,
  LeafIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/ui/icons";

export type Program = {
  imageLabel: string;
  title: string;
  icon: (props: { className?: string }) => React.ReactNode;
  progress: number | null;
};

const programDefs = [
  { title: "NU Care Cerdas", icon: BookOpenIcon },
  { title: "NU Care Berdaya", icon: UsersIcon },
  { title: "NU Care Sehat", icon: ActivityIcon },
  { title: "NU Care Damai", icon: ShieldIcon },
  { title: "NU Care Hijau", icon: LeafIcon },
];

// Progres null berarti belum ada data resmi.
export const programs: Program[] = programDefs.map(({ title, icon }, index) => ({
  imageLabel: `Placeholder gambar program ${index + 1}`,
  title,
  icon,
  progress: null,
}));
