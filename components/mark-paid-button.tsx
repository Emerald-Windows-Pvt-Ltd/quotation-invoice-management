"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconCheckCircle } from "./icons";

type Props = {
  invoiceId: number;
  status: string;
  paymentMode?: string | null;
  className?: string;
  label?: string;
};

export function MarkPaidButton({
  invoiceId,
  status,
  paymentMode,
  className = "btn-secondary btn-sm",
  label = "Mark paid",
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (status === "Paid") return null;

  async function handleMarkPaid() {
    const confirmed = window.confirm(
      "Mark this invoice as fully paid? The full invoice total will be recorded as received.",
    );
    if (!confirmed) return;

    setBusy(true);
    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Paid",
          paymentMode: paymentMode ?? "Bank Transfer",
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not update this invoice.");
      }

      router.refresh();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Could not update this invoice.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleMarkPaid}
      disabled={busy}
      className={className}
      title="Record the full invoice total as paid"
    >
      <IconCheckCircle className="h-3.5 w-3.5" />
      {busy ? "Updating..." : label}
    </button>
  );
}
