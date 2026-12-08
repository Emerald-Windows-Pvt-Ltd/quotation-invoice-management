import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthenticatedRequest } from "@/lib/session";
import { parseQuoteInput } from "@/lib/quote-input";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json(
      { error: "Please sign in to edit a quotation." },
      { status: 401 },
    );
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid quotation id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = parseQuoteInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const existing = await prisma.quotation.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
  }

  const { items, ...quoteData } = parsed.value;

  try {
    const quotation = await prisma.$transaction(async (tx) => {
      await tx.quoteItem.deleteMany({ where: { quotationId: id } });
      return tx.quotation.update({
        where: { id },
        data: {
          ...quoteData,
          items: { create: items },
        },
      });
    });

    return NextResponse.json({
      id: quotation.id,
      quoteNo: quotation.quoteNo,
    });
  } catch (error) {
    console.error("Failed to update quotation", error);
    return NextResponse.json(
      { error: "Could not update the quotation. Please try again." },
      { status: 500 },
    );
  }
}
