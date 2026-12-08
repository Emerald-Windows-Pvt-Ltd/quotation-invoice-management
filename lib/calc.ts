export type CalcItem = {
  width: number;
  height: number;
  rate: number;
  quantity: number;
};

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function toNumber(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function lineArea(item: Pick<CalcItem, "width" | "height">): number {
  return round2(Math.max(0, toNumber(item.width)) * Math.max(0, toNumber(item.height)));
}

export function lineTotal(item: CalcItem): number {
  const quantity = Math.max(0, Math.trunc(toNumber(item.quantity)));
  return round2(lineArea(item) * Math.max(0, toNumber(item.rate)) * quantity);
}

export type QuoteTotals = {
  subtotal: number;
  installationFee: number;
  discount: number;
  taxRate: number;
  taxable: number;
  taxAmount: number;
  grandTotal: number;
};

export function calculateTotals(
  items: CalcItem[],
  installationFee: unknown,
  discount: unknown,
  taxRate: unknown,
): QuoteTotals {
  const subtotal = round2(items.reduce((sum, item) => sum + lineTotal(item), 0));
  const installation = round2(Math.max(0, toNumber(installationFee)));
  const discountValue = round2(
    Math.min(Math.max(0, toNumber(discount)), subtotal + installation),
  );
  const rate = Math.min(100, Math.max(0, toNumber(taxRate)));
  const taxable = round2(subtotal + installation - discountValue);
  const taxAmount = round2((taxable * rate) / 100);
  const grandTotal = round2(taxable + taxAmount);

  return {
    subtotal,
    installationFee: installation,
    discount: discountValue,
    taxRate: round2(rate),
    taxable,
    taxAmount,
    grandTotal,
  };
}
