import {
  ActivityIcon,
  BookOpenIcon,
  LeafIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { programDistributionSimulation } from "@/lib/transparency/data";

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

// Progres mengikuti persentase alokasi dana tersalurkan pada laporan (simulasi).
export const programs: Program[] = programDefs.map(({ title, icon }, index) => {
  const distribution = programDistributionSimulation.find(
    (item) => item.program === title,
  );

  return {
    imageLabel: `Placeholder gambar program ${index + 1}`,
    title,
    icon,
    progress: distribution ? parseInt(distribution.share, 10) : null,
  };
});
