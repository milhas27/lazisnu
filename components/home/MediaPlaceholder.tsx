type MediaPlaceholderProps = {
  label: string;
  className?: string;
};

export function MediaPlaceholder({ label, className }: MediaPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-center justify-center bg-brand-soft p-4 text-center text-sm font-semibold text-brand ${className ?? ""}`}
    >
      {label}
    </div>
  );
}
