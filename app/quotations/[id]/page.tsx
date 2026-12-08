import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";
import { CopyLinkButton } from "@/components/copy-link-button";
import { ConvertToInvoiceButton } from "@/components/convert-button";
import { PrintButton } from "@/components/print-button";
import { QuoteStatusSelect } from "@/components/quote-status-select";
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
  IconArrowLeft,
  IconArrowRight,
  IconLock,
  IconPencil,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Quotation",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export default async function QuotationDetailPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const [quote, authed] = await Promise.all([
    prisma.quotation.findUnique({
      where: { id },
      include: {
        items: { orderBy: { sortOrder: "asc" } },
        invoice: { select: { id: true, invoiceNo: true } },
      },
    }),
    isAuthenticated(),
  ]);

  if (!quote) {
    notFound();
  }

  const canConvert =
    quote.status === "Sent" || quote.status === "Approved";

  return (
    <div>
      <div className="no-print mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/quotations" className="btn-ghost btn-sm">
            <IconArrowLeft className="h-4 w-4" />
            Back to quotations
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
                href={`/login?next=${encodeURIComponent(`/quotations/${quote.id}`)}`}
                className="font-bold underline underline-offset-2"
              >
                Staff sign in
              </Link>{" "}
              to edit, change status or convert this quotation to an invoice.
            </p>
          </div>
        ) : null}

        <div className="card p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="eyebrow">Quotation</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-slate-900">
                  {quote.quoteNo}
                </h1>
                <StatusBadge status={quote.status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {quote.customerName} · {formatMoney(quote.grandTotal)} ·{" "}
                {formatDate(quote.createdAt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {authed ? (
                <>
                  <QuoteStatusSelect
                    quotationId={quote.id}
                    status={quote.status}
                    className="select h-10 w-36 py-1 text-sm font-semibold"
                  />
                  <Link
                    href={`/quotations/${quote.id}/edit`}
                    className="btn-secondary"
                  >
                    <IconPencil className="h-4 w-4" />
                    Edit
                  </Link>
                  {quote.invoice ? (
                    <Link
                      href={`/invoices/${quote.invoice.id}`}
                      className="btn-primary"
                    >
                      View invoice {quote.invoice.invoiceNo}
                      <IconArrowRight className="h-4 w-4" />
                    </Link>
                  ) : canConvert ? (
                    <ConvertToInvoiceButton
                      quotationId={quote.id}
                      className="btn-primary"
                      label="Convert to invoice"
                    />
                  ) : null}
                </>
              ) : (
                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
                  Public read-only document
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <DocumentShell>
        <DocumentHeader
          title="Quotation"
          number={quote.quoteNo}
          primaryLabel="Issued"
          primaryDate={formatDate(quote.createdAt)}
          secondaryLabel="Valid until"
          secondaryDate={formatDate(addDays(quote.createdAt, 30))}
          status={quote.status}
        />

        <CustomerDetails
          customerName={quote.customerName}
          phone={quote.phone}
          email={quote.email}
          siteAddress={quote.siteAddress}
        />

        <ItemsTable items={quote.items} />

        <TotalsPanel
          subtotal={quote.subtotal}
          installationFee={quote.installationFee}
          discount={quote.discount}
          taxRate={quote.taxRate}
          taxAmount={quote.taxAmount}
          grandTotal={quote.grandTotal}
        />

        <TermsBlock kind="quotation" notes={quote.notes} />
        <DocumentFooter />
      </DocumentShell>
    </div>
  );
}
