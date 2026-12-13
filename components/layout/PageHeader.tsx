import { Breadcrumb, type BreadcrumbItem } from "./Breadcrumb";

type PageHeaderProps = {
  breadcrumb: BreadcrumbItem[];
  eyebrow: string;
  title: string;
  description: string;
};

export function PageHeader({ breadcrumb, eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="bg-brand-soft/50">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-12 md:px-8 md:py-16">
        <Breadcrumb items={breadcrumb} />
        <p className="mt-8 font-heading text-xs font-bold uppercase tracking-[0.6px] text-brand">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-brand-dark md:text-4xl lg:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted md:text-lg">{description}</p>
      </div>
    </section>
  );
}
