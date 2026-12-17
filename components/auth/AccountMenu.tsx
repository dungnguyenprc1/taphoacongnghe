"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { errorMessage } from "@/lib/api";
import { User as UserIcon } from "../Icons";
import { canUseCart, canViewAdmin, ROLE_LABEL, useAuth } from "./AuthProvider";

// Góc phải header: khách thấy "Đăng nhập", người đã đăng nhập thấy tên và menu tài khoản.
export default function AccountMenu() {
  const { user, loading, signOut } = useAuth();
  const path = usePathname();

  if (loading) return <span className="account account-btn" aria-hidden="true"><UserIcon /></span>;
  if (!user) {
    return (
      <Link href="/dang-nhap" className="account account-btn" aria-label="Đăng nhập">
        <UserIcon /><span className="account-text">Đăng nhập</span>
      </Link>
    );
  }
  return (
    // key: đổi trang thì menu tự đóng
    <details className="account" key={path}>
      <summary className="account-btn" aria-label={`Tài khoản ${user.name}`}>
        <UserIcon /><span className="account-text">{user.name}</span>
      </summary>
      <div className="mobile-menu-panel">
        <p className="account-who"><b>{user.name}</b><small>{user.email}</small></p>
        <p className="menu-title">{ROLE_LABEL[user.role]}</p>
        {canViewAdmin(user) && (
          <>
            <Link href="/admin">Sản phẩm</Link>
            <Link href="/admin/danh-muc">Danh mục</Link>
            <Link href="/admin/don-hang">Đơn hàng</Link>
          </>
        )}
        {canUseCart(user) && <Link href="/don-hang">Đơn của tôi</Link>}
        <button type="button" onClick={() => signOut().catch((e) => alert(errorMessage(e)))}>Đăng xuất</button>
      </div>
    </details>
  );
}
