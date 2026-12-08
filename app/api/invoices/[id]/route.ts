import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { INVOICE_STATUSES, PAYMENT_MODES } from "@/lib/constants";
import { round2 } from "@/lib/calc";
import { isAuthenticatedRequest } from "@/lib/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json(
      { error: "Please sign in to record a payment." },
      { status: 401 },
    );
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid invoice id." }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as
    | { status?: unknown; paymentMode?: unknown; amountPaid?: unknown }
    | null;

  const status = typeof body?.status === "string" ? body.status : "";
  if (!(INVOICE_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json(
      { error: "Choose a valid payment status." },
      { status: 400 },
    );
  }

  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  let amountPaid = 0;
  if (status === "Paid") {
    amountPaid = invoice.grandTotal;
  } else if (status === "Partially Paid") {
    const parsedAmount = Number(body?.amountPaid);
    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0 ||
      parsedAmount >= invoice.grandTotal
    ) {
      return NextResponse.json(
        {
          error:
            "For a partially paid invoice, enter an amount greater than zero and less than the total.",
        },
        { status: 400 },
      );
    }
    amountPaid = round2(parsedAmount);
  }

  const paymentMode =
    status === "Unpaid" ? null : typeof body?.paymentMode === "string" ? body.paymentMode : "";

  if (
    status !== "Unpaid" &&
    !(PAYMENT_MODES as readonly string[]).includes(paymentMode ?? "")
  ) {
    return NextResponse.json(
      { error: "Choose a valid payment mode." },
      { status: 400 },
    );
  }

  const updated = await prisma.invoice.update({
    where: { id },
    data: {
      status,
      amountPaid,
      paymentMode,
    },
  });

  return NextResponse.json({
    ok: true,
    status: updated.status,
    amountPaid: updated.amountPaid,
    paymentMode: updated.paymentMode,
  });
}
