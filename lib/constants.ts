export const WINDOW_TYPES = [
  "Sliding",
  "Casement",
  "Tilt & Turn",
  "Bay Window",
  "French Door",
] as const;

export const FRAME_MATERIALS = [
  "uPVC",
  "Thermal-Break Aluminum",
  "Timber-Clad",
] as const;

export const GLASS_TYPES = [
  "Single Glazed",
  "Double Glazed",
  "Tinted / Acoustic",
] as const;

export const QUOTATION_STATUSES = [
  "Draft",
  "Sent",
  "Approved",
  "Rejected",
] as const;

export const INVOICE_STATUSES = [
  "Unpaid",
  "Partially Paid",
  "Paid",
] as const;

export const PAYMENT_MODES = [
  "Bank Transfer",
  "UPI",
  "Card",
  "Cash",
] as const;

export type WindowType = (typeof WINDOW_TYPES)[number];
export type FrameMaterial = (typeof FRAME_MATERIALS)[number];
export type GlassType = (typeof GLASS_TYPES)[number];
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];
export type PaymentMode = (typeof PAYMENT_MODES)[number];
