"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { checkoutPublic } from "@/lib/config";
import { addToCart } from "@/lib/cart";
import { CartPlus } from "../Icons";
import { canUseCart, useAuth } from "../auth/AuthProvider";

type Props = { slug: string; options: Record<string, string>; soldOut: boolean; ready: () => boolean };

// Nút thêm vào giỏ trên trang sản phẩm. ready() kiểm tra khách đã chọn đủ phân loại chưa.
export default function AddToCart({ slug, options, soldOut, ready }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  if (!canUseCart(user) || soldOut) return null;

  function add() {
    if (!ready()) return false;
    // BuyBox để "" cho nhóm vừa bỏ chọn
    addToCart({ slug, options: Object.fromEntries(Object.entries(options).filter(([, label]) => label)), quantity: 1 });
    setAdded(true);
    return true;
  }

  return (
    <div className="cart-box">
      {!checkoutPublic && <p className="field-hint">Đang chạy thử, chỉ admin và tester thấy phần này.</p>}
      <div className="order-row">
        <button type="button" className="btn btn-outline btn-lg" onClick={add}><CartPlus size={20} /> Thêm vào giỏ</button>
        <button type="button" className="btn btn-primary btn-lg" onClick={() => add() && router.push("/gio-hang")}>Mua ngay</button>
      </div>
      <p className="cart-added" role="status">{added && <>Đã thêm vào giỏ. <Link href="/gio-hang" className="text-link">Xem giỏ hàng</Link></>}</p>
    </div>
  );
}
