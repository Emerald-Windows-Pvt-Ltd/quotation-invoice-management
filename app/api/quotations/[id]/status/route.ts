import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { QUOTATION_STATUSES } from "@/lib/constants";
import { isAuthenticatedRequest } from "@/lib/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  if (!isAuthenticatedRequest(request)) {
    return NextResponse.json(
      { error: "Please sign in to update a quotation." },
      { status: 401 },
    );
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid quotation id." }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as
    | { status?: unknown }
    | null;
  const status = typeof body?.status === "string" ? body.status : "";

  if (!(QUOTATION_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json(
      { error: "Choose a valid quotation status." },
      { status: 400 },
    );
  }

  const result = await prisma.quotation.updateMany({
    where: { id },
    data: { status },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status });
}
