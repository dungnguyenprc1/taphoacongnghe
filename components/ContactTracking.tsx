"use client";

import { useEffect } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { shop, zaloUrl, telUrl } from "@/lib/config";

const channels: Record<string, string> = { [shop.messenger]: "messenger" };
if (zaloUrl) channels[zaloUrl] = "zalo";
if (telUrl) channels[telUrl] = "phone";

// Đo lượt bấm Messenger / Zalo / Gọi điện ở mọi nơi trên web bằng một chỗ nghe duy nhất.
// Sự kiện GA4: contact_click, kèm method (kênh) và product (slug, trống nếu không gắn với sản phẩm nào).
export default function ContactTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Bị chặn vì khách chưa chọn phân loại: chat không mở nên không tính.
      if (e.defaultPrevented || !(e.target instanceof Element)) return;
      const link = e.target.closest("a");
      const method = channels[link?.getAttribute("href") ?? ""];
      const w = window as unknown as { noTracking?: boolean; clarity?: (...args: string[]) => void };
      if (!link || !method || w.noTracking) return;
      const product = link.dataset.product ?? location.pathname.match(/^\/san-pham\/([^/]+)/)?.[1] ?? "";
      sendGAEvent("event", "contact_click", { method, product });
      w.clarity?.("event", `contact_${method}`);
    };
    // Nghe ở window để chạy sau các onClick của React.
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);
  return null;
}
