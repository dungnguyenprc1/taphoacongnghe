import { priceRange, type CatalogProduct } from "./products";

// Gợi ý mua kèm, ghép tay theo công suất và cổng cắm. Món không có trong bảng thì không hiện gợi ý.
// Chỉ ghép món không có phân loại để khách tick là xong. Nhiều nhất MAX món, theo thứ tự ưu tiên.
const MAX = 2;
const CAP_60W = ["cap-anker-a8753-60w-c-c", "cap-ugreen-60w-c-c-1m", "cap-c-to-c-kiem-gia-do-60w"];
const CAP_MANH = ["cap-anker-zolo-240w-1m8"]; // củ trên 60W cần cáp này mới đủ công suất
const CU_NHO = ["cu-sac-anker-20w-zolo", "cu-sac-anker-30w-zolo-a2698"];

const pairs: Record<string, string[]> = {
  // Củ sạc USB-C tới 60W -> cáp 60W
  ...Object.fromEntries([
    "cu-sac-anker-20w-zolo", "cu-sac-anker-30w-zolo-a2698", "cu-sac-anker-40w-a2918", "cu-sac-ugreen-20w-cd137",
    "cu-sac-ugreen-gan-30w-3-cong", "cu-sac-ugreen-45w-x338", "cu-sac-voltme-revo-35-duo", "cu-sac-voltme-revo-35-duo-c-a",
    "cu-sac-voltme-revo-35-duo-lite", "cu-sac-voltme-revo-30-mini-chan-tron", "combo-2-cu-sac-voltme-revo-20-duo-lite",
    "cu-sac-wekome-40w-wp-u14", "sac-o-to-anker-40w-2-cong-c", "o-sac-cuky-4-cong",
  ].map((s) => [s, CAP_60W])),
  // Củ trên 60W -> cáp 240W
  "cu-sac-baseus-picogo-ae11-67w": CAP_MANH,
  "cu-sac-anker-nano-100w-a2679": CAP_MANH,
  "bo-sac-toocki-67w-kem-o-ac": CAP_MANH,
  // Cáp -> củ sạc vừa sức
  "cap-anker-a8753-60w-c-c": ["cu-sac-anker-30w-zolo-a2698", "cu-sac-ugreen-45w-x338"],
  "cap-ugreen-60w-c-c-1m": ["cu-sac-ugreen-20w-cd137", "cu-sac-ugreen-45w-x338"],
  "cap-c-to-c-kiem-gia-do-60w": CU_NHO,
  "cap-anker-zolo-240w-1m8": ["cu-sac-baseus-picogo-ae11-67w", "bo-sac-toocki-67w-kem-o-ac"],
  // Pin có cổng USB-C, không liền cáp -> củ + cáp để sạc lại pin
  ...Object.fromEntries(["pin-anker-523-slim-10000mah", "pin-ugreen-10000mah-22w5", "pin-magsafe-anker-a1618"]
    .map((s) => [s, [CU_NHO[0], CAP_60W[0]]])),
};

export type Extra = { slug: string; name: string; price: number; image: string };

export function extrasFor(slug: string, products: CatalogProduct[]): Extra[] {
  return (pairs[slug] ?? [])
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is CatalogProduct => !!p && p.inStock && !p.preorder && !p.variants?.length && priceRange(p)[0] > 0)
    .slice(0, MAX)
    .map((p) => ({ slug: p.slug, name: p.shortName, price: p.price, image: p.image }));
}
