import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { QuotationForm } from "@/components/quotation-form";

export const metadata: Metadata = {
  title: "New quotation",
};

export default async function NewQuotationPage() {
  if (!(await isAuthenticated())) {
    redirect("/login?next=%2Fquotations%2Fnew");
  }

  return <QuotationForm mode="create" />;
}
