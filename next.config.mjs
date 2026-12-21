const apiUrl = (process.env.API_URL ?? "").replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Footer đọc content/bai-viet khi Next dựng lại trang trên server (sau khi admin lưu): kèm thư mục này vào bản deploy.
  outputFileTracingIncludes: { "/**": ["./content/bai-viet/**"] },
  // Link danh mục cũ /?cat=<mã> -> /danh-muc/<mã> (308). Trang danh mục chuyển tiếp tiếp sang slug chuẩn.
  async redirects() {
    return [{ source: "/", has: [{ type: "query", key: "cat", value: "(?<cat>.+)" }], destination: "/danh-muc/:cat", permanent: true }];
  },
  // Trình duyệt gọi /api/v1 cùng tên miền với web, Next chuyển tiếp sang backend:
  // cookie đăng nhập (SameSite=Strict) nhờ vậy dùng được mà không cần CORS.
  async rewrites() {
    return apiUrl ? [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }] : [];
  },
};
export default nextConfig;
