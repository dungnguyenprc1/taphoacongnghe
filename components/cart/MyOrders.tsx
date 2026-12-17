"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, errorMessage } from "@/lib/api";
import OrdersTable from "./OrdersTable";
import type { OrderPage } from "./order";

export default function MyOrders() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<OrderPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    api<OrderPage>(`/orders/me?page=${page}&limit=20`).then((d) => current && setData(d), (e) => current && setError(errorMessage(e)));
    return () => { current = false; };
  }, [page]);

  if (error) return <p className="alert alert-error" role="alert">{error}</p>;
  if (!data) return <p className="empty">Đang tải…</p>;
  if (!data.items.length) return <p className="empty">Bạn chưa có đơn hàng nào. <Link href="/#san-pham" className="text-link">Xem sản phẩm</Link></p>;
  return <OrdersTable data={data} base="/don-hang" onPage={setPage} />;
}
