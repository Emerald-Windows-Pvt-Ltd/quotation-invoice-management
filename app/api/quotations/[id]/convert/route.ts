import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthenticatedRequest } from "@/lib/session";
import { nextInvoiceNumber } from "@/lib/numbering";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type ConvertResult =
  | { kind: "not_found" }
  | { kind: "invalid_status" }
  | { kind: "ok"; invoiceId: number; invoiceNo: string; existing: boolean };

export async function POST(request: NextRequest, { params }: RouteContext) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json(
      { error: "Please sign in to convert a quotation." },
      { status: 401 },
    );
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid quotation id." }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction<ConvertResult>(async (tx) => {
      const quotation = await tx.quotation.findUnique({
        where: { id },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
          invoice: true,
        },
      });

      if (!quotation) {
        return { kind: "not_found" };
      }

      if (quotation.invoice) {
        return {
          kind: "ok",
          invoiceId: quotation.invoice.id,
          invoiceNo: quotation.invoice.invoiceNo,
          existing: true,
        };
      }

      if (quotation.status !== "Sent" && quotation.status !== "Approved") {
        return { kind: "invalid_status" };
      }

      const invoiceNo = await nextInvoiceNumber(tx);
      const issuedAt = new Date();
      const dueDate = new Date(issuedAt.getTime() + 14 * 24 * 60 * 60 * 1000);

      const invoice = await tx.invoice.create({
        data: {
          invoiceNo,
          quotationId: quotation.id,
          customerName: quotation.customerName,
          phone: quotation.phone,
          email: quotation.email,
          siteAddress: quotation.siteAddress,
          status: "Unpaid",
          paymentMode: null,
          amountPaid: 0,
          installationFee: quotation.installationFee,
          discount: quotation.discount,
          taxRate: quotation.taxRate,
          subtotal: quotation.subtotal,
          taxAmount: quotation.taxAmount,
          grandTotal: quotation.grandTotal,
          notes: quotation.notes,
          issuedAt,
          dueDate,
          items: {
            create: quotation.items.map((item) => ({
              windowType: item.windowType,
              frameMaterial: item.frameMaterial,
              glassType: item.glassType,
              width: item.width,
              height: item.height,
              area: item.area,
              rate: item.rate,
              quantity: item.quantity,
              lineTotal: item.lineTotal,
              sortOrder: item.sortOrder,
            })),
          },
        },
      });

      if (quotation.status !== "Approved") {
        await tx.quotation.update({
          where: { id: quotation.id },
          data: { status: "Approved" },
        });
      }

      return {
        kind: "ok",
        invoiceId: invoice.id,
        invoiceNo: invoice.invoiceNo,
        existing: false,
      };
    });

    if (result.kind === "not_found") {
      return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
    }
    if (result.kind === "invalid_status") {
      return NextResponse.json(
        {
          error:
            "Only sent or approved quotations can be converted to an invoice.",
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      id: result.invoiceId,
      invoiceNo: result.invoiceNo,
      existing: result.existing,
    });
  } catch (error) {
    console.error("Failed to convert quotation", error);
    return NextResponse.json(
      { error: "Could not convert the quotation. Please try again." },
      { status: 500 },
    );
  }
}
