"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { INVOICE_STATUSES, PAYMENT_MODES } from "@/lib/constants";
import { round2 } from "@/lib/calc";
import { formatMoney } from "@/lib/format";
import { IconCheckCircle } from "./icons";

type Props = {
  invoiceId: number;
  status: string;
  paymentMode: string | null;
  amountPaid: number;
  grandTotal: number;
};

export function PaymentForm({
  invoiceId,
  status,
  paymentMode,
  amountPaid,
  grandTotal,
}: Props) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState(status);
  const [nextMode, setNextMode] = useState(paymentMode ?? "Bank Transfer");
  const [amount, setAmount] = useState(String(round2(amountPaid)));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setNextStatus(status);
    setNextMode(paymentMode ?? "Bank Transfer");
    setAmount(String(round2(amountPaid)));
  }, [status, paymentMode, amountPaid]);

  const enteredAmount = Math.min(
    Math.max(Number(amount) || 0, 0),
    grandTotal,
  );
  const effectivePaid =
    nextStatus === "Paid"
      ? grandTotal
      : nextStatus === "Unpaid"
        ? 0
        : enteredAmount;
  const balance = round2(grandTotal - effectivePaid);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (
      nextStatus === "Partially Paid" &&
      (enteredAmount <= 0 || enteredAmount >= grandTotal)
    ) {
      setError(
        "For a partially paid invoice, enter an amount greater than zero and less than the invoice total.",
      );
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          paymentMode: nextStatus === "Unpaid" ? null : nextMode,
          amountPaid: effectivePaid,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not update the payment.");
      }

      setMessage("Payment details saved.");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not update the payment.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="payment-status" className="label">
            Payment status
          </label>
          <select
            id="payment-status"
            value={nextStatus}
            onChange={(event) => setNextStatus(event.target.value)}
            className="select"
          >
            {INVOICE_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="payment-mode" className="label">
            Payment mode
          </label>
          <select
            id="payment-mode"
            value={nextMode}
            onChange={(event) => setNextMode(event.target.value)}
            className="select"
            disabled={nextStatus === "Unpaid"}
          >
            {PAYMENT_MODES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="amount-paid" className="label">
            Amount received
          </label>
          {nextStatus === "Partially Paid" ? (
            <input
              id="amount-paid"
              type="number"
              min={1}
              max={Math.max(grandTotal - 1, 1)}
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="input"
            />
          ) : (
            <div className="input flex items-center justify-between bg-slate-50 text-slate-600">
              <span>{formatMoney(effectivePaid)}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Auto
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <span>
          Invoice total:{" "}
          <strong className="font-semibold text-slate-800">
            {formatMoney(grandTotal)}
          </strong>
        </span>
        <span>
          Amount received:{" "}
          <strong className="font-semibold text-slate-800">
            {formatMoney(effectivePaid)}
          </strong>
        </span>
        <span>
          Balance due:{" "}
          <strong className="font-semibold text-brand-700">
            {formatMoney(balance)}
          </strong>
        </span>
      </div>

      {error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-700">
          <IconCheckCircle className="h-4 w-4" />
          {message}
        </p>
      ) : null}

      <button type="submit" disabled={busy} className="btn-primary">
        <IconCheckCircle className="h-4 w-4" />
        {busy ? "Saving..." : "Save payment details"}
      </button>
    </form>
  );
}
