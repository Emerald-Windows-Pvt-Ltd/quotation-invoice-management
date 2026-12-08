import { COMPANY, INVOICE_TERMS, QUOTATION_TERMS } from "@/lib/company";
import {
  formatDimension,
  formatMoney,
  formatNumber,
  percentageLabel,
} from "@/lib/format";
import { Logo } from "./logo";
import { StatusBadge } from "./status-badge";

export type DocumentItem = {
  id?: number;
  windowType: string;
  frameMaterial: string;
  glassType: string;
  width: number;
  height: number;
  area: number;
  rate: number;
  quantity: number;
  lineTotal: number;
};

export function DocumentShell({ children }: { children: React.ReactNode }) {
  return (
    <article className="print-doc">
      <div className="h-2 bg-gradient-to-r from-brand-700 via-brand-500 to-teal-400" />
      <div className="print-pad p-5 sm:p-9">{children}</div>
    </article>
  );
}

export function DocumentHeader({
  title,
  number,
  primaryLabel,
  primaryDate,
  secondaryLabel,
  secondaryDate,
  status,
}: {
  title: string;
  number: string;
  primaryLabel: string;
  primaryDate: string;
  secondaryLabel: string;
  secondaryDate: string;
  status: string;
}) {
  return (
    <>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <Logo className="h-12 w-12" />
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-900">
              {COMPANY.name}
            </h1>
            <p className="text-[11px] font-semibold text-brand-700">
              {COMPANY.tagline}
            </p>
            <div className="mt-2 space-y-0.5 text-[10.5px] leading-4 text-slate-500">
              <p>
                {COMPANY.addressLine1}, {COMPANY.addressLine2}
              </p>
              <p>
                {COMPANY.phone} · {COMPANY.email}
              </p>
              <p>
                GSTIN {COMPANY.gstin} · {COMPANY.website}
              </p>
            </div>
          </div>
        </div>

        <div className="sm:text-right">
          <span className="inline-flex rounded-md bg-brand-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-brand-700">
            {title}
          </span>
          <p className="mt-2 text-2xl font-black tracking-tight text-slate-900">
            {number}
          </p>
          <div className="mt-2 space-y-1 text-[11px] text-slate-500">
            <p>
              <span className="font-semibold text-slate-700">{primaryLabel}:</span>{" "}
              {primaryDate}
            </p>
            <p>
              <span className="font-semibold text-slate-700">{secondaryLabel}:</span>{" "}
              {secondaryDate}
            </p>
          </div>
          <div className="mt-3">
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      <div className="my-5 h-px bg-slate-200" />
    </>
  );
}

export function CustomerDetails({
  customerName,
  phone,
  email,
  siteAddress,
}: {
  customerName: string;
  phone: string;
  email: string | null;
  siteAddress: string;
}) {
  return (
    <div className="print-avoid-break grid gap-5 sm:grid-cols-2">
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Billed to
        </p>
        <p className="mt-1.5 text-sm font-bold text-slate-900">{customerName}</p>
        <p className="mt-1 text-[11px] text-slate-600">{phone}</p>
        {email ? <p className="text-[11px] text-slate-600">{email}</p> : null}
      </div>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Site / installation address
        </p>
        <p className="mt-1.5 whitespace-pre-line text-[11px] leading-5 text-slate-600">
          {siteAddress}
        </p>
      </div>
    </div>
  );
}

