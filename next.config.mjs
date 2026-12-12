const apiUrl = (process.env.API_URL ?? "").replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Trình duyệt gọi /api/v1 cùng tên miền với web, Next chuyển tiếp sang backend:
  // cookie đăng nhập (SameSite=Strict) nhờ vậy dùng được mà không cần CORS.
  async rewrites() {
    return apiUrl ? [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }] : [];
  },
};
export default nextConfig;
