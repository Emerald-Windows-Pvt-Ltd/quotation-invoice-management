import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Emerald Windows | Quotations & Invoices",
    template: "%s | Emerald Windows",
  },
  description:
    "Quotation and invoice management for Emerald Windows — create window quotes, convert them to invoices and print professional A4 documents.",
  applicationName: "Emerald Windows",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">
        <SiteHeader />
        <main className="app-main mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="no-print border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              <span className="font-semibold text-slate-700">{COMPANY.name}</span> ·{" "}
              {COMPANY.tagline}
            </p>
            <p>
              {COMPANY.phone} · {COMPANY.email} · GSTIN {COMPANY.gstin}
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
