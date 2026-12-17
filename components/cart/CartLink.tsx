"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { Cart } from "../Icons";
import { canUseCart, useAuth } from "../auth/AuthProvider";

// Nút giỏ hàng ở header, kèm số món.
export default function CartLink() {
  const { user } = useAuth();
  const count = useCart().reduce((sum, i) => sum + i.quantity, 0);
  if (!canUseCart(user)) return null;
  return (
    <Link href="/gio-hang" className="account-btn cart-link" aria-label={`Giỏ hàng, ${count} sản phẩm`}>
      <Cart />{count > 0 && <span className="cart-count">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
