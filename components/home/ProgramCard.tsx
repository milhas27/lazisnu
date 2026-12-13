import { MediaPlaceholder } from "./MediaPlaceholder";

type ProgramCardProps = {
  imageLabel: string;
  title: string;
  description: string;
  progress: number | null;
};

export function ProgramCard({
  imageLabel,
  title,
  description,
  progress,
}: ProgramCardProps) {
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <MediaPlaceholder label={imageLabel} className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-heading text-lg font-bold leading-snug text-ink">{title}</h3>
        <p className="text-sm leading-6 text-muted">{description}</p>

        <div className="mt-auto flex flex-col gap-2 pt-4">
          {progress === null ? (
            <>
              <div
                aria-hidden="true"
                className="h-2 w-full rounded-full border border-dashed border-line bg-surface"
              />
              <p className="text-xs text-muted">Progres belum tersedia</p>
            </>
          ) : (
            <>
              <div
                role="progressbar"
                aria-label={`Progres ${title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 w-full overflow-hidden rounded-full bg-brand-soft"
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs font-semibold text-brand">{progress}%</p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
