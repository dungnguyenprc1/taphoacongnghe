import { revalidateTag } from "next/cache";
import { apiEnabled, apiUrl, CATALOG_TAG } from "@/lib/catalog";

// Trang admin gọi sau khi lưu để web hiện thay đổi ngay, không phải chờ hết hạn cache.
// Cookie đăng nhập được chuyển cho backend kiểm tra: chỉ admin mới xoá được cache.
export async function POST(req: Request) {
  if (!apiEnabled) return Response.json({ success: false }, { status: 404 });
  const res = await fetch(`${apiUrl}/api/v1/users/me`, {
    headers: { cookie: req.headers.get("cookie") ?? "" },
    cache: "no-store",
  }).catch(() => null);
  const me = res?.ok ? (await res.json()).data : null;
  if (me?.role !== "admin") return Response.json({ success: false, message: "Không có quyền" }, { status: 403 });
  revalidateTag(CATALOG_TAG);
  return Response.json({ success: true });
}
