import Link from "next/link";
import { ArrowRightIcon, NewspaperIcon } from "@/components/ui/icons";
import { MediaPlaceholder } from "./MediaPlaceholder";

type NewsCardProps = {
  href: string;
  imageLabel: string;
  category: string;
  title: string;
  summary: string;
  date: string;
};

export function NewsCard({
  href,
  imageLabel,
  category,
  title,
  summary,
  date,
}: NewsCardProps) {
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-t-4 border-line border-t-brand bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <MediaPlaceholder
        label={imageLabel}
        icon={<NewspaperIcon className="size-16" />}
        className="aspect-[16/9] w-full"
      />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.6px] text-brand">
          {category}
        </p>
        <h3 className="font-heading text-lg font-bold leading-snug text-ink">{title}</h3>
        <p className="text-sm leading-6 text-muted">{summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-xs text-muted">{date}</p>
          <Link
            href={href}
            className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-brand"
          >
            Baca selengkapnya
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
