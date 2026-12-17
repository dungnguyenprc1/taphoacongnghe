import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CartShell from "@/components/cart/CartShell";
import OrderView from "@/components/cart/OrderView";
import { apiEnabled } from "@/lib/catalog";

export const metadata: Metadata = { title: "Đơn hàng", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!apiEnabled) notFound();
  const { id } = await params;
  return (
    <div className="container section">
      <CartShell>
        <p className="crumbs"><Link href="/don-hang">‹ Đơn của tôi</Link></p>
        <OrderView id={id} />
      </CartShell>
    </div>
  );
}
