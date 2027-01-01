
type ProgramCardProps = {
  title: string;
  icon: (props: { className?: string }) => React.ReactNode;
  progress: number | null;
  publishedCount?: number | null;
  target?: number;
  year?: number;
  animationDelay?: number;
};

export function ProgramCard({
  title,
  icon: Icon,
  progress,
  publishedCount = null,
  target = 20,
  year = new Date().getFullYear(),
  animationDelay = 0,
}: ProgramCardProps) {
  const safeProgress = Math.min(
    100,
    Math.max(0, progress ?? 0),
  );

  const isTargetReached =
    publishedCount !== null && publishedCount >= target;

  const statusText =
    publishedCount !== null && publishedCount > target
      ? "Target terlampaui"
      : "Target tercapai";

  return (
    <article
      style={{
        animationDelay: `${animationDelay}ms`,
      }}
      className="
        program-card-enter
        group relative flex h-full min-w-0 flex-col
        overflow-hidden rounded-3xl
        border border-line bg-white
        p-6 shadow-sm
        transition-all duration-500 ease-out
        hover:-translate-y-1
        hover:border-brand/40
        hover:shadow-xl
        focus-within:border-brand/50
        focus-within:shadow-lg
        md:p-7
      "
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-12 -top-12 size-36
          rounded-full bg-brand-soft/60
          opacity-70
          transition-transform duration-500 ease-out
          group-hover:scale-125
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-5 -top-5 size-20
          rounded-full border border-brand/5
          transition-transform duration-700
          group-hover:scale-125
        "
      />

      {/* Card header */}
      <div className="relative flex items-start justify-between gap-3">
        <span
          className="
            flex size-14 shrink-0 items-center justify-center
            rounded-2xl border border-brand/10
            bg-brand-soft text-brand shadow-sm
            transition-all duration-300
            group-hover:scale-105
            group-hover:rotate-3
            group-hover:bg-brand
            group-hover:text-white
          "
        >
          <Icon className="size-6" />
        </span>

        <span
          className="
            rounded-full bg-surface
            px-3 py-1.5
            text-[10px] font-bold uppercase
            tracking-[0.12em] text-muted
          "
        >
          Tahun {year}
        </span>
      </div>

      {/* Program title */}
      <div className="relative mt-6">
        <h3
          className="
            font-heading text-xl font-bold
            leading-snug tracking-tight
            text-brand-dark
            transition-colors duration-300
            group-hover:text-brand
          "
        >
          {title}
        </h3>
      </div>

      {/* Progress content */}
      <div className="relative mt-auto pt-7">
        <div
          className="
            rounded-2xl border border-brand/10
            bg-gradient-to-br from-brand-soft/80
            to-surface p-4
            transition-all duration-300
            group-hover:border-brand/20
          "
        >
          {/* Progress percentage */}
          <div className="flex items-end justify-between gap-3">
            <span className="font-heading text-sm font-semibold text-brand-dark">
              Progress
            </span>

            <div className="flex items-baseline">
              <span className="font-heading text-[34px] font-extrabold leading-none tracking-tight text-brand tabular-nums">
                {safeProgress}
              </span>

              <span className="ml-0.5 font-heading text-base font-bold text-brand">
                %
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div
            role="progressbar"
            aria-label={`Progres ${title} tahun ${year}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={safeProgress}
            className="
              relative mt-5 h-2.5 w-full
              overflow-hidden rounded-full
              bg-brand/10
            "
          >
            <div
              className="
                program-progress-fill
                relative h-full rounded-full
                bg-gradient-to-r from-brand to-accent
                shadow-[0_0_10px_rgba(0,90,46,0.18)]
              "
              style={{
                width: `${safeProgress}%`,
              }}
            />
          </div>

          {/* Target status */}
          <div className="mt-4 min-h-[20px]">
            {isTargetReached && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand">
                <span className="flex size-4 items-center justify-center rounded-full bg-brand/10">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="size-2.5"
                  >
                    <path
                      d="m5 12 4 4L19 6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                {statusText}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom accent */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          bottom-0 left-6 right-6
          h-px bg-gradient-to-r
          from-transparent via-brand/20 to-transparent
          transition-all duration-500
          group-hover:via-brand/60
        "
      />
    </article>
  );
}
