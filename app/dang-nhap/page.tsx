import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LoginForm from "@/components/auth/LoginForm";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default function Page() {
  if (!apiEnabled) notFound();
  return <div className="container section"><LoginForm /></div>;
}
