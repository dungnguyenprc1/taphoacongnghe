import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Quản trị", robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!apiEnabled) notFound();
  return <div className="container section"><AdminShell>{children}</AdminShell></div>;
}
