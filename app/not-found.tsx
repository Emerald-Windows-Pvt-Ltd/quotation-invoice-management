import Link from "next/link";
import { IconArrowLeft, IconSearch } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <IconSearch className="h-7 w-7" />
      </span>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-700">
        404 · Document not found
      </p>
      <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900">
        We could not find that page
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        The quotation or invoice may have been removed, or the link may be
        incorrect. Check the document ID and try again.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary">
          <IconArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
        <Link href="/quotations" className="btn-secondary">
          View quotations
        </Link>
      </div>
    </div>
  );
}
