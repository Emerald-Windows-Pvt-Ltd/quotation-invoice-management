import Link from "next/link";
import type { ReactNode } from "react";
import { prisma } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { ConvertToInvoiceButton } from "@/components/convert-button";
import { MarkPaidButton } from "@/components/mark-paid-button";
import {
  IconAlert,
  IconArrowRight,
  IconCheckCircle,
  IconInvoice,
  IconLock,
  IconPlus,
  IconPrinter,
  IconQuote,
  IconWallet,
} from "@/components/icons";

const toneStyles = {
  brand: {
    tile: "bg-brand-50 text-brand-700 ring-brand-100",
    bar: "bg-brand-500",
  },
  sky: {
    tile: "bg-sky-50 text-sky-700 ring-sky-100",
    bar: "bg-sky-500",
  },
  amber: {
    tile: "bg-amber-50 text-amber-700 ring-amber-100",
    bar: "bg-amber-500",
  },
  rose: {
    tile: "bg-rose-50 text-rose-700 ring-rose-100",
    bar: "bg-rose-500",
  },
};

function StatCard({
  label,
  value,
  caption,
  icon,
  tone,
}: {
  label: string;
  value: string;
  caption: string;
  icon: ReactNode;
  tone: keyof typeof toneStyles;
}) {
  const style = toneStyles[tone];
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-1 ${style.bar}`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-black tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{caption}</p>
        </div>
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${style.tile}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const authed = await isAuthenticated();

  const [quotations, invoices] = await Promise.all([
    prisma.quotation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        invoice: { select: { id: true, invoiceNo: true } },
      },
    }),
    prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
      include: { quotation: { select: { quoteNo: true } } },
    }),
  ]);

  const liveQuotes = quotations.filter((quote) => quote.status !== "Rejected");
  const totalQuoted = liveQuotes.reduce((sum, quote) => sum + quote.grandTotal, 0);
  const pendingQuotes = quotations.filter(
    (quote) => quote.status === "Draft" || quote.status === "Sent",
  );
  const totalInvoiced = invoices.reduce((sum, invoice) => sum + invoice.grandTotal, 0);
  const dueInvoices = invoices.filter(
    (invoice) => invoice.grandTotal - invoice.amountPaid > 0.005,
  );
  const dueAmount = dueInvoices.reduce(
    (sum, invoice) => sum + (invoice.grandTotal - invoice.amountPaid),
    0,
  );

  const recentQuotes = quotations.slice(0, 5);
  const recentInvoices = invoices.slice(0, 5);
  const newQuoteHref = authed
    ? "/quotations/new"
    : "/login?next=%2Fquotations%2Fnew";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Workspace overview</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {authed ? "Welcome back, sales team" : "Emerald Windows workspace"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Quotations, invoices and payments in one place · {formatDate(new Date())}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!authed ? (
            <Link href="/login" className="btn-secondary">
              <IconLock className="h-4 w-4" />
              Staff sign in
            </Link>
          ) : null}
          <Link href={newQuoteHref} className="btn-primary">
            <IconPlus className="h-4 w-4" />
            New quotation
          </Link>
        </div>
      </div>

      {!authed ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <IconLock className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            You are viewing the public dashboard in read-only mode.{" "}
            <Link href="/login" className="font-bold underline underline-offset-2">
              Sign in
            </Link>{" "}
            with the demo staff account to create quotations, convert them to
            invoices and record payments.
          </p>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total quoted value"
          value={formatMoney(totalQuoted)}
          caption={`${liveQuotes.length} live quotations`}
          tone="brand"
          icon={<IconQuote className="h-5 w-5" />}
        />
        <StatCard
          label="Pending quotations"
          value={String(pendingQuotes.length)}
          caption="Draft or awaiting approval"
          tone="amber"
          icon={<IconAlert className="h-5 w-5" />}
        />
        <StatCard
          label="Total invoiced amount"
          value={formatMoney(totalInvoiced)}
          caption={`${invoices.length} invoices raised`}
          tone="sky"
          icon={<IconInvoice className="h-5 w-5" />}
        />
        <StatCard
          label="Unpaid / due invoices"
          value={formatMoney(dueAmount)}
          caption={`${dueInvoices.length} invoices with a balance`}
          tone="rose"
          icon={<IconWallet className="h-5 w-5" />}
        />
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <IconQuote className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recent quotations</h2>
              <p className="text-[11px] text-slate-500">
                Latest five quotes with quick actions
              </p>
            </div>
          </div>
          <Link href="/quotations" className="link inline-flex items-center gap-1 text-xs">
            View all
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentQuotes.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            No quotations yet.{" "}
            <Link href={newQuoteHref} className="link">
              Create the first quote
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-th pl-5">Quote</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th pr-5 text-right">Quick actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentQuotes.map((quote) => (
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
                      <p className="max-w-[210px] truncate text-[10px] text-slate-400">
                        {quote.siteAddress}
                      </p>
                    </td>
                    <td className="table-td">
                      <StatusBadge status={quote.status} />
                    </td>
                    <td className="table-td text-right font-bold text-slate-900">
                      {formatMoney(quote.grandTotal)}
                    </td>
                    <td className="table-td pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/quotations/${quote.id}`}
                          className="btn-secondary btn-sm"
                        >
                          <IconPrinter className="h-3.5 w-3.5" />
                          View / Print
                        </Link>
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

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <IconInvoice className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recent invoices</h2>
              <p className="text-[11px] text-slate-500">
                Payment status and outstanding balances
              </p>
            </div>
          </div>
          <Link href="/invoices" className="link inline-flex items-center gap-1 text-xs">
            View all
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentInvoices.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            No invoices yet. Convert a sent or approved quotation to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-th pl-5">Invoice</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th text-right">Balance</th>
                  <th className="table-th pr-5 text-right">Quick actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentInvoices.map((invoice) => {
                  const balance = invoice.grandTotal - invoice.amountPaid;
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
                        <p className="text-[10px] text-slate-400">
                          {invoice.quotation
                            ? `From ${invoice.quotation.quoteNo}`
                            : "Direct invoice"}
                        </p>
                      </td>
                      <td className="table-td">
                        <StatusBadge status={invoice.status} />
                      </td>
                      <td className="table-td text-right font-semibold text-slate-700">
                        {formatMoney(invoice.grandTotal)}
                      </td>
                      <td className="table-td text-right font-bold text-slate-900">
                        {formatMoney(balance)}
                      </td>
                      <td className="table-td pr-5">
                        <div className="flex items-center justify-end gap-1.5">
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
