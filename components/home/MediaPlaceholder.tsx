import type { ReactNode } from "react";

type MediaPlaceholderProps = {
  label: string;
  icon: ReactNode;
  className?: string;
};

export function MediaPlaceholder({ label, icon, className }: MediaPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex items-center justify-center bg-brand-soft p-4 text-brand ${className ?? ""}`}
    >
      {icon}
    </div>
  );
}
