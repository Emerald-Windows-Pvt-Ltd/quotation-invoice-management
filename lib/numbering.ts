import type { Prisma } from "@prisma/client";

export async function nextQuotationNumber(
  tx: Prisma.TransactionClient,
): Promise<string> {
  const counter = await tx.counter.upsert({
    where: { name: "quotation" },
    create: { name: "quotation", value: 2001 },
    update: { value: { increment: 1 } },
  });
  return `QT-${counter.value}`;
}

export async function nextInvoiceNumber(
  tx: Prisma.TransactionClient,
): Promise<string> {
  const counter = await tx.counter.upsert({
    where: { name: "invoice" },
    create: { name: "invoice", value: 3001 },
    update: { value: { increment: 1 } },
  });
  return `INV-${counter.value}`;
}
