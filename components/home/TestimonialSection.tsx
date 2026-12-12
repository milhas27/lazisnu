import { testimonials } from "@/lib/testimonials/data";
import { SectionHeading } from "./SectionHeading";

const PLACEHOLDER_TEXT = "Testimoni akan segera tersedia";

export function TestimonialSection() {
  return (
    <section aria-labelledby="testimoni-title" className="bg-brand-dark text-white">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 md:px-8 md:py-20">
        <div className="[&_h2]:text-white [&_p]:text-brand-soft">
          <SectionHeading id="testimoni-title" eyebrow="Testimoni" title="Testimoni Tokoh" />
        </div>

        {testimonials.length === 0 ? (
          <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-white/20 bg-white/5 p-6 text-center md:p-10">
            <div
              role="img"
              aria-label="Placeholder foto tokoh"
              className="mx-auto flex size-28 items-center justify-center rounded-full border border-dashed border-white/40 text-xs font-semibold uppercase tracking-[0.6px] text-brand-soft"
            >
              Foto tokoh
            </div>
            <p className="mt-6 font-heading text-xl font-bold">Nama tokoh</p>
            <p className="mt-1 text-sm text-brand-soft">Jabatan</p>
            <p className="mt-6 font-heading text-lg italic leading-8 text-white/90">
              &ldquo;{PLACEHOLDER_TEXT}&rdquo;
            </p>
          </div>
        ) : (
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-5 rounded-2xl border border-white/20 bg-white/5 p-6"
              >
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photoUrl}
                    alt={`Foto ${item.name}`}
                    className="size-14 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-heading font-bold">{item.name}</p>
                    <p className="text-sm text-brand-soft">{item.role}</p>
                  </div>
                </div>
                <p className="font-heading leading-7 text-white/90">&ldquo;{item.quote}&rdquo;</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
