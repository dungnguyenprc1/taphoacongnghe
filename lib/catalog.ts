import { cache } from "react";
import {
  products as staticProducts, categories as staticCategories, ANH_TAM,
  type CatalogProduct, type Condition, type Category, type CatalogCategory, type VariantGroup,
} from "@/data/products";
import { slugify } from "@/lib/slug";

// Nguồn sản phẩm + danh mục của web. CHỈ dùng ở phía server (page, layout, sitemap).
// - Có API_URL: lấy từ backend (hoc-be), admin sửa là web đổi theo. Có thêm đăng nhập và trang /admin.
// - Không có API_URL: dùng data/products.ts như trước, không hiện phần đăng nhập.
export const apiUrl = (process.env.API_URL ?? "").replace(/\/+$/, "");
export const apiEnabled = !!apiUrl;

// Route /api/revalidate xoá cache theo nhãn này ngay khi admin lưu.
export const CATALOG_TAG = "catalog";
// Giữ lâu để khách xem hàng không phải gọi API. Sửa thẳng trong database thì chậm nhất 1 ngày web mới đổi.
const REVALIDATE_SECONDS = 24 * 60 * 60;

// categories chỉ gồm danh mục đang có ít nhất 1 sản phẩm: danh mục trống tự ẩn khỏi menu, footer, sitemap.
export type Catalog = { products: CatalogProduct[]; categories: CatalogCategory[] };

// Gắn slug (từ tên danh mục, không dấu) và số sản phẩm, rồi bỏ danh mục trống.
// Slug tính trên toàn bộ danh mục trước khi lọc, để danh mục ẩn/hiện không làm đổi slug của danh mục khác.
function withSlugs(products: CatalogProduct[], categories: Category[]): Catalog {
  const used = new Set<string>();
  const all = categories.map((c) => {
    let slug = slugify(c.label) || c.id;
    if (used.has(slug)) slug = `${slug}-${c.id}`; // hai danh mục trùng tên sau khi bỏ dấu
    used.add(slug);
    return { ...c, slug, count: products.filter((p) => p.category === c.id).length };
  });
  return { products, categories: all.filter((c) => c.count > 0) };
}

type ApiCategory = { slug: string; name: string; shortName: string | null };
type ApiProduct = {
  slug: string; name: string; shortName: string | null; price: number; stock: number; images: string[];
  category: { slug: string }; warranty: string | null; features: string[]; note: string | null;
  description: string | null; preorder: string | null; badge: string | null; variants: VariantGroup[] | null;
  brand: string | null; model: string | null; origin: string | null; specs: Record<string, string> | null;
  condition: Condition | null; responsibleParty: string | null; coGiayTo: boolean;
};

async function getJson<T>(path: string): Promise<T> {
  // Lỗi thì throw, không lặng lẽ quay về file tĩnh: nếu không, web sẽ hiện lại giá cũ và hàng đã ẩn.
  // Trang đã tạo trước đó vẫn được Next phục vụ bình thường trong lúc API lỗi.
  let res: Response;
  try {
    res = await fetch(`${apiUrl}/api/v1${path}`, { next: { revalidate: REVALIDATE_SECONDS, tags: [CATALOG_TAG] } });
  } catch (cause) {
    throw new Error(`Không kết nối được API tại ${apiUrl}. Bật API, hoặc bỏ API_URL để dùng dữ liệu tĩnh.`, { cause });
  }
  if (!res.ok) throw new Error(`API trả lỗi ${res.status} khi gọi ${path}`);
  return (await res.json()).data;
}

async function fetchAllProducts() {
  const all: ApiProduct[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const data = await getJson<{ items: ApiProduct[]; pagination: { totalPages: number } }>(`/products?limit=100&page=${page}`);
    all.push(...data.items);
    pages = data.pagination.totalPages;
  }
  return all;
}

function staticCatalog(): Catalog {
  const label = new Map<string, string>(staticCategories.map((c) => [c.id, c.label]));
  return withSlugs(
    staticProducts.map((p) => ({ ...p, categoryLabel: label.get(p.category) ?? "" })),
    staticCategories.filter((c) => c.id !== "all"),
  );
}

async function apiCatalog(): Promise<Catalog> {
  const [cats, items] = await Promise.all([getJson<ApiCategory[]>("/categories"), fetchAllProducts()]);
  const categories = cats.map((c) => ({ id: c.slug, label: c.name, short: c.shortName || c.name }));
  const label = new Map(categories.map((c) => [c.id, c.label]));
  return withSlugs(
    items
      .filter((p) => label.has(p.category.slug)) // ẩn danh mục là ẩn luôn sản phẩm bên trong
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        shortName: p.shortName || p.name,
        price: p.price,
        image: p.images[0] ?? ANH_TAM,
        images: p.images.slice(1),
        category: p.category.slug,
        categoryLabel: label.get(p.category.slug)!,
        warranty: p.warranty || "Liên hệ shop",
        features: p.features,
        brand: p.brand || undefined,
        model: p.model || undefined,
        origin: p.origin || undefined,
        specs: p.specs ?? undefined,
        condition: p.condition ?? undefined,
        responsibleParty: p.responsibleParty || undefined,
        coGiayTo: p.coGiayTo === true,
        note: p.note || undefined,
        description: p.description || undefined,
        preorder: p.preorder || undefined,
        badge: p.badge || undefined,
        inStock: p.stock > 0,
        variants: p.variants ?? undefined,
      })),
    categories,
  );
}

// cache(): header, footer và trang trong cùng một lượt dựng chỉ lấy dữ liệu một lần.
export const getCatalog = cache(async (): Promise<Catalog> => (apiEnabled ? apiCatalog() : staticCatalog()));
