import {
  ActivityIcon,
  BookOpenIcon,
  LeafIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/ui/icons";

import {
  getProgramProgress,
  PROGRAM_TARGET,
} from "@/lib/news/progress";

import { ProgramCard } from "./ProgramCard";
import { SectionHeading } from "./SectionHeading";

const programs = [
  {
    title: "NU Care Cerdas",
    imageLabel: "Program pendidikan NU Care Cerdas",
    icon: BookOpenIcon,
  },
  {
    title: "NU Care Berdaya",
    imageLabel: "Program pemberdayaan NU Care Berdaya",
    icon: UsersIcon,
  },
  {
    title: "NU Care Sehat",
    imageLabel: "Program kesehatan NU Care Sehat",
    icon: ActivityIcon,
  },
  {
    title: "NU Care Damai",
    imageLabel: "Program kemanusiaan NU Care Damai",
    icon: ShieldIcon,
  },
  {
    title: "NU Care Hijau",
    imageLabel: "Program lingkungan NU Care Hijau",
    icon: LeafIcon,
  },
];

export async function ProgramSection() {
  const result = await getProgramProgress();

  return (
    <section
      aria-labelledby="programs-title"
      className="relative overflow-hidden bg-brand"
    >
      {/* Animation styles */}
      <style>{`
        @keyframes programCardEnter {
          from {
            opacity: 0;
            transform: translateY(28px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes programProgressFill {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }

        .program-card-enter {
          animation: programCardEnter 750ms cubic-bezier(.22,1,.36,1) both;
        }

        .program-progress-fill {
          transform-origin: left center;
          animation: programProgressFill 1.2s cubic-bezier(.22,1,.36,1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .program-card-enter,
          .program-progress-fill {
            animation: none;
          }
        }
      `}</style>

      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-40 top-20 size-96 rounded-full bg-white/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-96 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <SectionHeading
          id="programs-title"
          eyebrow="Program"
          title="Program Strategis"
          inverted
        />

        {/* Description */}
        <p className="mx-auto mt-5 max-w-3xl text-center text-base font-semibold leading-8 text-white sm:text-lg">
          Pantau perkembangan lima program unggulan NU CARE–LAZISNU
          PCNU Kabupaten Pati tiap tahun.
        </p>

        {/* Program cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {programs.map((program, index) => {
            const progressItem = result.items.find(
              (item) => item.title === program.title,
            );

            const available =
              result.available && progressItem !== undefined;

            return (
              <ProgramCard
                key={program.title}
                {...program}
                progress={
                  available
                    ? progressItem.percentage
                    : null
                }
                publishedCount={
                  available
                    ? progressItem.publishedCount
                    : null
                }
                target={PROGRAM_TARGET}
                year={result.year}
                animationDelay={index * 100}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}