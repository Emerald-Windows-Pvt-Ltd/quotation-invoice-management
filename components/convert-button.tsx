"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconArrowRight } from "./icons";

type Props = {
  quotationId: number;
  className?: string;
  label?: string;
};

export function ConvertToInvoiceButton({
  quotationId,
  className = "btn-secondary btn-sm",
  label = "Convert to invoice",
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleConvert() {
    setBusy(true);
    try {
      const response = await fetch(`/api/quotations/${quotationId}/convert`, {
        method: "POST",
      });
      const data = (await response.json().catch(() => null)) as
        | { id?: number; error?: string }
        | null;

      if (!response.ok || !data?.id) {
        throw new Error(data?.error ?? "Could not convert this quotation.");
      }

      router.push(`/invoices/${data.id}`);
      router.refresh();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Could not convert this quotation.",
      );
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleConvert}
      disabled={busy}
      className={className}
      title="Copy this quotation's details into a new invoice"
    >
      <IconArrowRight className="h-3.5 w-3.5" />
      {busy ? "Converting..." : label}
    </button>
  );
}
