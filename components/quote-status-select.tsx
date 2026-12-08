"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { QUOTATION_STATUSES } from "@/lib/constants";

type Props = {
  quotationId: number;
  status: string;
  className?: string;
};

export function QuoteStatusSelect({
  quotationId,
  status,
  className = "select h-9 w-32 py-1 text-xs font-semibold",
}: Props) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setValue(status);
  }, [status]);

  async function handleChange(nextStatus: string) {
    const previous = value;
    setValue(nextStatus);
    setBusy(true);

    try {
      const response = await fetch(`/api/quotations/${quotationId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not update the quotation status.");
      }

      router.refresh();
    } catch (error) {
      setValue(previous);
      window.alert(
        error instanceof Error
          ? error.message
          : "Could not update the quotation status.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <select
      value={value}
      onChange={(event) => handleChange(event.target.value)}
      disabled={busy}
      aria-label="Quotation status"
      className={className}
      title="Update quotation status"
    >
      {QUOTATION_STATUSES.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
