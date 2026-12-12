type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  id: string;
};

export function SectionHeading({ eyebrow, title, id }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-heading text-xs font-bold uppercase tracking-[0.6px] text-brand">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 font-heading text-3xl font-extrabold leading-tight text-brand-dark md:text-4xl"
      >
        {title}
      </h2>
    </div>
  );
}
