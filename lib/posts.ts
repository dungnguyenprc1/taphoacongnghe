import fs from "node:fs";
import path from "node:path";
import { cache } from "react";

// Bài viết: mỗi bài là một file Markdown trong content/bai-viet/<slug>.md. CHỈ dùng ở phía server.
// Đầu file là phần khai báo giữa hai dòng "---":
//   title: Tiêu đề bài (cũng là H1)
//   description: Mô tả ngắn cho Google và danh sách bài
//   date: 2026-12-21
//   draft: true            <- bài nháp: không lên web thật, không vào sitemap. Đổi thành false để công khai.
//   products: slug-a, slug-b   <- sản phẩm liên quan, hiện thành thẻ cuối bài (sản phẩm đã gỡ thì tự bỏ qua)
const DIR = path.join(process.cwd(), "content", "bai-viet");

// Khi chạy `npm run dev` thì hiện cả bài nháp để xem trước.
export const showDrafts = process.env.NODE_ENV === "development";

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  draft: boolean;
  products: string[];
  body: string;
};

function parse(slug: string, raw: string): Post {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  for (const line of (m?.[1] ?? "").split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return {
    slug,
    title: meta.title ?? slug,
    description: meta.description ?? "",
    date: meta.date ?? "",
    draft: meta.draft !== "false", // thiếu dòng draft = coi là nháp cho an toàn
    products: (meta.products ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    body: (m?.[2] ?? raw).trim(),
  };
}

// Tất cả bài, mới nhất trước (gồm cả nháp).
const allPosts = cache((): Post[] => {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(f.replace(/\.md$/, ""), fs.readFileSync(path.join(DIR, f), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date));
});

// Bài hiện trên web: bài công khai, và khi chạy dev thì thêm bài nháp.
export const getPosts = () => allPosts().filter((p) => showDrafts || !p.draft);
// Bài vào sitemap: chỉ bài đã công khai, kể cả khi chạy dev.
export const getPublishedPosts = () => allPosts().filter((p) => !p.draft);
export const getPost = (slug: string) => getPosts().find((p) => p.slug === slug);
export const hasPosts = () => getPosts().length > 0;

// "2026-12-21" -> "21/12/2026"
export const formatDate = (d: string) => d.split("-").reverse().join("/");
