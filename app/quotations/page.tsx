import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { QUOTATION_STATUSES } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { ConvertToInvoiceButton } from "@/components/convert-button";
import { QuoteStatusSelect } from "@/components/quote-status-select";
import {
  IconArrowRight,
  IconPencil,
  IconPlus,
  IconPrinter,
  IconQuote,
  IconSearch,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Quotations",
};

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
}>;

export default async function QuotationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const query = (rawQuery ?? "").trim();
  const activeStatus =
    rawStatus && (QUOTATION_STATUSES as readonly string[]).includes(rawStatus)
      ? rawStatus
      : "All";

  const authed = await isAuthenticated();
  const quotations = await prisma.quotation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: { select: { id: true } },
      invoice: { select: { id: true, invoiceNo: true } },
    },
  });

  const counts: Record<string, number> = { All: quotations.length };
  for (const status of QUOTATION_STATUSES) {
    counts[status] = quotations.filter((quote) => quote.status === status).length;
  }

  const lowerQuery = query.toLowerCase();
  const filtered = quotations.filter((quote) => {
    const matchesStatus = activeStatus === "All" || quote.status === activeStatus;
    const matchesQuery =
      !lowerQuery ||
      quote.quoteNo.toLowerCase().includes(lowerQuery) ||
      quote.customerName.toLowerCase().includes(lowerQuery) ||
      quote.siteAddress.toLowerCase().includes(lowerQuery);
    return matchesStatus && matchesQuery;
  });

  const filteredValue = filtered.reduce((sum, quote) => sum + quote.grandTotal, 0);
  const tabs = ["All", ...QUOTATION_STATUSES];

  function tabHref(status: string) {
    const next = new URLSearchParams();
    if (status !== "All") next.set("status", status);
    if (query) next.set("q", query);
    const suffix = next.toString();
    return `/quotations${suffix ? `?${suffix}` : ""}`;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Sales pipeline</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Quotations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Build, send and approve window quotations. Convert the winning ones
            into invoices in one click.
          </p>
        </div>
        <Link
          href={authed ? "/quotations/new" : "/login?next=%2Fquotations%2Fnew"}
          className="btn-primary"
        >
          <IconPlus className="h-4 w-4" />
          New quotation
        </Link>
      </div>

      {!authed ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Read-only view.{" "}
          <Link href="/login?next=%2Fquotations" className="font-bold underline">
            Sign in
          </Link>{" "}
          to create, edit, convert or change quotation status.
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
              action="/quotations"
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
                  placeholder="Search quote ID, customer or site..."
                  aria-label="Search quotations"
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
            {filtered.length === 1 ? "quotation" : "quotations"}
            {activeStatus !== "All" ? ` · ${activeStatus}` : ""}
            {query ? ` · matching “${query}”` : ""}
          </p>
          <p>
            Total value{" "}
            <strong className="text-slate-800">{formatMoney(filteredValue)}</strong>
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <IconQuote className="h-6 w-6" />
            </span>
            <h2 className="mt-3 text-sm font-bold text-slate-900">
              No quotations found
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Try a different search or status filter, or create a new quotation.
            </p>
            <Link
              href={authed ? "/quotations/new" : "/login?next=%2Fquotations%2Fnew"}
              className="btn-primary mt-4"
            >
              <IconPlus className="h-4 w-4" />
              New quotation
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white">
                <tr>
                  <th className="table-th pl-5">Quote</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Items</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Grand total</th>
                  <th className="table-th pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((quote) => (
                  <tr key={quote.id} className="transition hover:bg-slate-50/70">
                    <td className="table-td pl-5">
                      <Link
                        href={`/quotations/${quote.id}`}
                        className="font-bold text-slate-900 hover:text-brand-700"
                      >
                        {quote.quoteNo}
                      </Link>
                      <p className="text-[10px] text-slate-400">
                        {formatDate(quote.createdAt)}
                      </p>
                    </td>
                    <td className="table-td">
                      <p className="font-semibold text-slate-700">
                        {quote.customerName}
                      </p>
                      <p className="max-w-[230px] truncate text-[10px] text-slate-400">
                        {quote.siteAddress}
                      </p>
                    </td>
                    <td className="table-td text-slate-500">
                      {quote.items.length}
                    </td>
                    <td className="table-td">
                      {authed ? (
                        <QuoteStatusSelect
                          quotationId={quote.id}
                          status={quote.status}
                        />
                      ) : (
                        <StatusBadge status={quote.status} />
                      )}
                    </td>
                    <td className="table-td text-right font-bold text-slate-900">
                      {formatMoney(quote.grandTotal)}
                    </td>
                    <td className="table-td pr-5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Link
                          href={`/quotations/${quote.id}`}
                          className="btn-secondary btn-sm"
                        >
                          <IconPrinter className="h-3.5 w-3.5" />
                          View / Print
                        </Link>
                        {authed ? (
                          <Link
                            href={`/quotations/${quote.id}/edit`}
                            className="btn-ghost btn-sm"
                          >
                            <IconPencil className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                        ) : null}
                        {quote.invoice ? (
                          <Link
                            href={`/invoices/${quote.invoice.id}`}
                            className="btn-ghost btn-sm text-brand-700"
                          >
                            {quote.invoice.invoiceNo}
                            <IconArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : authed &&
                          (quote.status === "Sent" || quote.status === "Approved") ? (
                          <ConvertToInvoiceButton quotationId={quote.id} />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
