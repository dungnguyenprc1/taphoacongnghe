"use client";

import { useEffect, useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { siteUrl } from "@/lib/config";

// Chia sẻ trang. Zalo không có link chia sẻ trực tiếp, nên trên điện thoại dùng bảng chia sẻ của máy (có Zalo, Messenger...).
export default function ShareButtons({ path, title }: { path: string; title: string }) {
  const url = siteUrl + path;
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(t);
  }, [copied]);

  const track = (method: string) => {
    if (!(window as unknown as { noTracking?: boolean }).noTracking) sendGAEvent("event", "share", { method, item_id: path });
  };

  async function share() {
    try {
      await navigator.share({ title, url });
      track("app");
    } catch {
      /* khách đóng bảng chia sẻ */
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("copy_link");
    } catch {
      window.prompt("Copy link này:", url); // trình duyệt chặn copy
    }
  }

  return (
    <div className="share">
      <span>Chia sẻ:</span>
      {canShare && <button type="button" onClick={share}>Zalo, ứng dụng khác</button>}
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("facebook")}
      >
        Facebook
      </a>
      <button type="button" onClick={copy} aria-live="polite">{copied ? "Đã copy link" : "Copy link"}</button>
    </div>
  );
}
