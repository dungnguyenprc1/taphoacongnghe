"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { canEditAdmin, canViewAdmin, useAuth } from "../auth/AuthProvider";

const tabs = [
  { href: "/admin", label: "Sản phẩm" },
  { href: "/admin/danh-muc", label: "Danh mục" },
  { href: "/admin/don-hang", label: "Đơn hàng" },
];

// Chặn khách hàng ở giao diện; tester chỉ xem. Quyền thật do backend kiểm tra ở từng API.
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const redirect = loading
    ? null
    : !user
      ? `/dang-nhap?next=${encodeURIComponent(path)}`
      : user.mustAcceptTerms
        ? `/dong-y-dieu-khoan?next=${encodeURIComponent(path)}`
        : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (loading || redirect) return <p className="empty">Đang tải…</p>;
  if (!canViewAdmin(user)) {
    return <p className="empty">Trang này chỉ dành cho quản trị viên. <Link href="/" className="text-link">Về trang chủ</Link></p>;
  }
  // /admin/don-hang/<mã> vẫn thuộc tab Đơn hàng
  const current = tabs.findLast((t) => path === t.href || path.startsWith(`${t.href}/`));
  return (
    <>
      <nav className="tabs admin-tabs" aria-label="Quản trị">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} className={t === current ? "tab active" : "tab"} aria-current={t === current ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
      {!canEditAdmin(user) && <p className="alert alert-warn">Tài khoản tester chỉ xem, không thêm hay sửa được.</p>}
      {children}
    </>
  );
}
