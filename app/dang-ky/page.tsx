import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RegisterForm from "@/components/auth/RegisterForm";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Đăng ký", robots: { index: false } };

export default function Page() {
  if (!apiEnabled) notFound();
  return <div className="container section"><RegisterForm /></div>;
}
