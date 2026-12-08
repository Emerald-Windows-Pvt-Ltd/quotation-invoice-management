import {
  FRAME_MATERIALS,
  GLASS_TYPES,
  QUOTATION_STATUSES,
  WINDOW_TYPES,
  type QuotationStatus,
} from "./constants";
import { calculateTotals, lineArea, lineTotal, toNumber } from "./calc";

export type QuoteItemInput = {
  windowType: string;
  frameMaterial: string;
  glassType: string;
  width: number;
  height: number;
  area: number;
  rate: number;
  quantity: number;
  lineTotal: number;
  sortOrder: number;
};

export type QuoteInput = {
  customerName: string;
  phone: string;
  email: string;
  siteAddress: string;
  status: QuotationStatus;
  installationFee: number;
  discount: number;
  taxRate: number;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  notes: string;
  items: QuoteItemInput[];
};

type ParseResult =
  | { ok: true; value: QuoteInput }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function parseQuoteInput(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, error: "Invalid request body." };
  }

  const customerName = readText(raw.customerName, 120);
  const phone = readText(raw.phone, 40);
  const email = readText(raw.email, 160);
  const siteAddress = readText(raw.siteAddress, 600);
  const notes = readText(raw.notes, 2000);

  if (!customerName) {
    return { ok: false, error: "Customer name is required." };
  }
  if (!phone) {
    return { ok: false, error: "Customer phone number is required." };
  }
  if (!siteAddress) {
    return { ok: false, error: "Site address is required." };
  }
  if (email && !email.includes("@")) {
    return { ok: false, error: "Please enter a valid customer email." };
  }

  const rawItems = raw.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: "Add at least one window line item." };
  }
  if (rawItems.length > 60) {
    return { ok: false, error: "A quotation can contain at most 60 line items." };
  }

  const items: QuoteItemInput[] = [];

  for (let index = 0; index < rawItems.length; index += 1) {
    const entry = rawItems[index];
    const position = index + 1;

    if (!isRecord(entry)) {
      return { ok: false, error: `Line item ${position} is invalid.` };
    }

    const windowType = readText(entry.windowType, 60);
    const frameMaterial = readText(entry.frameMaterial, 60);
    const glassType = readText(entry.glassType, 60);
    const width = toNumber(entry.width);
    const height = toNumber(entry.height);
    const rate = toNumber(entry.rate);
    const quantity = Math.trunc(toNumber(entry.quantity));

    if (!(WINDOW_TYPES as readonly string[]).includes(windowType)) {
      return { ok: false, error: `Line item ${position}: choose a valid window type.` };
    }
    if (!(FRAME_MATERIALS as readonly string[]).includes(frameMaterial)) {
      return { ok: false, error: `Line item ${position}: choose a valid frame material.` };
    }
    if (!(GLASS_TYPES as readonly string[]).includes(glassType)) {
      return { ok: false, error: `Line item ${position}: choose a valid glass type.` };
    }
    if (!(width > 0) || !(height > 0)) {
      return { ok: false, error: `Line item ${position}: width and height must be greater than zero.` };
    }
    if (width > 100 || height > 100) {
      return { ok: false, error: `Line item ${position}: dimensions look too large.` };
    }
    if (!(rate > 0)) {
      return { ok: false, error: `Line item ${position}: rate per sq. ft. must be greater than zero.` };
    }
    if (!(quantity >= 1) || quantity > 1000) {
      return { ok: false, error: `Line item ${position}: quantity must be at least 1.` };
    }

    const calcItem = { width, height, rate, quantity };
    items.push({
      windowType,
      frameMaterial,
      glassType,
      width,
      height,
      area: lineArea(calcItem),
      rate,
      quantity,
      lineTotal: lineTotal(calcItem),
      sortOrder: index,
    });
  }

  const rawStatus = readText(raw.status, 40);
  const status = ((QUOTATION_STATUSES as readonly string[]).includes(rawStatus)
    ? rawStatus
    : "Draft") as QuotationStatus;

  const totals = calculateTotals(
    items,
    raw.installationFee,
    raw.discount,
    raw.taxRate,
  );

  return {
    ok: true,
    value: {
      customerName,
      phone,
      email,
      siteAddress,
      status,
      notes,
      installationFee: totals.installationFee,
      discount: totals.discount,
      taxRate: totals.taxRate,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      grandTotal: totals.grandTotal,
      items,
    },
  };
}
