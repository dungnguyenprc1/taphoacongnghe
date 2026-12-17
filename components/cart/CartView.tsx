"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatPrice } from "@/data/products";
import { cartKey, clearCart, MAX_QUANTITY, removeFromCart, setQuantity, useCart, type CartItem } from "@/lib/cart";
import { Field, TextArea } from "../Field";
import { feeText, METHOD_LABEL, type Order, type PaymentMethod } from "./order";

type Line = CartItem & { name: string; variant: string | null; price: number; image: string | null; preorder: string | null; problem: string | null };
type Quote = { lines: Line[]; subtotal: number; shippingFee: number; total: number; canOrder: boolean; paymentMethods: PaymentMethod[] };

const emptyForm = { fullName: "", phone: "", street: "", ward: "", city: "", note: "" };

export default function CartView() {
  const cart = useCart();
  const router = useRouter();
  const [quote, setQuote] = useState<{ cart: CartItem[]; data: Quote } | null>(null);
  const [version, setVersion] = useState(0); // tăng lên để hỏi lại giá
  const [form, setForm] = useState(emptyForm);
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "", form: "" }); // sửa ô nào thì bỏ lỗi của ô đó
  };

  useEffect(() => {
    if (!cart.length) return;
    let current = true; // bỏ kết quả về muộn của giỏ cũ
    // Chờ một chút để bấm +/- liên tục chỉ hỏi giá một lần
    const timer = setTimeout(() => {
      api<Quote>("/orders/quote", { method: "POST", body: { items: cart } }).then(
        (data) => { if (current) { setQuote({ cart, data }); setLoadError(""); } },
        (e) => current && setLoadError(errorMessage(e)),
      );
    }, quote ? 250 : 0);
    return () => { current = false; clearTimeout(timer); };
    // quote chỉ dùng để biết có phải lần đầu không
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, version]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!quote || busy) return;
    setBusy(true);
    setErrors({});
    const { note, ...shippingAddress } = form;
    try {
      const order = await api<Order>("/orders", {
        method: "POST",
        body: { items: cart, total: quote.data.total, shippingAddress, note: note || undefined, paymentMethod: method },
      });
      router.push(`/don-hang/${order.id}`);
      clearCart();
    } catch (err) {
      const fields = err instanceof ApiError ? err.fieldErrors("shippingAddress") : {};
      setErrors(Object.keys(fields).length ? { ...fields, form: "Vui lòng kiểm tra lại các ô báo đỏ" } : { form: errorMessage(err) });
      // Giá hoặc kho vừa đổi: tải lại giỏ để khách xem rồi tự bấm đặt lại
      if (err instanceof ApiError && err.code === "CART_CHANGED") setVersion((v) => v + 1);
      setBusy(false);
    }
  }

  // busy: đơn vừa đặt xong, đang chuyển sang trang đơn hàng
  if (!cart.length) {
    return busy ? <p className="empty">Đang mở đơn hàng…</p> : <p className="empty">Giỏ hàng đang trống. <Link href="/#san-pham" className="text-link">Xem sản phẩm</Link></p>;
  }
  if (!quote) {
    return loadError ? (
      <p className="alert alert-error" role="alert">{loadError} <button type="button" className="text-link" onClick={() => setVersion((v) => v + 1)}>Thử lại</button></p>
    ) : <p className="empty">Đang tải giỏ hàng…</p>;
  }

  const { data } = quote;
  const fresh = quote.cart === cart && !loadError; // false trong lúc chờ giá mới
  const byKey = new Map(data.lines.map((l) => [cartKey(l), l]));

  return (
    <div className="checkout">
      <section className="panel">
        <h2>Sản phẩm</h2>
        <ul className="cart-lines">
          {cart.map((item) => {
            const key = cartKey(item);
            const line = byKey.get(key);
            const name = line?.name ?? item.slug;
            return (
              <li key={key} className="cart-line">
                {line?.image ? <img src={line.image} alt="" className="cart-img" /> : <span className="cart-img" />}
                <div className="cart-info">
                  <Link href={`/san-pham/${item.slug}`}>{name}</Link>
                  {line?.variant && <small>{line.variant}</small>}
                  {line?.preorder && <small>Hàng order: {line.preorder}</small>}
                  {line?.problem && <small className="field-error">{line.problem}</small>}
                  <div className="cart-controls">
                    <div className="qty">
                      <button type="button" aria-label={`Bớt ${name}`} disabled={busy || item.quantity <= 1} onClick={() => setQuantity(key, item.quantity - 1)}>−</button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button type="button" aria-label={`Thêm ${name}`} disabled={busy || item.quantity >= MAX_QUANTITY} onClick={() => setQuantity(key, item.quantity + 1)}>+</button>
                    </div>
                    <button type="button" className="text-link danger" disabled={busy} onClick={() => removeFromCart(key)}>Xóa</button>
                  </div>
                </div>
                <b className="nowrap">{line ? formatPrice(line.price * item.quantity) : "…"}</b>
              </li>
            );
          })}
        </ul>
      </section>

      <form className="panel" onSubmit={submit} noValidate>
        <h2>Giao hàng</h2>
        <div className="checkout-fields">
          <Field label="Họ tên" name="fullName" autoComplete="name" value={form.fullName} onChange={set} error={errors.fullName} />
          <Field label="Số điện thoại" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set} error={errors.phone} />
          <Field label="Số nhà, tên đường" name="street" autoComplete="street-address" value={form.street} onChange={set} error={errors.street} />
          <Field label="Phường / xã" name="ward" autoComplete="address-level3" value={form.ward} onChange={set} error={errors.ward} />
          <Field label="Tỉnh / thành phố" name="city" autoComplete="address-level1" value={form.city} onChange={set} error={errors.city} />
          <TextArea label="Ghi chú (không bắt buộc)" name="note" rows={2} maxLength={500} value={form.note} onChange={set} error={errors.note} />
        </div>

        <fieldset className="pay-methods">
          <legend>Thanh toán</legend>
          {data.paymentMethods.map((m) => (
            <label key={m}>
              <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} /> {METHOD_LABEL[m]}
            </label>
          ))}
          {method === "bank_transfer" && <p className="field-hint">Mã QR hiện ngay sau khi bạn bấm Đặt hàng.</p>}
        </fieldset>

        <dl className="totals">
          <div><dt>Tiền hàng</dt><dd>{fresh ? formatPrice(data.subtotal) : "…"}</dd></div>
          <div><dt>Phí ship</dt><dd>{feeText(data.shippingFee)}</dd></div>
          <div className="total"><dt>Tổng cộng</dt><dd>{fresh ? formatPrice(data.total) : "…"}</dd></div>
        </dl>
        {(errors.form || loadError) && <p className="alert alert-error" role="alert">{errors.form || loadError}</p>}
        {fresh && !data.canOrder && <p className="alert alert-warn">Có sản phẩm chưa đặt được, vui lòng sửa hoặc xóa khỏi giỏ.</p>}
        <button className="btn btn-primary btn-xl" disabled={busy || !fresh || !data.canOrder}>{busy ? "Đang đặt hàng…" : "Đặt hàng"}</button>
      </form>
    </div>
  );
}
