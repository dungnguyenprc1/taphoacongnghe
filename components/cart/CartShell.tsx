"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { canUseCart, useAuth } from "../auth/AuthProvider";

// Bọc trang giỏ hàng và đơn hàng: cần đăng nhập, và chỉ admin và tester vào được khi còn chạy thử.
// data-clarity-mask: Microsoft Clarity không ghi lại tên, số điện thoại, địa chỉ trong các trang này.
export default function CartShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const redirect = loading
    ? null
    : !user
      ? `/dang-nhap?next=${encodeURIComponent(path)}`
      : user.mustAcceptTerms && canUseCart(user)
        ? `/dong-y-dieu-khoan?next=${encodeURIComponent(path)}`
        : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (loading || redirect) return <p className="empty">Đang tải…</p>;
  if (!canUseCart(user)) {
    return <p className="empty">Không tìm thấy trang này. <Link href="/" className="text-link">Về trang chủ</Link></p>;
  }
  return <div data-clarity-mask="true">{children}</div>;
}
