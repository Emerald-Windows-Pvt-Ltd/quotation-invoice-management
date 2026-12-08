import { PrismaClient } from "@prisma/client";
import {
  calculateTotals,
  lineArea,
  lineTotal,
  round2,
} from "../lib/calc";
import { suggestRate } from "../lib/pricing";
import type {
  FrameMaterial,
  GlassType,
  InvoiceStatus,
  PaymentMode,
  QuotationStatus,
  WindowType,
} from "../lib/constants";

const prisma = new PrismaClient();

type SeedItem = {
  windowType: WindowType;
  frameMaterial: FrameMaterial;
  glassType: GlassType;
  width: number;
  height: number;
  quantity: number;
  rate?: number;
};

type SeedQuotation = {
  quoteNo: string;
  customerName: string;
  phone: string;
  email: string;
  siteAddress: string;
  status: QuotationStatus;
  installationFee: number;
  discount: number;
  taxRate: number;
  notes: string;
  daysAgo: number;
  items: SeedItem[];
};

function daysAgo(days: number, hour = 10): Date {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function buildItems(items: SeedItem[]) {
  return items.map((item, index) => {
    const rate =
      item.rate ?? suggestRate(item.frameMaterial, item.glassType, item.windowType);
    const calc = {
      width: item.width,
      height: item.height,
      rate,
      quantity: item.quantity,
    };

    return {
      windowType: item.windowType,
      frameMaterial: item.frameMaterial,
      glassType: item.glassType,
      width: item.width,
      height: item.height,
      area: lineArea(calc),
      rate,
      quantity: item.quantity,
      lineTotal: lineTotal(calc),
      sortOrder: index,
    };
  });
}

const quotations: SeedQuotation[] = [
  {
    quoteNo: "QT-2001",
    customerName: "Aarav Mehta",
    phone: "+91 98201 44521",
    email: "aarav.mehta@example.com",
    siteAddress: "12 Palm Grove, Bandra West, Mumbai 400050",
    status: "Approved",
    installationFee: 8500,
    discount: 4000,
    taxRate: 18,
    notes: "Master bedroom measurement to be confirmed after the false ceiling is complete.",
    daysAgo: 55,
    items: [
      {
        windowType: "Sliding",
        frameMaterial: "uPVC",
        glassType: "Double Glazed",
        width: 7,
        height: 5,
        quantity: 2,
      },
      {
        windowType: "Casement",
        frameMaterial: "uPVC",
        glassType: "Single Glazed",
        width: 3.5,
        height: 4,
        quantity: 2,
      },
      {
        windowType: "French Door",
        frameMaterial: "Thermal-Break Aluminum",
        glassType: "Double Glazed",
        width: 5,
        height: 7,
        quantity: 1,
      },
    ],
  },
  {
    quoteNo: "QT-2002",
    customerName: "Priya Nair",
    phone: "+91 99018 22764",
    email: "priya.nair@example.com",
    siteAddress: "Villa 8, Green Meadows, Whitefield, Bengaluru 560066",
    status: "Sent",
    installationFee: 6000,
    discount: 2500,
    taxRate: 18,
    notes: "Customer is comparing acoustic glass options for the two rear bedrooms.",
    daysAgo: 34,
    items: [
      {
        windowType: "Bay Window",
        frameMaterial: "Thermal-Break Aluminum",
        glassType: "Double Glazed",
        width: 8,
        height: 5,
        quantity: 1,
      },
      {
        windowType: "Tilt & Turn",
        frameMaterial: "uPVC",
        glassType: "Tinted / Acoustic",
        width: 4,
        height: 5,
        quantity: 2,
      },
      {
        windowType: "Sliding",
        frameMaterial: "uPVC",
        glassType: "Double Glazed",
        width: 6,
        height: 4,
        quantity: 1,
      },
    ],
  },
  {
    quoteNo: "QT-2003",
    customerName: "Rohan Kapoor",
    phone: "+91 90045 77812",
    email: "rohan.k@example.com",
    siteAddress: "44 Lakeview Residency, Powai, Mumbai 400076",
    status: "Draft",
    installationFee: 5000,
    discount: 0,
    taxRate: 18,
    notes: "Initial budget estimate. Site visit pending.",
    daysAgo: 8,
    items: [
      {
        windowType: "Sliding",
        frameMaterial: "uPVC",
        glassType: "Single Glazed",
        width: 5,
        height: 4,
        quantity: 3,
      },
      {
        windowType: "Casement",
        frameMaterial: "uPVC",
        glassType: "Double Glazed",
        width: 3,
        height: 4,
        quantity: 2,
      },
    ],
  },
  {
    quoteNo: "QT-2004",
    customerName: "Sunita Deshmukh",
    phone: "+91 98110 33456",
    email: "sunita.d@example.com",
    siteAddress: "Plot 21, Serene Enclave, Baner, Pune 411045",
    status: "Approved",
    installationFee: 12000,
    discount: 6000,
    taxRate: 18,
    notes: "Timber-clad finish to match the existing teak joinery. Advance received.",
    daysAgo: 43,
    items: [
      {
        windowType: "Tilt & Turn",
        frameMaterial: "Timber-Clad",
        glassType: "Double Glazed",
        width: 5,
        height: 6,
        quantity: 2,
      },
      {
        windowType: "French Door",
        frameMaterial: "Timber-Clad",
        glassType: "Tinted / Acoustic",
        width: 6,
        height: 7,
        quantity: 1,
      },
      {
        windowType: "Bay Window",
        frameMaterial: "Thermal-Break Aluminum",
        glassType: "Double Glazed",
        width: 9,
        height: 5,
        quantity: 1,
      },
    ],
  },
  {
    quoteNo: "QT-2005",
    customerName: "Vikram Iyer",
    phone: "+91 98401 66290",
    email: "vikram.iyer@example.com",
    siteAddress: "7B Hillcrest Apartments, Adyar, Chennai 600020",
    status: "Sent",
    installationFee: 7000,
    discount: 3000,
    taxRate: 18,
    notes: "Society approval documents shared. Awaiting customer sign-off.",
    daysAgo: 21,
    items: [
      {
        windowType: "Sliding",
        frameMaterial: "Thermal-Break Aluminum",
        glassType: "Double Glazed",
        width: 8,
        height: 5,
        quantity: 2,
      },
      {
        windowType: "Casement",
        frameMaterial: "uPVC",
        glassType: "Tinted / Acoustic",
        width: 3.5,
        height: 5,
        quantity: 2,
      },
      {
        windowType: "Tilt & Turn",
        frameMaterial: "uPVC",
        glassType: "Double Glazed",
        width: 4,
        height: 4,
        quantity: 1,
      },
    ],
  },
];

const standaloneInvoice = {
  invoiceNo: "INV-3004",
  customerName: "Ananya Rao",
  phone: "+91 96860 11223",
  email: "ananya.rao@example.com",
  siteAddress: "Apartment 903, Skyline Towers, HSR Layout, Bengaluru 560102",
  status: "Unpaid" as InvoiceStatus,
  paymentMode: null as PaymentMode | null,
  amountPaid: 0,
  installationFee: 9500,
  discount: 1500,
  taxRate: 18,
  notes: "Direct walk-in project. Installation scheduled after the apartment handover.",
  issuedAt: daysAgo(6),
  dueDate: addDays(daysAgo(6), 14),
  items: [
    {
      windowType: "Bay Window" as WindowType,
      frameMaterial: "uPVC" as FrameMaterial,
      glassType: "Double Glazed" as GlassType,
      width: 7,
      height: 5,
      quantity: 1,
    },
    {
      windowType: "Sliding" as WindowType,
      frameMaterial: "uPVC" as FrameMaterial,
      glassType: "Tinted / Acoustic" as GlassType,
      width: 6,
      height: 4,
      quantity: 2,
    },
    {
      windowType: "French Door" as WindowType,
      frameMaterial: "Thermal-Break Aluminum" as FrameMaterial,
      glassType: "Double Glazed" as GlassType,
      width: 5,
      height: 7,
      quantity: 1,
    },
  ],
};

async function createInvoiceFromQuote(input: {
  invoiceNo: string;
  quoteNo: string;
  status: InvoiceStatus;
  paymentMode: PaymentMode | null;
  paidRatio: number;
  issuedAt: Date;
}) {
  const quote = await prisma.quotation.findUniqueOrThrow({
    where: { quoteNo: input.quoteNo },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  const amountPaid =
    input.status === "Paid"
      ? quote.grandTotal
      : input.status === "Partially Paid"
        ? round2(quote.grandTotal * input.paidRatio)
        : 0;

  return prisma.invoice.create({
    data: {
      invoiceNo: input.invoiceNo,
      quotationId: quote.id,
      customerName: quote.customerName,
      phone: quote.phone,
      email: quote.email,
      siteAddress: quote.siteAddress,
      status: input.status,
      paymentMode: input.paymentMode,
      amountPaid,
      installationFee: quote.installationFee,
      discount: quote.discount,
      taxRate: quote.taxRate,
      subtotal: quote.subtotal,
      taxAmount: quote.taxAmount,
      grandTotal: quote.grandTotal,
      notes: quote.notes,
      issuedAt: input.issuedAt,
      dueDate: addDays(input.issuedAt, 14),
      createdAt: input.issuedAt,
      items: {
        create: quote.items.map((item) => ({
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
}

async function main() {
  console.log("Resetting Emerald Windows demo data...");

  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.quoteItem.deleteMany();
  await prisma.quotation.deleteMany();
  await prisma.counter.deleteMany();

  const createdQuotes: Array<{ quoteNo: string; total: number; status: string }> = [];

  for (const seed of quotations) {
    const items = buildItems(seed.items);
    const totals = calculateTotals(
      items,
      seed.installationFee,
      seed.discount,
      seed.taxRate,
    );
    const createdAt = daysAgo(seed.daysAgo);

    const quote = await prisma.quotation.create({
      data: {
        quoteNo: seed.quoteNo,
        customerName: seed.customerName,
        phone: seed.phone,
        email: seed.email,
        siteAddress: seed.siteAddress,
        status: seed.status,
        installationFee: totals.installationFee,
        discount: totals.discount,
        taxRate: totals.taxRate,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
        notes: seed.notes,
        createdAt,
        updatedAt: createdAt,
        items: { create: items },
      },
    });

    createdQuotes.push({
      quoteNo: quote.quoteNo,
      total: quote.grandTotal,
      status: quote.status,
    });
  }

  await createInvoiceFromQuote({
    invoiceNo: "INV-3001",
    quoteNo: "QT-2001",
    status: "Paid",
    paymentMode: "Bank Transfer",
    paidRatio: 1,
    issuedAt: daysAgo(19, 11),
  });

  await createInvoiceFromQuote({
    invoiceNo: "INV-3002",
    quoteNo: "QT-2004",
    status: "Partially Paid",
    paymentMode: "UPI",
    paidRatio: 0.5,
    issuedAt: daysAgo(13, 12),
  });

  await createInvoiceFromQuote({
    invoiceNo: "INV-3003",
    quoteNo: "QT-2005",
    status: "Unpaid",
    paymentMode: null,
    paidRatio: 0,
    issuedAt: daysAgo(10, 15),
  });

  const standaloneItems = buildItems(standaloneInvoice.items);
  const standaloneTotals = calculateTotals(
    standaloneItems,
    standaloneInvoice.installationFee,
    standaloneInvoice.discount,
    standaloneInvoice.taxRate,
  );

  await prisma.invoice.create({
    data: {
      invoiceNo: standaloneInvoice.invoiceNo,
      customerName: standaloneInvoice.customerName,
      phone: standaloneInvoice.phone,
      email: standaloneInvoice.email,
      siteAddress: standaloneInvoice.siteAddress,
      status: standaloneInvoice.status,
      paymentMode: standaloneInvoice.paymentMode,
      amountPaid: standaloneInvoice.amountPaid,
      installationFee: standaloneTotals.installationFee,
      discount: standaloneTotals.discount,
      taxRate: standaloneTotals.taxRate,
      subtotal: standaloneTotals.subtotal,
      taxAmount: standaloneTotals.taxAmount,
      grandTotal: standaloneTotals.grandTotal,
      notes: standaloneInvoice.notes,
      issuedAt: standaloneInvoice.issuedAt,
      dueDate: standaloneInvoice.dueDate,
      createdAt: standaloneInvoice.issuedAt,
      updatedAt: standaloneInvoice.issuedAt,
      items: { create: standaloneItems },
    },
  });

  await prisma.counter.createMany({
    data: [
      { name: "quotation", value: 2005 },
      { name: "invoice", value: 3004 },
    ],
  });

  console.log("");
  console.log("Seeded 5 quotations:");
  for (const quote of createdQuotes) {
    console.log(
      `  ${quote.quoteNo}  ${quote.status.padEnd(9)}  INR ${quote.total.toLocaleString("en-IN")}`,
    );
  }
  console.log("");
  console.log("Seeded 4 invoices: INV-3001 (Paid), INV-3002 (Partially Paid), INV-3003 (Unpaid), INV-3004 (Unpaid)");
  console.log("Next quote number: QT-2006 | Next invoice number: INV-3005");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
