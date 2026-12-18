import { formatPrice } from "@/data/products";

// Kiểu dữ liệu và chữ hiển thị của đơn hàng, khớp với backend (modules/orders).
export type OrderStatus = "pending" | "shipping" | "delivered" | "cancelled";
export type PaymentMethod = "cod" | "bank_transfer";

export type Order = {
  id: string; code: string; status: OrderStatus; createdAt: string;
  subtotal: number; shippingFee: number; total: number;
  paymentMethod: PaymentMethod; isPaid: boolean; paidAt: string | null; note: string | null;
  shippingAddress: { fullName: string; phone: string; street: string; ward?: string; city: string };
  supplierOrdered?: boolean; // đã đặt DropBuy chưa, chỉ có ở danh sách đơn của trang quản trị
  items: { id: string; name: string; variant: string | null; price: number; image: string | null; quantity: number }[];
};
export type OrderDetail = Order & {
  user?: { name: string; email: string };
  payment: { bankName: string; accountNumber: string; accountName: string; amount: number; content: string; qr: string } | null;
};
export type OrderPage = { items: Order[]; pagination: { page: number; total: number; totalPages: number } };

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Chờ gửi hàng", shipping: "Đang giao", delivered: "Đã giao", cancelled: "Đã hủy",
};
export const METHOD_LABEL: Record<PaymentMethod, string> = { cod: "Trả tiền khi nhận hàng (COD)", bank_transfer: "Chuyển khoản bằng mã QR" };

export const feeText = (fee: number) => (fee ? formatPrice(fee) : "Miễn phí");
// Đơn hủy mà vẫn đánh dấu đã trả: shop còn nợ khách tiền hoàn.
export const paidLabel = (o: Order) => (o.isPaid ? (o.status === "cancelled" ? "Cần hoàn tiền" : "Đã trả tiền") : o.status === "cancelled" ? "—" : "Chưa trả tiền");

export const formatDate = (iso: string) => new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
