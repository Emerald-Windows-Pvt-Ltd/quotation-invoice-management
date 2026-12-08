"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  FRAME_MATERIALS,
  GLASS_TYPES,
  QUOTATION_STATUSES,
  WINDOW_TYPES,
} from "@/lib/constants";
import { calculateTotals, lineArea, lineTotal } from "@/lib/calc";
import { suggestRate } from "@/lib/pricing";
import { formatMoney, formatNumber, percentageLabel } from "@/lib/format";
import {
  IconAlert,
  IconArrowLeft,
  IconPlus,
  IconTrash,
} from "./icons";

type ItemDraft = {
  key: string;
  windowType: string;
  frameMaterial: string;
  glassType: string;
  width: string;
  height: string;
  rate: string;
  quantity: string;
};

export type QuoteFormInitial = {
  quoteNo: string;
  customerName: string;
  phone: string;
  email: string;
  siteAddress: string;
  status: string;
  installationFee: number;
  discount: number;
  taxRate: number;
  notes: string;
  items: Array<{
    windowType: string;
    frameMaterial: string;
    glassType: string;
    width: number;
    height: number;
    rate: number;
    quantity: number;
  }>;
};

type Props = {
  mode: "create" | "edit";
  quoteId?: number;
  initial?: QuoteFormInitial;
  hasInvoice?: boolean;
};

function blankItem(index: number): ItemDraft {
  const windowType = "Sliding";
  const frameMaterial = "uPVC";
  const glassType = "Double Glazed";
  return {
    key: `item-${index}`,
    windowType,
    frameMaterial,
    glassType,
    width: "6",
    height: "4",
    rate: String(suggestRate(frameMaterial, glassType, windowType)),
    quantity: "1",
  };
}

function itemNumbers(item: ItemDraft) {
  return {
    width: Math.max(0, Number(item.width) || 0),
    height: Math.max(0, Number(item.height) || 0),
    rate: Math.max(0, Number(item.rate) || 0),
    quantity: Math.max(0, Math.trunc(Number(item.quantity) || 0)),
  };
}

