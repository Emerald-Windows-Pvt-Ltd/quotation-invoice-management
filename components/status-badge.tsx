const styles: Record<string, string> = {
  Draft: "border-slate-200 bg-slate-100 text-slate-600",
  Sent: "border-sky-200 bg-sky-50 text-sky-700",
  Approved: "border-brand-200 bg-brand-50 text-brand-700",
  Rejected: "border-rose-200 bg-rose-50 text-rose-700",
  Unpaid: "border-amber-200 bg-amber-50 text-amber-700",
  "Partially Paid": "border-sky-200 bg-sky-50 text-sky-700",
  Paid: "border-brand-200 bg-brand-50 text-brand-700",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] ?? "border-slate-200 bg-slate-100 text-slate-600"
      } ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
