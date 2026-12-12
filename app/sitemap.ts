import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { policies } from "@/data/policies";
import { siteUrl, absUrl } from "@/lib/config";

// Google đọc file này ở /sitemap.xml để tìm hết các trang. Thêm sản phẩm là tự cập nhật.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    ...products.map((p) => ({
      url: `${siteUrl}/san-pham/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: [absUrl(p.image)],
    })),
    ...policies.map((p) => ({ url: `${siteUrl}/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
