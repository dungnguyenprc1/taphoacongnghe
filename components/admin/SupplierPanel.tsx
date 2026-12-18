"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatPrice } from "@/data/products";
import { formatDate, type OrderDetail } from "../cart/order";
import { Field } from "../Field";

type Supply = {
  items: {
    id: string; name: string; variant: string | null; quantity: number; shared: boolean;
    source: { url: string; warehouse: string; option: string; cost: number } | null;
  }[];
  estimate: { goods: number; ship: number; profit: number } | null;
  placed: { code: string; cost: number; createdAt: string; profit: number } | null;
};

const profitText = (n: number) => (n < 0 ? `Lỗ ${formatPrice(-n)}` : formatPrice(n));

function CopyButton({ text, children }: { text: string; children: React.ReactNode }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState(""), 2000);
  }
  return <button type="button" className="btn btn-outline" onClick={copy}>{state === "ok" ? "Đã chép" : state === "fail" ? "Không chép được" : children}</button>;
}

// Đặt lại đơn của khách trên DropBuy: mở đúng sản phẩm, chép địa chỉ, ghi lại mã đơn. Admin tự bấm đặt bên DropBuy.
export default function SupplierPanel({ order }: { order: OrderDetail }) {
  const [supply, setSupply] = useState<Supply | null>(null);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<{ code: string; cost: string } | null>(null); // null = không mở form
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Supply>(`/supplier/orders/${order.id}`).then((s) => { setSupply(s); setError(""); }, (e) => setError(errorMessage(e)));
  }, [order]);

  async function send(method: "PUT" | "DELETE", body?: unknown) {
    setBusy(true);
    setError("");
    try {
      setSupply(await api<Supply>(`/supplier/orders/${order.id}`, { method, body }));
      setForm(null);
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const found: Record<string, string> = {};
    if (!form.code.trim()) found.code = "Nhập mã đơn DropBuy";
    if (!/^\d+$/.test(form.cost) || Number(form.cost) === 0) found.cost = "Nhập số tiền, vd. 161500";
    setErrors(found);
    if (!Object.keys(found).length) void send("PUT", { code: form.code, cost: Number(form.cost) });
  }

  const { shippingAddress: a, status } = order;
  const address = [a.street, a.ward, a.city].filter(Boolean).join(", ");
  const cancelled = status === "cancelled";
  const openForm = () => {
    setErrors({});
    setForm(supply?.placed
      ? { code: supply.placed.code, cost: String(supply.placed.cost) }
      : { code: "", cost: supply?.estimate ? String(supply.estimate.goods + supply.estimate.ship) : "" });
  };

  return (
    <section className="panel">
      <h2>Đặt hàng DropBuy</h2>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {!supply ? !error && <p className="empty">Đang tải…</p> : (
        <>
          {supply.placed ? (
            <p className={`alert ${cancelled ? "alert-warn" : "alert-ok"}`}>
              Đã đặt DropBuy, mã <b>{supply.placed.code}</b>, lúc {formatDate(supply.placed.createdAt)}.
              {cancelled && " Đơn của khách đã hủy: nhớ hủy cả đơn bên DropBuy."}
            </p>
          ) : cancelled ? (
            <p className="alert alert-warn">Đơn đã hủy, đừng đặt hàng trên DropBuy.</p>
          ) : order.paymentMethod === "bank_transfer" && !order.isPaid && (
            <p className="alert alert-warn">Khách chọn chuyển khoản nhưng chưa trả tiền. Nhận đủ {formatPrice(order.total)} rồi hãy đặt.</p>
          )}

          <ul className="cart-lines">
            {supply.items.map((i) => (
              <li key={i.id} className="cart-line">
                <div className="cart-info">
                  <span>{i.name} × {i.quantity}</span>
                  {i.variant && <small>Khách chọn: {i.variant}</small>}
                  {i.source ? (
                    <>
                      <small>{[i.source.option && `Chọn trên DropBuy: ${i.source.option}`, i.source.warehouse && `Kho: ${i.source.warehouse}`, `Giá vốn: ${formatPrice(i.source.cost)}`].filter(Boolean).join(" · ")}</small>
                      {i.shared && <small className="field-error">Đang dùng nguồn chung: tự chọn đúng phân loại khách đặt và xem lại giá.</small>}
                    </>
                  ) : <small className="field-error">Chưa gắn nguồn. Vào <Link href="/admin" className="text-link">Sản phẩm</Link>, bấm “Nguồn”.</small>}
                </div>
                {i.source && !cancelled && <b className="nowrap"><a href={i.source.url} target="_blank" rel="noopener noreferrer" className="text-link">Mở DropBuy ↗</a></b>}
              </li>
            ))}
          </ul>

          {!cancelled && (
            <div className="form-actions">
              <CopyButton text={a.fullName}>Chép tên</CopyButton>
              <CopyButton text={a.phone}>Chép số điện thoại</CopyButton>
              <CopyButton text={address}>Chép địa chỉ</CopyButton>
              <CopyButton text={[a.fullName, a.phone, address, order.note && `Ghi chú: ${order.note}`].filter(Boolean).join("\n")}>Chép tất cả</CopyButton>
            </div>
          )}

          <dl className="totals">
            <div><dt>Khách trả</dt><dd>{formatPrice(order.total)}</dd></div>
            {supply.placed ? (
              <>
                <div><dt>Đã trả DropBuy</dt><dd>{formatPrice(supply.placed.cost)}</dd></div>
                {!cancelled && <div className="total"><dt>Lãi</dt><dd>{profitText(supply.placed.profit)}</dd></div>}
              </>
            ) : supply.estimate ? (
              <>
                <div><dt>Giá vốn</dt><dd>{formatPrice(supply.estimate.goods)}</dd></div>
                <div><dt>Ship ước tính</dt><dd>{formatPrice(supply.estimate.ship)}</dd></div>
                <div className="total"><dt>Lãi dự kiến</dt><dd>{profitText(supply.estimate.profit)}</dd></div>
              </>
            ) : <div><dt>Lãi dự kiến</dt><dd>Cần gắn nguồn cho đủ các món</dd></div>}
          </dl>

          {form ? (
            <form onSubmit={submit} noValidate>
              <div className="form-grid">
                <Field label="Mã đơn DropBuy" hint="Nhiều đơn thì cách nhau bằng dấu phẩy" value={form.code} error={errors.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                <Field label="Tổng đã trả DropBuy (đồng)" inputMode="numeric" hint="Gồm cả phí ship" value={form.cost} error={errors.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" disabled={busy}>{busy ? "Đang lưu…" : "Lưu mã đơn"}</button>
                <button type="button" className="btn btn-outline" onClick={() => setForm(null)}>Đóng</button>
              </div>
            </form>
          ) : (
            <div className="form-actions">
              {supply.placed ? (
                <>
                  <button type="button" className="text-link" disabled={busy} onClick={openForm}>Sửa mã đơn</button>
                  <button type="button" className="text-link danger" disabled={busy} onClick={() => confirm("Xóa mã đơn DropBuy? Việc này không hủy đơn bên DropBuy.") && send("DELETE")}>Xóa mã đơn</button>
                </>
              ) : !cancelled && <button type="button" className="btn btn-primary" onClick={openForm}>Đã đặt trên DropBuy</button>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
