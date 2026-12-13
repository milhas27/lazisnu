import { programs } from "@/lib/programs/data";
import { ProgramCard } from "./ProgramCard";
import { SectionHeading } from "./SectionHeading";

export function ProgramSection() {
  return (
    <section aria-labelledby="programs-title" className="bg-brand">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <SectionHeading id="programs-title" eyebrow="Program" title="Program Strategis" inverted />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {programs.map((program) => (
            <ProgramCard key={program.title} {...program} />
          ))}
        </div>
      </div>
    </section>
  );
}
