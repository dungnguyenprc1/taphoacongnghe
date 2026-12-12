import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AcceptTermsForm from "@/components/auth/AcceptTermsForm";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Điều khoản", robots: { index: false } };

export default function Page() {
  if (!apiEnabled) notFound();
  return <div className="container section"><AcceptTermsForm /></div>;
}
