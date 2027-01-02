import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { policies } from "@/data/policies";
import { siteUrl, absUrl } from "@/lib/config";
import { categoryPath } from "@/lib/slug";
import { needs, needPath } from "@/data/nhu-cau";
import { getPublishedPosts } from "@/lib/posts";

// Google đọc file này ở /sitemap.xml để tìm hết các trang. Thêm sản phẩm, danh mục, bài viết là tự cập nhật.
// Danh mục trống đã bị getCatalog() bỏ ra; bài nháp không có ở đây.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories } = await getCatalog();
  const posts = getPublishedPosts();
  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    ...categories.map((c) => ({ url: siteUrl + categoryPath(c), changeFrequency: "weekly" as const, priority: 0.9 })),
    ...needs.map((n) => ({ url: siteUrl + needPath(n), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({
      url: `${siteUrl}/san-pham/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: [absUrl(p.image)],
    })),
    ...(posts.length ? [{ url: `${siteUrl}/bai-viet`, changeFrequency: "weekly" as const, priority: 0.5 }] : []),
    ...posts.map((p) => ({ url: `${siteUrl}/bai-viet/${p.slug}`, lastModified: p.date || undefined, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...policies.map((p) => ({ url: `${siteUrl}/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
