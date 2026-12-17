import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CartShell from "@/components/cart/CartShell";
import CartView from "@/components/cart/CartView";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

export default function Page() {
  if (!apiEnabled) notFound();
  return <div className="container section"><CartShell><h1>Giỏ hàng</h1><CartView /></CartShell></div>;
}
