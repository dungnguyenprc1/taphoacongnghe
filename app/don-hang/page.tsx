import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CartShell from "@/components/cart/CartShell";
import MyOrders from "@/components/cart/MyOrders";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Đơn của tôi", robots: { index: false } };

export default function Page() {
  if (!apiEnabled) notFound();
  return <div className="container section"><CartShell><h1>Đơn của tôi</h1><MyOrders /></CartShell></div>;
}
