// Chữ tiếng Việt -> đường dẫn không dấu: "Củ sạc, cáp & ổ điện" -> "cu-sac-cap-o-dien".
// Dùng được cả ở server lẫn trình duyệt.
export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Trang riêng của một danh mục.
export const categoryPath = (c: { slug: string }) => `/danh-muc/${c.slug}`;
