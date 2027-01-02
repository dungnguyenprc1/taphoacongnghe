// Thông tin cửa hàng. Sửa ở đây là cả website đổi theo.
export const shop = {
  name: "Điện Tử Giá Kho",
  tagline: "Phụ kiện công nghệ giá kho — sạc, cáp, pin, mic",
  domain: "dientugiakho.com",
  // Link Messenger của Trang. Có thể đổi thành https://m.me/<tên-trang> cho đẹp.
  messenger: "https://m.me/997730426752659",
  facebook: "https://www.facebook.com/997730426752659",
  // Số Zalo / điện thoại. Để trống thì nút tương ứng tự ẩn.
  zalo: "0369680613",
  phone: "0369680613",
  // Điền thông tin thật trước khi đăng. Để trống thì dòng đó tự ẩn trên web.
  owner: "Nguyễn Quốc Dũng", // Họ tên chủ shop
  email: "dungnguyenprc1@gmail.com",
  address: "139/5 Đặng Văn Lãnh, phường Bình Thuận, tỉnh Lâm Đồng",
  taxId: "060097001434", // Mã số thuế
  hours: "8:00 – 21:00, Thứ 2 – Chủ nhật",
  policies: [
    "Ship COD toàn quốc",
    "Kiểm tra hàng trước khi nhận",
    "Bảo hành theo từng sản phẩm",
  ],
};

// Mã thống kê truy cập. Để trống thì công cụ đó không được tải.
// GA4: Admin → Data streams → Measurement ID (dạng G-XXXXXXXXXX).
// Clarity: Settings → Overview → Project ID.
export const analytics = {
  gaId: "G-8HCQNXC6XW",
  clarityId: "zrb7k3rq54",
};

// Giỏ hàng và đặt hàng đang chạy thử: false = chỉ admin và tester thấy, true = mở cho mọi khách (cần đăng nhập khi đặt).
// Khi mở, đổi cả ORDERS_PUBLIC của backend; backend mới là nơi chặn thật.
export const checkoutPublic = false;

// Địa chỉ chính thức của web (có www). Dùng cho sitemap, canonical, dữ liệu cho Google.
export const siteUrl = `https://www.${shop.domain}`;

// Đường dẫn trong public/ -> link đầy đủ; ảnh ở web khác thì giữ nguyên.
export const absUrl = (src: string) => (/^https?:/i.test(src) ? src : siteUrl + src);

const digits = (s: string) => s.replace(/\D/g, "");

export const zaloUrl = shop.zalo ? `https://zalo.me/${digits(shop.zalo)}` : "";
export const telUrl = shop.phone ? `tel:${digits(shop.phone)}` : "";

// Nội dung copy sẵn khi khách bấm đặt hàng. Để link ở cuối để Messenger/Zalo hiện thẻ có ảnh.
export function orderMessage(p: { slug: string; name: string; price: number }, variant?: string, extras: { slug: string; name: string; price: number }[] = []) {
  const vnd = (n: number) => n.toLocaleString("vi-VN") + "đ";
  const price = vnd(p.price);
  const v = variant ? ` (${variant})` : "";
  const more = extras.length
    ? extras.map((e) => `\nMua kèm: ${e.name} – ${vnd(e.price)}\n${siteUrl}/san-pham/${e.slug}`).join("") +
      `\nTổng: ${vnd(extras.reduce((sum, e) => sum + e.price, p.price))}`
    : "";
  return `Mình muốn đặt: ${p.name}${v} – ${price}\n${siteUrl}/san-pham/${p.slug}${more}`;
}

// 0369680613 -> "0369 680 613"
export function prettyPhone(s: string) {
  const d = digits(s);
  return d.length === 10 ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : s;
}
