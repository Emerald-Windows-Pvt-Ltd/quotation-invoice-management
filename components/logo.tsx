import { IconWindow } from "./icons";

export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm ${className}`}
    >
      <IconWindow className="h-1/2 w-1/2" />
    </span>
  );
}
