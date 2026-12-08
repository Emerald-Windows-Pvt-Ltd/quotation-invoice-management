import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthenticatedRequest } from "@/lib/session";
import { nextQuotationNumber } from "@/lib/numbering";
import { parseQuoteInput } from "@/lib/quote-input";

export async function POST(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json(
      { error: "Please sign in to create a quotation." },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = parseQuoteInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { items, ...quoteData } = parsed.value;

  try {
    const quotation = await prisma.$transaction(async (tx) => {
      const quoteNo = await nextQuotationNumber(tx);
      return tx.quotation.create({
        data: {
          ...quoteData,
          quoteNo,
          items: { create: items },
        },
      });
    });

    return NextResponse.json(
      { id: quotation.id, quoteNo: quotation.quoteNo },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create quotation", error);
    return NextResponse.json(
      { error: "Could not create the quotation. Please try again." },
      { status: 500 },
    );
  }
}
