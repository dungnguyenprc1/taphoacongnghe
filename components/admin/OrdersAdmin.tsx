"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import OrdersTable from "../cart/OrdersTable";
import { STATUS_LABEL, type OrderPage } from "../cart/order";
import { useAdminAction } from "./useAdminAction";

export default function OrdersAdmin() {
  const { error, fail, canEdit } = useAdminAction();
  const [query, setQuery] = useState({ q: "", status: "", isPaid: "", page: 1 });
  const [data, setData] = useState<OrderPage | null>(null);

  useEffect(() => {
    let current = true; // bỏ kết quả về muộn của bộ lọc cũ
    const params = new URLSearchParams({ page: String(query.page), limit: "20" });
    for (const k of ["q", "status", "isPaid"] as const) if (query[k]) params.set(k, query[k]);
    api<OrderPage>(`/orders?${params}`).then((d) => current && setData(d), (e) => current && fail(e));
    return () => { current = false; };
  }, [query, fail]);

  return (
    <div data-clarity-mask="true">
      <div className="admin-bar">
        <form onSubmit={(e) => { e.preventDefault(); setQuery({ ...query, q: String(new FormData(e.currentTarget).get("q")).trim(), page: 1 }); }}>
          <input name="q" type="search" placeholder={canEdit ? "Mã đơn, tên, số điện thoại…" : "Mã đơn…"} aria-label="Tìm đơn hàng" />
          <button className="btn btn-outline">Tìm</button>
        </form>
        <select aria-label="Lọc theo trạng thái" value={query.status} onChange={(e) => setQuery({ ...query, status: e.target.value, page: 1 })}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select aria-label="Lọc theo thanh toán" value={query.isPaid} onChange={(e) => setQuery({ ...query, isPaid: e.target.value, page: 1 })}>
          <option value="">Đã trả và chưa trả</option>
          <option value="false">Chưa trả tiền</option>
          <option value="true">Đã trả tiền</option>
        </select>
      </div>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {!data ? !error && <p className="empty">Đang tải…</p> : !data.items.length ? <p className="empty">Không có đơn hàng phù hợp.</p> : (
        <OrdersTable data={data} base="/admin/don-hang" showCustomer onPage={(page) => setQuery({ ...query, page })} />
      )}
    </div>
  );
}
