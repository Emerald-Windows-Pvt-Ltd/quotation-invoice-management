import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";
import { CopyLinkButton } from "@/components/copy-link-button";
import { MarkPaidButton } from "@/components/mark-paid-button";
import { PaymentForm } from "@/components/payment-form";
import { PrintButton } from "@/components/print-button";
import { StatusBadge } from "@/components/status-badge";
import {
  CustomerDetails,
  DocumentFooter,
  DocumentHeader,
  DocumentShell,
  ItemsTable,
  TermsBlock,
  TotalsPanel,
} from "@/components/document-parts";
import {
  IconAlert,
  IconArrowLeft,
  IconArrowRight,
  IconLock,
  IconWallet,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Invoice",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvoiceDetailPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const [invoice, authed] = await Promise.all([
    prisma.invoice.findUnique({
      where: { id },
      include: {
        items: { orderBy: { sortOrder: "asc" } },
        quotation: { select: { id: true, quoteNo: true } },
      },
    }),
    isAuthenticated(),
  ]);

  if (!invoice) {
    notFound();
  }

  const balance = Math.max(0, invoice.grandTotal - invoice.amountPaid);
  const isOverdue =
    invoice.status !== "Paid" &&
    invoice.dueDate !== null &&
    invoice.dueDate.getTime() < Date.now();
  const overdueDays =
    isOverdue && invoice.dueDate
      ? Math.max(
          1,
          Math.ceil(
            (Date.now() - invoice.dueDate.getTime()) / (24 * 60 * 60 * 1000),
          ),
        )
      : 0;

  return (
    <div>
      <div className="no-print mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/invoices" className="btn-ghost btn-sm">
            <IconArrowLeft className="h-4 w-4" />
            Back to invoices
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton />
            <PrintButton />
          </div>
        </div>

        {!authed ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <IconLock className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              You are viewing a read-only share link.{" "}
              <Link
                href={`/login?next=${encodeURIComponent(`/invoices/${invoice.id}`)}`}
                className="font-bold underline underline-offset-2"
              >
                Staff sign in
              </Link>{" "}
              to record payments or mark this invoice as paid.
            </p>
          </div>
        ) : null}

        <div className="card p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="eyebrow">Invoice</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-slate-900">
                  {invoice.invoiceNo}
                </h1>
                <StatusBadge status={invoice.status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {invoice.customerName} · {formatMoney(invoice.grandTotal)} ·{" "}
                {formatDate(invoice.issuedAt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {invoice.quotation ? (
                <Link
                  href={`/quotations/${invoice.quotation.id}`}
                  className="btn-secondary"
                >
                  Quote {invoice.quotation.quoteNo}
                  <IconArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
              {authed ? (
                <MarkPaidButton
                  invoiceId={invoice.id}
                  status={invoice.status}
                  paymentMode={invoice.paymentMode}
                  className="btn-primary"
                />
              ) : (
                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
                  Public read-only document
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {authed ? (
        <section className="no-print card mb-5 p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <IconWallet className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Record payment
                </h2>
                <p className="text-[11px] text-slate-500">
                  Update the status, payment mode and amount received against this
                  invoice.
                </p>
              </div>
            </div>
            <StatusBadge status={invoice.status} />
          </div>

          {isOverdue ? (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <IconAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>
                This invoice is overdue by {overdueDays}{" "}
                {overdueDays === 1 ? "day" : "days"}. Balance due:{" "}
                <strong>{formatMoney(balance)}</strong>.
              </p>
            </div>
          ) : null}

          <PaymentForm
            invoiceId={invoice.id}
            status={invoice.status}
            paymentMode={invoice.paymentMode}
            amountPaid={invoice.amountPaid}
            grandTotal={invoice.grandTotal}
          />
        </section>
      ) : null}

      <DocumentShell>
        <DocumentHeader
          title="Tax Invoice"
          number={invoice.invoiceNo}
          primaryLabel="Issued"
          primaryDate={formatDate(invoice.issuedAt)}
          secondaryLabel="Due"
          secondaryDate={formatDate(invoice.dueDate)}
          status={invoice.status}
        />

        <CustomerDetails
          customerName={invoice.customerName}
          phone={invoice.phone}
          email={invoice.email}
          siteAddress={invoice.siteAddress}
        />

        <ItemsTable items={invoice.items} />

        <TotalsPanel
          subtotal={invoice.subtotal}
          installationFee={invoice.installationFee}
          discount={invoice.discount}
          taxRate={invoice.taxRate}
          taxAmount={invoice.taxAmount}
          grandTotal={invoice.grandTotal}
          amountPaid={invoice.amountPaid}
          balance={balance}
          paymentMode={invoice.paymentMode}
        />

        <TermsBlock kind="invoice" notes={invoice.notes} />
        <DocumentFooter />
      </DocumentShell>
    </div>
  );
}
