import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  safeNextPath,
} from "@/lib/session";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";
import { IconCheckCircle, IconLock } from "@/components/icons";

export const metadata: Metadata = {
  title: "Staff login",
};

type SearchParams = Promise<{ next?: string | string[] }>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = safeNextPath(rawNext);

  if (await isAuthenticated()) {
    redirect(nextPath);
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 py-4 lg:grid-cols-[1.15fr_1fr]">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-emerald-500 p-7 text-white shadow-lift sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <Logo className="h-11 w-11 bg-white/15 shadow-none" />
            <div>
              <p className="text-lg font-black tracking-tight">Emerald Windows</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-100">
                Quotations &amp; Invoices
              </p>
            </div>
          </div>

          <h1 className="mt-9 max-w-md text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            Quote confidently. Invoice clearly. Get paid faster.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-brand-50/90">
            A private workspace for the Emerald Windows sales team. Build
            window-by-window quotations, convert approved work into invoices and
            share clean printable documents with customers.
          </p>

          <ul className="mt-7 space-y-2.5 text-sm text-brand-50">
            {[
              "Live area, rate, discount and GST calculations",
              "One-click quotation to invoice conversion",
              "Payment tracking with printable A4 documents",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-200" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-9 max-w-sm rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-100">
              Demo staff credentials
            </p>
            <dl className="mt-2 space-y-1 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-brand-100">Email</dt>
                <dd className="font-mono text-xs font-semibold">{DEMO_EMAIL}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-brand-100">Password</dt>
                <dd className="font-mono text-xs font-semibold">{DEMO_PASSWORD}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="card flex flex-col justify-center p-6 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <IconLock className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-xl font-black tracking-tight text-slate-900">
            Staff sign in
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to create quotations, convert them to invoices and record
            payments.
          </p>
        </div>

        <LoginForm nextPath={nextPath} />

        <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50 p-3.5 text-xs text-brand-900">
          <p className="font-bold uppercase tracking-wide text-brand-700">
            Demo login
          </p>
          <p className="mt-1.5">
            Email:{" "}
            <span className="font-mono font-semibold">{DEMO_EMAIL}</span>
          </p>
          <p>
            Password:{" "}
            <span className="font-mono font-semibold">{DEMO_PASSWORD}</span>
          </p>
          <p className="mt-1.5 text-[11px] text-brand-800/80">
            Read-only share links for individual quotes and invoices never require
            a login.
          </p>
        </div>
      </section>
    </div>
  );
}
