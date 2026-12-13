import { MediaPlaceholder } from "./MediaPlaceholder";

type ProgramCardProps = {
  imageLabel: string;
  title: string;
  icon: (props: { className?: string }) => React.ReactNode;
  progress: number | null;
};

export function ProgramCard({
  imageLabel,
  title,
  icon: Icon,
  progress,
}: ProgramCardProps) {
  return (
    <article
      tabIndex={0}
      className="group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-t-4 border-line border-t-brand bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-brand hover:shadow-xl focus-visible:-translate-y-1.5 focus-visible:border-brand focus-visible:shadow-xl focus-visible:outline-none active:scale-[0.98]"
    >
      <div className="overflow-hidden">
        <MediaPlaceholder
          label={imageLabel}
          icon={<Icon className="size-20" />}
          className="aspect-[16/9] w-full transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-heading text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">{title}</h3>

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
                  className="h-full rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs font-bold text-brand-dark">{progress}%</p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
