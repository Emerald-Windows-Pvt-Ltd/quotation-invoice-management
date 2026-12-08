"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  {
    href: "/",
    label: "Dashboard",
    isActive: (pathname: string) => pathname === "/",
  },
  {
    href: "/quotations",
    label: "Quotations",
    isActive: (pathname: string) => pathname.startsWith("/quotations"),
  },
  {
    href: "/invoices",
    label: "Invoices",
    isActive: (pathname: string) => pathname.startsWith("/invoices"),
  },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="-mx-1 flex max-w-full items-center gap-1 overflow-x-auto">
      {links.map((link) => {
        const active = link.isActive(pathname);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
              active
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
