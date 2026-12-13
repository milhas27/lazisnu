import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

type ZisServiceCardProps = {
  href: string;
  title: string;
  description: string;
  linkLabel: string;
  icon: React.ReactNode;
};

export function ZisServiceCard({
  href,
  title,
  description,
  linkLabel,
  icon,
}: ZisServiceCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col gap-5 rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
    >
      <span className="flex size-12 items-center justify-center rounded-xl bg-accent-soft text-accent-deep transition group-hover:bg-accent group-hover:text-white">
        {icon}
      </span>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-heading text-lg font-bold leading-snug text-ink">{title}</h3>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
      <span className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-brand">
        {linkLabel}
        <ArrowRightIcon className="size-4 transition group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
