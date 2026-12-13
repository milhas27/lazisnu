type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  id: string;
  inverted?: boolean;
};

export function SectionHeading({ eyebrow, title, id, inverted = false }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p
        className={`font-heading text-xs font-bold uppercase tracking-[0.6px] ${inverted ? "text-white/80" : "text-brand"}`}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-3 font-heading text-3xl font-extrabold leading-tight md:text-4xl ${inverted ? "text-white" : "text-brand-dark"}`}
      >
        {title}
      </h2>
      <span
        aria-hidden="true"
        className={`mx-auto mt-5 block h-1 w-14 rounded-full ${inverted ? "bg-accent" : "bg-linear-to-r from-brand to-accent"}`}
      />
    </div>
  );
}