export function ItemsTable({ items }: { items: DocumentItem[] }) {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const itemsTotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  return (
    <div className="print-avoid-break mt-5 overflow-hidden rounded-lg border border-slate-200">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="w-7 px-2 py-2 text-left text-[9px] font-bold uppercase tracking-wide text-slate-500">
                #
              </th>
              <th className="px-2 py-2 text-left text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Window specification
              </th>
              <th className="px-2 py-2 text-right text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Size (W × H)
              </th>
              <th className="px-2 py-2 text-right text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Area
              </th>
              <th className="px-2 py-2 text-right text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Qty
              </th>
              <th className="px-2 py-2 text-right text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Rate
              </th>
              <th className="px-2 py-2 text-right text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item, index) => (
              <tr key={item.id ?? index} className="align-top">
                <td className="px-2 py-2.5 text-[11px] text-slate-400">
                  {index + 1}
                </td>
                <td className="min-w-[140px] whitespace-normal px-2 py-2.5">
                  <p className="text-[11px] font-semibold text-slate-800">
                    {item.windowType}
                  </p>
                  <p className="mt-0.5 text-[9.5px] leading-4 text-slate-500">
                    {item.frameMaterial} · {item.glassType}
                  </p>
                </td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right text-[11px] text-slate-600">
                  {formatDimension(item.width)}′ × {formatDimension(item.height)}′
                </td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right text-[11px] text-slate-600">
                  {formatNumber(item.area)} sq. ft.
                </td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right text-[11px] text-slate-600">
                  {item.quantity}
                </td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right text-[11px] text-slate-600">
                  {formatMoney(item.rate)}
                </td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right text-[11px] font-semibold text-slate-800">
                  {formatMoney(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50">
              <td
                colSpan={4}
                className="px-2 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500"
              >
                Total
              </td>
              <td className="px-2 py-2 text-right text-[11px] font-bold text-slate-700">
                {totalQuantity}
              </td>
              <td />
              <td className="whitespace-nowrap px-2 py-2 text-right text-[11px] font-bold text-slate-800">
                {formatMoney(itemsTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export function TotalsPanel({
  subtotal,
  installationFee,
  discount,
  taxRate,
  taxAmount,
  grandTotal,
  amountPaid,
  balance,
  paymentMode,
}: {
  subtotal: number;
  installationFee: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  amountPaid?: number;
  balance?: number;
  paymentMode?: string | null;
}) {
  const taxable = subtotal + installationFee - discount;

  return (
    <div className="print-avoid-break mt-4 flex justify-end">
      <div className="w-full sm:w-80">
        <dl className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-[11px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Subtotal</dt>
            <dd className="font-semibold text-slate-700">{formatMoney(subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">Installation fee</dt>
            <dd className="font-semibold text-slate-700">
              {formatMoney(installationFee)}
            </dd>
          </div>
          {discount > 0 ? (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Discount</dt>
              <dd className="font-semibold text-rose-600">
                − {formatMoney(discount)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-2">
            <dt className="text-slate-500">Taxable amount</dt>
            <dd className="font-semibold text-slate-700">{formatMoney(taxable)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">GST ({percentageLabel(taxRate)})</dt>
            <dd className="font-semibold text-slate-700">{formatMoney(taxAmount)}</dd>
          </div>
        </dl>

        <div className="mt-2 flex items-center justify-between gap-4 rounded-lg bg-brand-600 px-4 py-3 text-white">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-50">
            Grand total
          </span>
          <span className="text-lg font-black tracking-tight">
            {formatMoney(grandTotal)}
          </span>
        </div>

        {typeof amountPaid === "number" ? (
          <dl className="mt-2 space-y-2 rounded-lg border border-slate-200 p-4 text-[11px]">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Amount paid</dt>
              <dd className="font-semibold text-brand-700">
                {formatMoney(amountPaid)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-2">
              <dt className="text-slate-500">Balance due</dt>
              <dd className="font-bold text-slate-900">
                {formatMoney(balance ?? grandTotal - amountPaid)}
              </dd>
            </div>
            {paymentMode ? (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Payment mode</dt>
                <dd className="font-semibold text-slate-700">{paymentMode}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    </div>
  );
}

export function TermsBlock({
  kind,
  notes,
}: {
  kind: "quotation" | "invoice";
  notes?: string | null;
}) {
  const terms = kind === "quotation" ? QUOTATION_TERMS : INVOICE_TERMS;

  return (
    <div className="print-avoid-break mt-6 border-t border-slate-200 pt-4">
      <div className="grid gap-5 sm:grid-cols-[1.7fr_1fr]">
        <div>
          <h3 className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Terms &amp; warranty
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[9.5px] leading-4 text-slate-500">
            {terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[9.5px] leading-4 text-slate-500">
          <p className="font-bold uppercase tracking-wide text-slate-600">
            Notes
          </p>
          <p className="mt-1">
            {notes?.trim() ||
              "Thank you for considering Emerald Windows. Please contact our team for any clarification on this document."}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-8 sm:gap-16">
        <div>
          <div className="h-8 border-b border-slate-300" />
          <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
            {kind === "quotation" ? "Customer acceptance" : "Received by"}
          </p>
        </div>
        <div>
          <div className="h-8 border-b border-slate-300" />
          <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
            For Emerald Windows
          </p>
        </div>
      </div>
    </div>
  );
}

export function DocumentFooter() {
  return (
    <div className="mt-5 flex flex-col gap-1 border-t border-slate-200 pt-3 text-[8.5px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
      <p>Thank you for choosing {COMPANY.name}.</p>
      <p>
        {COMPANY.website} · {COMPANY.phone} · {COMPANY.email}
      </p>
    </div>
  );
}
