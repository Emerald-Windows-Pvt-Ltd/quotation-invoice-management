"use client";

import { IconPrinter } from "./icons";

export function PrintButton({ label = "Print / Save as PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary">
      <IconPrinter className="h-4 w-4" />
      {label}
    </button>
  );
}
