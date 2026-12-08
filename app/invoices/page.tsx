import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { INVOICE_STATUSES } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { MarkPaidButton } from "@/components/mark-paid-button";
import {
  IconCheckCircle,
  IconInvoice,
  IconPrinter,
  IconSearch,
  IconWallet,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Invoices",
};

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
}>;

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const query = (rawQuery ?? "").trim();
  const activeStatus =
    rawStatus && (INVOICE_STATUSES as readonly string[]).includes(rawStatus)
      ? rawStatus
      : "All";

  const authed = await isAuthenticated();
  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    include: { quotation: { select: { quoteNo: true } } },
  });

  const counts: Record<string, number> = { All: invoices.length };
  for (const status of INVOICE_STATUSES) {
    counts[status] = invoices.filter((invoice) => invoice.status === status).length;
  }

  const lowerQuery = query.toLowerCase();
  const filtered = invoices.filter((invoice) => {
    const matchesStatus =
      activeStatus === "All" || invoice.status === activeStatus;
    const matchesQuery =
      !lowerQuery ||
      invoice.invoiceNo.toLowerCase().includes(lowerQuery) ||
      invoice.customerName.toLowerCase().includes(lowerQuery);
    return matchesStatus && matchesQuery;
  });

  const outstanding = invoices.reduce(
    (sum, invoice) => sum + Math.max(0, invoice.grandTotal - invoice.amountPaid),
    0,
  );
  const filteredTotal = filtered.reduce((sum, invoice) => sum + invoice.grandTotal, 0);
  const tabs = ["All", ...INVOICE_STATUSES];

  function tabHref(status: string) {
    const next = new URLSearchParams();
    if (status !== "All") next.set("status", status);
    if (query) next.set("q", query);
    const suffix = next.toString();
    return `/invoices${suffix ? `?${suffix}` : ""}`;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Receivables</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track invoice status, record payments and print clean A4 tax
            invoices.
          </p>
        </div>
        <div className="card flex items-center gap-3 px-4 py-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <IconWallet className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Total outstanding
            </p>
            <p className="text-lg font-black tracking-tight text-slate-900">
              {formatMoney(outstanding)}
            </p>
          </div>
        </div>
      </div>

      {!authed ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Read-only view.{" "}
          <Link href="/login?next=%2Finvoices" className="font-bold underline">
            Sign in
          </Link>{" "}
          to record payments and mark invoices as paid.
        </div>
      ) : null}

      <section className="card overflow-hidden">
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {tabs.map((tab) => {
                const active = activeStatus === tab;
                return (
                  <Link
                    key={tab}
                    href={tabHref(tab)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-brand-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab}
                    <span
                      className={`text-[10px] ${
                        active ? "text-brand-100" : "text-slate-400"
                      }`}
                    >
                      {counts[tab] ?? 0}
                    </span>
                  </Link>
                );
              })}
            </div>

            <form
              action="/invoices"
              method="get"
              className="flex w-full flex-wrap items-center gap-2 xl:w-auto"
            >
              {activeStatus !== "All" ? (
                <input type="hidden" name="status" value={activeStatus} />
              ) : null}
              <div className="relative min-w-0 flex-1 sm:w-72">
                <IconSearch className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  name="q"
                  defaultValue={query}
                  className="input pl-9"
                  placeholder="Search invoice ID or customer..."
                  aria-label="Search invoices"
                />
              </div>
              <button type="submit" className="btn-secondary">
                Search
              </button>
              {query ? (
                <Link href={tabHref(activeStatus)} className="btn-ghost">
                  Clear
                </Link>
              ) : null}
            </form>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-500">
          <p>
            Showing <strong className="text-slate-700">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "invoice" : "invoices"}
            {activeStatus !== "All" ? ` · ${activeStatus}` : ""}
            {query ? ` · matching “${query}”` : ""}
          </p>
          <p>
            Filtered value{" "}
            <strong className="text-slate-800">{formatMoney(filteredTotal)}</strong>
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <IconInvoice className="h-6 w-6" />
            </span>
            <h2 className="mt-3 text-sm font-bold text-slate-900">
              No invoices found
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Try a different search or status filter. Invoices are created by
              converting a sent or approved quotation.
            </p>
            <Link href="/quotations" className="btn-secondary mt-4">
              Go to quotations
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white">
                <tr>
                  <th className="table-th pl-5">Invoice</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Quote</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th text-right">Paid</th>
                  <th className="table-th text-right">Balance</th>
                  <th className="table-th pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((invoice) => {
                  const balance = Math.max(
                    0,
                    invoice.grandTotal - invoice.amountPaid,
                  );
                  return (
                    <tr key={invoice.id} className="transition hover:bg-slate-50/70">
                      <td className="table-td pl-5">
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="font-bold text-slate-900 hover:text-brand-700"
                        >
                          {invoice.invoiceNo}
                        </Link>
                        <p className="text-[10px] text-slate-400">
                          {formatDate(invoice.issuedAt)}
                        </p>
                      </td>
                      <td className="table-td">
                        <p className="font-semibold text-slate-700">
                          {invoice.customerName}
                        </p>
                        <p className="max-w-[220px] truncate text-[10px] text-slate-400">
                          {invoice.siteAddress}
                        </p>
                      </td>
                      <td className="table-td text-slate-500">
                        {invoice.quotation?.quoteNo ?? "Direct"}
                      </td>
                      <td className="table-td">
                        <StatusBadge status={invoice.status} />
                        {invoice.paymentMode ? (
                          <p className="mt-1 text-[10px] text-slate-400">
                            {invoice.paymentMode}
                          </p>
                        ) : null}
                      </td>
                      <td className="table-td text-right font-semibold text-slate-700">
                        {formatMoney(invoice.grandTotal)}
                      </td>
                      <td className="table-td text-right text-slate-600">
                        {formatMoney(invoice.amountPaid)}
                      </td>
                      <td className="table-td text-right font-bold text-slate-900">
                        {formatMoney(balance)}
                      </td>
                      <td className="table-td pr-5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Link
                            href={`/invoices/${invoice.id}`}
                            className="btn-secondary btn-sm"
                          >
                            <IconPrinter className="h-3.5 w-3.5" />
                            View / Print
                          </Link>
                          {authed && invoice.status !== "Paid" ? (
                            <MarkPaidButton
                              invoiceId={invoice.id}
                              status={invoice.status}
                              paymentMode={invoice.paymentMode}
                            />
                          ) : invoice.status === "Paid" ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                              <IconCheckCircle className="h-3.5 w-3.5" />
                              Settled
                            </span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
