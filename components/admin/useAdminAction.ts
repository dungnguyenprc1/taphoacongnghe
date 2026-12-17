"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api";
import { canEditAdmin, useAuth } from "../auth/AuthProvider";

// Xoá cache rồi mở thử trang chủ ngay, lúc API chắc chắn đang thức: dữ liệu mới được lấy sẵn,
// khách vào sau không phải chờ API.
async function refreshStorefront() {
  const post = () => fetch("/api/revalidate", { method: "POST" }).then((r) => r.ok, () => false);
  const ok = (await post()) || (await post());
  if (ok) await fetch("/", { cache: "no-store" }).catch(() => null);
  return ok;
}

export type AdminCategory = {
  id: string; slug: string; name: string; shortName: string | null; sortOrder: number; isActive: boolean;
  _count: { products: number };
};

// Dùng chung cho 2 trang admin: gọi API sửa dữ liệu, giữ thông báo / lỗi, làm mới web bán hàng sau khi lưu.
export function useAdminAction() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const fail = useCallback((err: unknown) => {
    setNotice("");
    setError(errorMessage(err));
    // Phiên hết hạn, bị hạ quyền hoặc cần đồng ý điều khoản: hỏi lại server, AdminShell sẽ tự chuyển trang
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) refresh();
  }, [refresh]);

  // Ném lại lỗi để form hiện lỗi theo từng ô.
  // waitStorefront = false: thay đổi không hiện trên web bán hàng (đơn hàng), chỉ cập nhật tồn kho ở nền
  const save = useCallback(async (path: string, method: "POST" | "PATCH" | "DELETE", body: unknown, done: string, waitStorefront = true) => {
    setError("");
    setNotice("");
    try {
      await api(path, { method, body });
    } catch (err) {
      fail(err);
      throw err;
    }
    if (!waitStorefront) {
      void refreshStorefront();
      setNotice(done);
      return;
    }
    const fresh = await refreshStorefront();
    router.refresh(); // bỏ các trang cũ trình duyệt đang giữ
    setNotice(fresh ? done : `${done}, nhưng khách chưa thấy thay đổi. Hãy lưu lại một lần nữa để cập nhật web bán hàng.`);
  }, [fail, router]);

  return { notice, error, save, fail, canEdit: canEditAdmin(user) };
}
