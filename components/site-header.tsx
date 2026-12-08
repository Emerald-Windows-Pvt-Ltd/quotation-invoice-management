import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";
import { IconLock } from "./icons";
import { Logo } from "./logo";
import { LogoutButton } from "./logout-button";
import { NavLinks } from "./nav-links";

export async function SiteHeader() {
  const authed = await isAuthenticated();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Emerald Windows dashboard">
          <Logo className="h-10 w-10" />
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-slate-900">
              Emerald <span className="text-brand-700">Windows</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Quotations &amp; Invoices
            </span>
          </span>
        </Link>

        <NavLinks />

        <div className="ml-auto flex items-center gap-2">
          {authed ? (
            <>
              <span className="hidden items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Staff session
              </span>
              <LogoutButton />
            </>
          ) : (
            <Link href="/login" className="btn-secondary btn-sm">
              <IconLock className="h-3.5 w-3.5" />
              Staff login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
