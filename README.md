# Website Điện Tử Giá Kho (Next.js)

Website bán hàng 10 sản phẩm: trang chủ có lọc theo loại, trang chi tiết từng sản phẩm,
nút đặt hàng qua Messenger / Zalo / gọi điện.

## Chạy trên máy

Cần Node.js 18.18 trở lên (tải ở nodejs.org).

```
npm install
npm run dev
```

Mở http://localhost:3000

## Đăng nhập và quản trị (tùy chọn)

Web chạy được ở 2 chế độ, tùy biến môi trường `API_URL`:

| | Không có `API_URL` | Có `API_URL` |
|---|---|---|
| Sản phẩm, danh mục | file `data/products.ts` | database, qua API `hoc-be/taphoacongnghe` |
| Đăng nhập, đăng ký, `/admin` | không có (404) | có |

Chạy đủ trên máy:

```
# 1. API (thư mục hoc-be/taphoacongnghe)
cp .env.example .env   # rồi đổi JWT_SECRET, ADMIN_PASSWORD
npm run db:up
npm run setup    # tạo database dientugiakho, nhập sản phẩm từ data/products.ts, tạo admin
npm run dev      # cổng 3002

# 2. Web (thư mục này)
cp .env.example .env.local
npm run dev           # cổng 3000
```

- **customer**: tự đăng ký ở `/dang-ky`, nhập mã OTP gửi về email thì tài khoản mới được tạo. Muốn gửi email thật thì điền `MAIL_FROM` và `BREVO_API_KEY` (hoặc `SMTP_*`) trong `hoc-be/taphoacongnghe/.env` rồi chạy lại API; để trống thì mã hiện ngay trên trang (chỉ khi dev). Form đăng ký không bao giờ tạo được admin.
- **admin**: tài khoản `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `hoc-be/taphoacongnghe/.env`. Vào `/admin` để thêm, sửa, ẩn sản phẩm và danh mục; web cập nhật ngay sau khi lưu. Khách chỉ xem hàng thì nhận trang tạo sẵn, không gọi API; nếu sửa thẳng trong database thì web chậm nhất 1 ngày mới đổi.
- **tester**: tài khoản `TESTER_EMAIL` / `TESTER_PASSWORD`. Xem được `/admin`, kể cả hàng đang ẩn, nhưng không sửa được gì. Được dùng giỏ hàng và đặt đơn thử; xem được đơn của người khác nhưng tên, số điện thoại, địa chỉ bị che.

Giỏ hàng (`/gio-hang`), đơn hàng (`/don-hang`) và `/admin/don-hang` đang chạy thử, **chỉ admin và tester thấy**. Để mở cho khách: đổi `checkoutPublic` trong `lib/config.ts` thành `true` và đặt `ORDERS_PUBLIC=true` cho API. Tài khoản nhận chuyển khoản (mã QR) đặt bằng các biến `BANK_*` của API.

Đặt hàng DropBuy bán tự động (chỉ admin): ở `/admin` bấm **Nguồn** để gắn link DropBuy, kho, phân loại, giá vốn cho sản phẩm. Trang chi tiết đơn trong
`/admin/don-hang` có link mở đúng sản phẩm, nút chép thông tin khách, lãi dự kiến và ô ghi mã đơn DropBuy. Giá vốn không bao giờ ra web bán hàng.

Khi đã dùng API thì sửa sản phẩm ở `/admin`, sửa `data/products.ts` không còn tác dụng. Trang admin chưa sửa được phân loại
(màu, loại) và chưa tải ảnh lên được: ảnh phải là link, hoặc file đã có trong `public/images/`.

Đưa lên mạng: cần một nơi chạy API và PostgreSQL, rồi đặt `API_URL` trên Vercel. Phía API đặt `NODE_ENV=production`,
`CORS_ORIGIN=https://www.dientugiakho.com`, `TRUST_PROXY` đúng số lớp proxy (sai thì mọi khách bị tính chung một IP khi
giới hạn số lần đăng nhập), và đổi `ADMIN_PASSWORD`, `JWT_SECRET`.

## Sửa nội dung (khi không dùng API)

| Muốn sửa | File |
|---|---|
| Tên shop, link Messenger, số Zalo, số điện thoại, chính sách | `lib/config.ts` |
| Sản phẩm: tên, giá, đặc điểm, bảo hành, ghi chú | `data/products.ts` |
| Ảnh sản phẩm | thư mục `public/images/` |
| Màu sắc, giao diện | `app/globals.css` |

Thêm sản phẩm: copy một khối `{ ... }` trong `data/products.ts`, đổi `slug` (không dấu, nối bằng gạch ngang),
đặt ảnh vào `public/images/` rồi sửa đường dẫn `image`.

Lưu ý: file `data/products.ts` chỉ chứa giá bán. Đừng đưa giá gốc hay link nguồn hàng vào đây,
vì ai cũng xem được code của website sau khi đăng lên.

## Đưa lên mạng miễn phí (Vercel)

1. Tạo tài khoản GitHub, tải thư mục này lên một repository mới.
2. Vào vercel.com, đăng nhập bằng GitHub, chọn **Add New → Project**, chọn repository đó, bấm **Deploy**.
3. Vài phút sau có link dạng `ten-du-an.vercel.app`. Có tên miền riêng thì gắn trong **Settings → Domains**.

Mỗi lần sửa code và đẩy lên GitHub, Vercel tự cập nhật website.
