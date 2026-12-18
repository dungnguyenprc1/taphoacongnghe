"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { checkoutPublic } from "@/lib/config";
import { stopTrackingOwner } from "@/lib/tracking";

export type Role = "customer" | "tester" | "admin";
export type User = { id: string; name: string; email: string; role: Role; mustAcceptTerms: boolean };

export const ROLE_LABEL: Record<Role, string> = { customer: "Khách hàng", tester: "Tester", admin: "Quản trị viên" };
// tester xem được trang quản trị, chỉ admin mới sửa được. Backend kiểm tra lại ở từng API.
export const canViewAdmin = (u: User | null) => u?.role === "admin" || u?.role === "tester";
export const canEditAdmin = (u: User | null) => u?.role === "admin";

// Giỏ hàng đang chạy thử thì chỉ admin và tester thấy
export const canUseCart = (u: User | null) => checkoutPublic || canViewAdmin(u);

type Auth = {
  user: User | null;
  loading: boolean; // đang hỏi server xem đã đăng nhập chưa
  setUser: (u: User | null) => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

// Cookie đăng nhập là httpOnly nên JS không đọc được. Ghi thêm dấu "trình duyệt này đã đăng nhập"
// để khách chỉ xem hàng không phải gọi API. Dấu này không cấp quyền gì, quyền do backend kiểm tra.
const HINT = "dtgk_signed_in";
function setHint(on: boolean) {
  try {
    if (on) localStorage.setItem(HINT, "1");
    else localStorage.removeItem(HINT);
  } catch {} // trình duyệt chặn localStorage
}
function maybeSignedIn() {
  try {
    return localStorage.getItem(HINT) === "1";
  } catch {
    return true; // không đọc được thì hỏi server cho chắc
  }
}
// Các trang này luôn hỏi server, nhờ vậy API đang ngủ cũng được đánh thức trước khi khách bấm đăng nhập.
const ACCOUNT_PAGES = /^\/(admin|dang-nhap|dang-ky|dong-y-dieu-khoan|gio-hang|don-hang)(\/|$)/;

// enabled = false khi web chạy không có backend: không gọi API, coi như khách.
export function AuthProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(enabled);
  const asked = useRef(false);
  const onAccountPage = ACCOUNT_PAGES.test(usePathname());

  const setUser = useCallback((u: User | null) => {
    setHint(!!u);
    if (u?.role === "admin") stopTrackingOwner();
    setUserState(u);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setUser(await api<User>("/users/me"));
    } catch (err) {
      // Chỉ bỏ dấu khi server nói rõ là chưa đăng nhập. API lỗi hay đang ngủ thì lần tải sau hỏi lại.
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) setUser(null);
      else setUserState(null);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    if (!enabled || asked.current) return;
    if (onAccountPage || maybeSignedIn()) {
      asked.current = true;
      refresh();
    } else setLoading(false);
  }, [enabled, onAccountPage, refresh]);

  const signOut = useCallback(async () => {
    await api("/auth/logout", { method: "POST" });
    setHint(false);
    window.location.assign("/"); // tải lại hẳn trang để xoá sạch dữ liệu của phiên cũ
  }, []);

  return <AuthContext.Provider value={{ user, loading, setUser, refresh, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải nằm trong AuthProvider");
  return ctx;
}

// ?next=/admin trên thanh địa chỉ. Chỉ nhận đường dẫn trong chính web này,
// để link lừa đảo kiểu /dang-nhap?next=//trang-la.com không đưa khách đi nơi khác.
function nextFromUrl() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return null;
  try {
    const u = new URL(next, window.location.origin);
    const path = u.pathname + u.search;
    return u.origin === window.location.origin && !path.startsWith("//") ? path : null;
  } catch {
    return null;
  }
}

// Trang cần đến sau khi đăng nhập / đăng ký / đồng ý điều khoản.
export function destinationFor(user: User) {
  const dest = nextFromUrl() ?? (canViewAdmin(user) ? "/admin" : "/");
  return user.mustAcceptTerms ? `/dong-y-dieu-khoan?next=${encodeURIComponent(dest)}` : dest;
}
