import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { QuotationForm } from "@/components/quotation-form";

export const metadata: Metadata = {
  title: "Edit quotation",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditQuotationPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!(await isAuthenticated())) {
    redirect(`/login?next=${encodeURIComponent(`/quotations/${rawId}/edit`)}`);
  }

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const quote = await prisma.quotation.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      invoice: { select: { id: true } },
    },
  });

  if (!quote) {
    notFound();
  }

  return (
    <QuotationForm
      mode="edit"
      quoteId={quote.id}
      hasInvoice={Boolean(quote.invoice)}
      initial={{
        quoteNo: quote.quoteNo,
        customerName: quote.customerName,
        phone: quote.phone,
        email: quote.email ?? "",
        siteAddress: quote.siteAddress,
        status: quote.status,
        installationFee: quote.installationFee,
        discount: quote.discount,
        taxRate: quote.taxRate,
        notes: quote.notes ?? "",
        items: quote.items.map((item) => ({
          windowType: item.windowType,
          frameMaterial: item.frameMaterial,
          glassType: item.glassType,
          width: item.width,
          height: item.height,
          rate: item.rate,
          quantity: item.quantity,
        })),
      }}
    />
  );
}
