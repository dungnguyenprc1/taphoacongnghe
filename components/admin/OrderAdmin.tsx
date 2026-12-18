"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/data/products";
import OrderView from "../cart/OrderView";
import type { OrderDetail } from "../cart/order";
import { canEditAdmin, useAuth } from "../auth/AuthProvider";
import SupplierPanel from "./SupplierPanel";
import { useAdminAction } from "./useAdminAction";

export default function OrderAdmin({ id }: { id: string }) {
  const { user } = useAuth();
  return (
    <div data-clarity-mask="true">
      <p className="crumbs"><Link href="/admin/don-hang">‹ Tất cả đơn hàng</Link></p>
      <OrderView id={id} manage actions={canEditAdmin(user) ? (order, reload) => <><SupplierPanel order={order} /><Actions order={order} reload={reload} /></> : undefined} />
    </div>
  );
}

function Actions({ order, reload }: { order: OrderDetail; reload: () => Promise<void> }) {
  const { notice, error, save } = useAdminAction();
  const [busy, setBusy] = useState(false);
  const { status, isPaid } = order;

  async function update(body: Record<string, unknown>, done: string, ask?: string) {
    if (ask && !confirm(ask)) return;
    setBusy(true);
    try {
      await save(`/orders/${order.id}`, "PATCH", body, done, false);
    } catch {
      /* save đã hiện lỗi */
    }
    await reload(); // lỗi cũng tải lại: có thể đơn vừa được đổi ở nơi khác
    setBusy(false);
  }

  const waitingTransfer = order.paymentMethod === "bank_transfer" && !isPaid;
  const canCancel = status === "pending" || status === "shipping";

  return (
    <section className="panel">
      <h2>Xử lý đơn</h2>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {status === "cancelled" && isPaid && <p className="alert alert-warn">Đơn đã hủy nhưng khách đã trả {formatPrice(order.total)}. Hoàn tiền xong thì bấm “Đã hoàn tiền”.</p>}
      <div className="form-actions">
        {status === "pending" && (
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => update({ status: "shipping" }, "Đã chuyển sang đang giao", waitingTransfer ? "Đơn chuyển khoản này chưa nhận tiền. Vẫn gửi hàng?" : undefined)}>Đã gửi hàng</button>
        )}
        {status === "shipping" && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => update({ status: "delivered" }, "Đã giao xong")}>Đã giao xong</button>}
        {!isPaid && status !== "cancelled" && (
          <button type="button" className="btn btn-outline" disabled={busy} onClick={() => update({ isPaid: true }, "Đã ghi nhận tiền", `Đã nhận đủ ${formatPrice(order.total)} của đơn ${order.code}?`)}>Đã nhận tiền</button>
        )}
        {isPaid && (
          <button type="button" className="btn btn-outline" disabled={busy} onClick={() => update({ isPaid: false }, status === "cancelled" ? "Đã ghi nhận hoàn tiền" : "Đã bỏ ghi nhận tiền", status === "cancelled" ? "Đã hoàn tiền cho khách?" : "Bỏ ghi nhận đã nhận tiền?")}>
            {status === "cancelled" ? "Đã hoàn tiền" : "Bỏ “đã nhận tiền”"}
          </button>
        )}
        {canCancel && (
          <button type="button" className="text-link danger" disabled={busy} onClick={() => update({ status: "cancelled" }, "Đã hủy đơn và trả hàng về kho", `Hủy đơn ${order.code}? Không mở lại được.`)}>
            {status === "shipping" ? "Khách không nhận" : "Hủy đơn"}
          </button>
        )}
      </div>
    </section>
  );
}
