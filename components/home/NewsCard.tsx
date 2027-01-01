
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRightIcon,
  NewspaperIcon,
} from "@/components/ui/icons";
import { MediaPlaceholder } from "./MediaPlaceholder";

type NewsCardProps = {
  href: string;
  imageLabel: string;
  category: string;
  title: string;
  summary: string;
  date: string;
  imageUrl?: string | null;
  variant?: "default" | "featured" | "compact";
};

export function NewsCard({
  href,
  imageLabel,
  category,
  title,
  summary,
  date,
  imageUrl,
  variant = "default",
}: NewsCardProps) {
  if (variant === "featured") {
    return (
      <article className="group relative isolate flex min-h-[390px] h-full flex-col justify-end overflow-hidden rounded-3xl bg-brand-dark shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl sm:min-h-[460px]">

        {/* Featured image - clickable */}
        <Link
          href={href}
          aria-label={`Baca berita: ${title}`}
          className="absolute inset-0 z-0 block overflow-hidden"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 65vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand to-brand-dark">
              <NewspaperIcon className="size-24 text-white/30" />
            </div>
          )}
        </Link>

        {/* Image overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5" />

        {/* Content */}
        <div className="pointer-events-none relative z-10 flex flex-col items-start p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md">
              {category}
            </span>

            <span className="text-xs font-medium text-white/85">
              {date}
            </span>
          </div>

          <h3 className="mt-5 max-w-2xl font-heading text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
            {title}
          </h3>

          <p className="mt-4 max-w-xl line-clamp-3 text-sm leading-7 text-white/80 sm:text-base">
            {summary}
          </p>

          <Link
            href={href}
            className="pointer-events-auto mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-heading text-sm font-bold text-brand-dark transition-all duration-300 hover:bg-brand-soft hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Baca selengkapnya
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex h-full min-h-[190px] overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:border-brand/30 hover:shadow-lg">

        {/* Supporting image - clickable */}
        <Link
          href={href}
          aria-label={`Baca berita: ${title}`}
          className="relative block min-h-full w-[38%] shrink-0 overflow-hidden bg-surface"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              unoptimized
              sizes="(max-width: 640px) 38vw, 250px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <NewspaperIcon className="size-10 text-brand/40" />
            </div>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-[10px] font-bold uppercase tracking-wider text-brand sm:text-xs">
              {category}
            </span>

            <span className="text-[10px] text-muted sm:text-xs">
              {date}
            </span>
          </div>

          <h3 className="mt-2 line-clamp-2 font-heading text-sm font-bold leading-snug text-ink transition-colors duration-300 group-hover:text-brand sm:text-base">
            {title}
          </h3>

          <p className="mt-2 hidden line-clamp-2 text-xs leading-5 text-muted sm:block">
            {summary}
          </p>

          <Link
            href={href}
            className="mt-3 inline-flex w-fit items-center gap-1.5 font-heading text-xs font-bold text-brand transition-all duration-300 hover:gap-2.5 focus-visible:underline"
          >
            Baca selengkapnya
            <ArrowRightIcon className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl">
      <Link
        href={href}
        aria-label={`Baca berita: ${title}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-surface"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <MediaPlaceholder
              label={imageLabel}
              icon={<NewspaperIcon className="size-16" />}
              className="h-full w-full"
            />
          </div>
        )}

        <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/10" />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-brand-soft px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-wider text-brand sm:text-xs">
            {category}
          </span>

          <span className="text-xs text-muted">{date}</span>
        </div>

        <h3 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-ink transition-colors duration-300 group-hover:text-brand">
          {title}
        </h3>

        <p className="line-clamp-3 text-sm leading-6 text-muted">
          {summary}
        </p>

        <div className="mt-auto pt-3">
          <Link
            href={href}
            className="inline-flex items-center gap-2 font-heading text-sm font-bold text-brand transition-all duration-300 hover:gap-3 focus-visible:underline"
          >
            Baca selengkapnya
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
