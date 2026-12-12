type BrandLogoProps = {
  className?: string;
};

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <div
      role="img"
      aria-label="Logo NU Care-LAZISNU (placeholder)"
      className={`flex items-center justify-center rounded-full border border-dashed text-[10px] font-semibold uppercase tracking-wide ${className ?? ""}`}
    >
      Logo
    </div>
  );
}
