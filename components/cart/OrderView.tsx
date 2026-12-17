"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, errorMessage } from "@/lib/api";
import { formatPrice } from "@/data/products";
import { shop, telUrl, zaloUrl } from "@/lib/config";
import { canEditAdmin, useAuth } from "../auth/AuthProvider";
import { feeText, formatDate, METHOD_LABEL, paidLabel, STATUS_LABEL, type OrderDetail } from "./order";

// Chi tiết một đơn. manage: đang xem ở trang quản trị (ẩn phần dành cho khách); actions: phần xử lý đơn của admin.
type Props = { id: string; manage?: boolean; actions?: (order: OrderDetail, reload: () => Promise<void>) => React.ReactNode };

export default function OrderView({ id, manage = false, actions }: Props) {
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api<OrderDetail>(`/orders/${id}`).then((o) => { setOrder(o); setError(""); }, (e) => setError(errorMessage(e))), [id]);
  useEffect(() => { load(); }, [load]);

  async function cancel() {
    if (!confirm(order?.payment ? "Hủy đơn hàng này? Nếu bạn đã chuyển khoản thì đừng hủy, hãy liên hệ shop." : "Hủy đơn hàng này?")) return;
    setBusy(true);
    try {
      await api(`/orders/${id}/cancel`, { method: "POST" });
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!order) return error ? <p className="alert alert-error" role="alert">{error}</p> : <p className="empty">Đang tải đơn hàng…</p>;
  const { shippingAddress: a, payment } = order;
  const canCancel = !manage && !order.isPaid && order.status === "pending";

  return (
    <>
      <div className="order-head">
        <h1>Đơn {order.code}</h1>
        <span className={`pill ${order.status === "delivered" ? "pill-on" : ""}`}>{STATUS_LABEL[order.status]}</span>
        <span className={`pill ${order.isPaid ? "pill-on" : ""}`}>{paidLabel(order)}</span>
      </div>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {!manage && order.status === "pending" && (
        <p className="alert alert-ok">
          {payment ? "Đặt hàng thành công. Vui lòng quét mã QR bên dưới để chuyển khoản, shop nhận được tiền sẽ gửi hàng." : "Đặt hàng thành công. Shop sẽ gọi hoặc nhắn tin cho bạn trước khi giao."}
        </p>
      )}
      {!manage && canEditAdmin(user) && (
        <p><Link href={`/admin/don-hang/${id}`} className="text-link">Xử lý đơn này trong trang quản trị ›</Link></p>
      )}
      {actions?.(order, load)}
      <div className="checkout">
        <section className="panel">
          <h2>Sản phẩm</h2>
          <ul className="cart-lines">
            {order.items.map((i) => (
              <li key={i.id} className="cart-line">
                {i.image ? <img src={i.image} alt="" className="cart-img" /> : <span className="cart-img" />}
                <div className="cart-info">
                  <span>{i.name}</span>
                  {i.variant && <small>{i.variant}</small>}
                  <small>{formatPrice(i.price)} × {i.quantity}</small>
                </div>
                <b className="nowrap">{formatPrice(i.price * i.quantity)}</b>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <div><dt>Tiền hàng</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div><dt>Phí ship</dt><dd>{feeText(order.shippingFee)}</dd></div>
            <div className="total"><dt>Tổng cộng</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>
        <div>
          {payment && (
            <section className="panel pay-box">
              <h2>Chuyển khoản</h2>
              <img src={payment.qr} alt={`Mã QR chuyển ${formatPrice(payment.amount)}, nội dung ${payment.content}`} width={240} height={240} />
              <p className="field-hint">Mở app ngân hàng và quét mã, số tiền và nội dung đã điền sẵn.</p>
              <dl className="totals">
                <div><dt>Ngân hàng</dt><dd>{payment.bankName}</dd></div>
                <div><dt>Số tài khoản</dt><dd>{payment.accountNumber}</dd></div>
                <div><dt>Chủ tài khoản</dt><dd>{payment.accountName}</dd></div>
                <div><dt>Số tiền</dt><dd>{formatPrice(payment.amount)}</dd></div>
                <div><dt>Nội dung</dt><dd>{payment.content}</dd></div>
              </dl>
            </section>
          )}
          <section className="panel">
            <h2>Giao hàng</h2>
            <p><b>{a.fullName}</b><br />{a.phone}<br />{[a.street, a.ward, a.city].filter(Boolean).join(", ")}</p>
            {order.note && <p>Ghi chú: {order.note}</p>}
            <p className="field-hint">
              {METHOD_LABEL[order.paymentMethod]}<br />Đặt lúc {formatDate(order.createdAt)}
              {order.paidAt && <><br />Nhận tiền lúc {formatDate(order.paidAt)}</>}
              {manage && order.user && <><br />Tài khoản: {order.user.name} ({order.user.email})</>}
            </p>
            {!manage && (
              <p className="order-contact">
                Cần hỗ trợ? <a href={zaloUrl || telUrl || shop.messenger} className="text-link">Liên hệ shop</a>
                {canCancel && <button type="button" className="text-link danger" disabled={busy} onClick={cancel}>Hủy đơn</button>}
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