export function QuotationForm({ mode, quoteId, initial, hasInvoice }: Props) {
  const router = useRouter();
  const initialItemCount = initial?.items.length ?? 0;
  const keyRef = useRef(Math.max(initialItemCount, 1));

  const [items, setItems] = useState<ItemDraft[]>(() => {
    if (initial && initial.items.length > 0) {
      return initial.items.map((item, index) => ({
        key: `item-${index}`,
        windowType: item.windowType,
        frameMaterial: item.frameMaterial,
        glassType: item.glassType,
        width: String(item.width),
        height: String(item.height),
        rate: String(item.rate),
        quantity: String(item.quantity),
      }));
    }
    return [blankItem(0)];
  });

  const [customerName, setCustomerName] = useState(initial?.customerName ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [siteAddress, setSiteAddress] = useState(initial?.siteAddress ?? "");
  const [status, setStatus] = useState(initial?.status ?? "Draft");
  const [installationFee, setInstallationFee] = useState(
    String(initial?.installationFee ?? 0),
  );
  const [discount, setDiscount] = useState(String(initial?.discount ?? 0));
  const [taxRate, setTaxRate] = useState(String(initial?.taxRate ?? 18));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const totals = useMemo(() => {
    const calcItems = items.map(itemNumbers);
    return calculateTotals(calcItems, installationFee, discount, taxRate);
  }, [items, installationFee, discount, taxRate]);

  function updateItem(
    key: string,
    field: keyof Omit<ItemDraft, "key">,
    value: string,
  ) {
    setItems((previous) =>
      previous.map((item) => {
        if (item.key !== key) return item;

        const next: ItemDraft = { ...item, [field]: value };
        if (
          field === "frameMaterial" ||
          field === "glassType" ||
          field === "windowType"
        ) {
          const previousSuggestion = suggestRate(
            item.frameMaterial,
            item.glassType,
            item.windowType,
          );
          const currentRate = Number(item.rate);
          if (!item.rate.trim() || currentRate === previousSuggestion) {
            next.rate = String(
              suggestRate(next.frameMaterial, next.glassType, next.windowType),
            );
          }
        }
        return next;
      }),
    );
  }

  function addItem() {
    const key = keyRef.current;
    keyRef.current += 1;
    setItems((previous) => [...previous, blankItem(key)]);
  }

  function removeItem(key: string) {
    setItems((previous) => {
      if (previous.length === 1) return previous;
      return previous.filter((item) => item.key !== key);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Enter the customer name.");
      return;
    }
    if (!phone.trim()) {
      setError("Enter the customer phone number.");
      return;
    }
    if (!siteAddress.trim()) {
      setError("Enter the site address.");
      return;
    }
    if (email.trim() && !email.includes("@")) {
      setError("Enter a valid customer email address.");
      return;
    }

    for (let index = 0; index < items.length; index += 1) {
      const numbers = itemNumbers(items[index]);
      if (!(numbers.width > 0) || !(numbers.height > 0)) {
        setError(`Line item ${index + 1}: width and height must be greater than zero.`);
        return;
      }
      if (!(numbers.rate > 0)) {
        setError(`Line item ${index + 1}: enter a rate per sq. ft.`);
        return;
      }
      if (!(numbers.quantity > 0)) {
        setError(`Line item ${index + 1}: enter a quantity of at least 1.`);
        return;
      }
    }

    setBusy(true);

    try {
      const payload = {
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        siteAddress: siteAddress.trim(),
        status,
        installationFee: Number(installationFee) || 0,
        discount: Number(discount) || 0,
        taxRate: Number(taxRate) || 0,
        notes: notes.trim(),
        items: items.map((item, index) => {
          const numbers = itemNumbers(item);
          return {
            ...numbers,
            windowType: item.windowType,
            frameMaterial: item.frameMaterial,
            glassType: item.glassType,
            sortOrder: index,
          };
        }),
      };

      const endpoint =
        mode === "edit" && quoteId
          ? `/api/quotations/${quoteId}`
          : "/api/quotations";
      const response = await fetch(endpoint, {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as
        | { id?: number; error?: string }
        | null;

      if (response.status === 401) {
        router.push(
          `/login?next=${encodeURIComponent(window.location.pathname)}`,
        );
        return;
      }
      if (!response.ok || !data?.id) {
        throw new Error(data?.error ?? "Could not save the quotation.");
      }

      router.push(`/quotations/${data.id}`);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not save the quotation.",
      );
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href={mode === "edit" && quoteId ? `/quotations/${quoteId}` : "/quotations"}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
          >
            <IconArrowLeft className="h-3.5 w-3.5" />
            Back to {mode === "edit" ? "quotation" : "quotations"}
          </Link>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {mode === "edit" ? "Edit quotation" : "New quotation"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "edit" && initial
              ? `${initial.quoteNo} · Changes are recalculated before saving.`
              : "Build a window quote with live area, rate and GST calculations."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 sm:inline-flex">
            {mode === "edit" && initial
              ? initial.quoteNo
              : "Quote ID auto-generated"}
          </span>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? "Saving..." : mode === "edit" ? "Save changes" : "Save quotation"}
          </button>
        </div>
      </div>

      {hasInvoice && mode === "edit" ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            An invoice has already been raised from this quotation. Editing here
            will not change the existing invoice values.
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      ) : null}

      <section className="card p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Customer details</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Billing contact and the installation site.
            </p>
          </div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700">
            1 · Customer
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="customer-name" className="label">
              Customer name <span className="text-rose-500">*</span>
            </label>
            <input
              id="customer-name"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              className="input"
              placeholder="e.g. Aarav Mehta"
              required
            />
          </div>
          <div>
            <label htmlFor="customer-phone" className="label">
              Phone <span className="text-rose-500">*</span>
            </label>
            <input
              id="customer-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="input"
              placeholder="+91 98201 44521"
              required
            />
          </div>
          <div>
            <label htmlFor="customer-email" className="label">
              Email
            </label>
            <input
              id="customer-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input"
              placeholder="customer@example.com"
            />
          </div>
          <div>
            <label htmlFor="quote-status" className="label">
              Quotation status
            </label>
            <select
              id="quote-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="select"
            >
              {QUOTATION_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="site-address" className="label">
              Site address <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="site-address"
              value={siteAddress}
              onChange={(event) => setSiteAddress(event.target.value)}
              className="textarea min-h-[76px]"
              placeholder="Flat / villa, street, area, city and PIN code"
              required
            />
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Window line items</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Area is width × height. Staff can override the suggested rate.
            </p>
          </div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700">
            2 · Windows
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[1060px] border-collapse">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th w-10">#</th>
                <th className="table-th min-w-[150px]">Window type</th>
                <th className="table-th min-w-[185px]">Frame material</th>
                <th className="table-th min-w-[170px]">Glass type</th>
                <th className="table-th w-24">Width (ft)</th>
                <th className="table-th w-24">Height (ft)</th>
                <th className="table-th w-24 text-right">Area</th>
                <th className="table-th w-28">Rate / sq. ft.</th>
                <th className="table-th w-20">Qty</th>
                <th className="table-th w-28 text-right">Line total</th>
                <th className="table-th w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, index) => {
                const numbers = itemNumbers(item);
                const area = lineArea(numbers);
                const total = lineTotal(numbers);
                const suggestion = suggestRate(
                  item.frameMaterial,
                  item.glassType,
                  item.windowType,
                );

                return (
                  <tr key={item.key} className="align-top">
                    <td className="px-2 py-3 text-xs text-slate-400">{index + 1}</td>
                    <td className="px-2 py-3">
                      <select
                        value={item.windowType}
                        onChange={(event) =>
                          updateItem(item.key, "windowType", event.target.value)
                        }
                        className="select"
                        aria-label={`Window type for line ${index + 1}`}
                      >
                        {WINDOW_TYPES.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-3">
                      <select
                        value={item.frameMaterial}
                        onChange={(event) =>
                          updateItem(item.key, "frameMaterial", event.target.value)
                        }
                        className="select"
                        aria-label={`Frame material for line ${index + 1}`}
                      >
                        {FRAME_MATERIALS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-3">
                      <select
                        value={item.glassType}
                        onChange={(event) =>
                          updateItem(item.key, "glassType", event.target.value)
                        }
                        className="select"
                        aria-label={`Glass type for line ${index + 1}`}
                      >
                        {GLASS_TYPES.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        min="0.5"
                        step="0.1"
                        value={item.width}
                        onChange={(event) =>
                          updateItem(item.key, "width", event.target.value)
                        }
                        className="input"
                        aria-label={`Width in feet for line ${index + 1}`}
                      />
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        min="0.5"
                        step="0.1"
                        value={item.height}
                        onChange={(event) =>
                          updateItem(item.key, "height", event.target.value)
                        }
                        className="input"
                        aria-label={`Height in feet for line ${index + 1}`}
                      />
                    </td>
                    <td className="px-2 py-3 text-right">
                      <div className="mt-2 rounded-lg bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-600">
                        {formatNumber(area)}
                        <span className="ml-1 text-[9px] font-normal text-slate-400">
                          sq. ft.
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-3">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-2 top-2 text-xs text-slate-400">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.rate}
                          onChange={(event) =>
                            updateItem(item.key, "rate", event.target.value)
                          }
                          className="input pl-6"
                          aria-label={`Rate per square foot for line ${index + 1}`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.key, "rate", String(suggestion))
                        }
                        className="mt-1 text-[9px] font-semibold text-brand-700 hover:underline"
                        title="Use the rate suggested for this configuration"
                      >
                        Suggested {formatMoney(suggestion)}
                      </button>
                    </td>
                    <td className="px-2 py-3">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(item.key, "quantity", event.target.value)
                        }
                        className="input"
                        aria-label={`Quantity for line ${index + 1}`}
                      />
                    </td>
                    <td className="px-2 py-3 text-right">
                      <div className="mt-2 text-sm font-bold text-slate-800">
                        {formatMoney(total)}
                      </div>
                    </td>
                    <td className="px-2 py-3">
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        disabled={items.length === 1}
                        className="mt-1 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Remove line ${index + 1}`}
                        title={
                          items.length === 1
                            ? "A quotation needs at least one line item"
                            : "Remove this line item"
                        }
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={addItem} className="btn-secondary btn-sm">
            <IconPlus className="h-3.5 w-3.5" />
            Add window
          </button>
          <p className="text-[11px] text-slate-400">
            {items.length} line {items.length === 1 ? "item" : "items"} ·{" "}
            {formatMoney(totals.subtotal)} in windows
          </p>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Charges, tax &amp; notes
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Installation and discounts are applied before GST.
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700">
              3 · Totals
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="installation-fee" className="label">
                Installation fee (₹)
              </label>
              <input
                id="installation-fee"
                type="number"
                min="0"
                step="100"
                value={installationFee}
                onChange={(event) => setInstallationFee(event.target.value)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="discount" className="label">
                Discount (₹)
              </label>
              <input
                id="discount"
                type="number"
                min="0"
                step="100"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="tax-rate" className="label">
                GST / tax (%)
              </label>
              <input
                id="tax-rate"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={taxRate}
                onChange={(event) => setTaxRate(event.target.value)}
                className="input"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="notes" className="label">
                Internal / customer notes
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="textarea min-h-[100px]"
                placeholder="Site access notes, measurement caveats, finish preferences..."
              />
            </div>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-bold text-slate-900">Live summary</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Updates instantly as you type.
            </p>
          </div>
          <dl className="space-y-2.5 px-5 py-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Subtotal</dt>
              <dd className="font-semibold text-slate-800">
                {formatMoney(totals.subtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Installation fee</dt>
              <dd className="font-semibold text-slate-800">
                {formatMoney(totals.installationFee)}
              </dd>
            </div>
            {totals.discount > 0 ? (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Discount</dt>
                <dd className="font-semibold text-rose-600">
                  − {formatMoney(totals.discount)}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-2.5">
              <dt className="text-slate-500">Taxable amount</dt>
              <dd className="font-semibold text-slate-800">
                {formatMoney(totals.taxable)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">
                GST ({percentageLabel(totals.taxRate)})
              </dt>
              <dd className="font-semibold text-slate-800">
                {formatMoney(totals.taxAmount)}
              </dd>
            </div>
          </dl>
          <div className="flex items-end justify-between gap-4 bg-brand-600 px-5 py-4 text-white">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-50">
              Grand total
            </span>
            <span className="text-xl font-black tracking-tight">
              {formatMoney(totals.grandTotal)}
            </span>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pb-6">
        <Link
          href={mode === "edit" && quoteId ? `/quotations/${quoteId}` : "/quotations"}
          className="btn-secondary"
        >
          Cancel
        </Link>
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? "Saving..." : mode === "edit" ? "Save changes" : "Save quotation"}
        </button>
      </div>
    </form>
  );
}
