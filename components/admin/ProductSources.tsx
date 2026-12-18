"use client";

import { useEffect, useState } from "react";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatPrice, type VariantGroup } from "@/data/products";
import { Field } from "../Field";
import type { AdminProduct } from "./ProductForm";

type Source = { variant: string; url: string; warehouse: string; option: string; cost: number; shipFee: number };
type Row = { variant: string; price: number; url: string; warehouse: string; option: string; cost: string; shipFee: string };

const SHIP_FEE = 25000; // phí ship DropBuy thường gặp cho hàng dưới 1kg
const isNumber = (s: string) => /^\d+$/.test(s);
const isEmpty = (r: Row) => !r.url.trim() && !r.cost.trim();

// Mọi cách chọn phân loại, viết giống backend ghi trong đơn hàng: "Màu sắc: Đen, Loại: 2 đèn"
function combinations(p: AdminProduct) {
  const groups = (p.variants ?? []) as VariantGroup[];
  let list: { parts: string[]; price?: number }[] = [{ parts: [] }];
  for (const g of groups) {
    list = list.flatMap((c) => g.options.map((o) => ({ parts: [...c.parts, `${g.name}: ${o.label}`], price: c.price || o.price })));
  }
  return list.filter((c) => c.parts.length).map((c) => ({ variant: c.parts.join(", "), price: c.price || p.price }));
}

function toRows(p: AdminProduct, sources: Source[]): Row[] {
  return [{ variant: "", price: p.price }, ...combinations(p)].map((c) => {
    const s = sources.find((x) => x.variant === c.variant);
    return {
      ...c,
      url: s?.url ?? "",
      warehouse: s?.warehouse ?? "",
      option: s?.option ?? "",
      cost: s ? String(s.cost) : "",
      shipFee: String(s?.shipFee ?? SHIP_FEE),
    };
  });
}

// Nơi nhập hàng và giá vốn của một sản phẩm. Chỉ admin xem được, không đưa ra web bán hàng.
export default function ProductSources({ product, onDone, onCancel }: {
  product: AdminProduct; onDone: (message: string) => void; onCancel: () => void;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Source[]>(`/supplier/products/${product.id}`).then((s) => setRows(toRows(product, s)), (e) => setError(errorMessage(e)));
  }, [product]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rows) return;
    const found: Record<string, string> = {};
    rows.forEach((r, i) => {
      if (isEmpty(r)) return;
      if (!/^https:\/\/(www\.)?dropbuy\.vn\//.test(r.url.trim())) found[`${i}.url`] = "Dán link dạng https://dropbuy.vn/...";
      if (!isNumber(r.cost) || Number(r.cost) === 0) found[`${i}.cost`] = "Nhập giá vốn bằng số, vd. 136500";
      if (!isNumber(r.shipFee)) found[`${i}.shipFee`] = "Nhập phí ship bằng số";
    });
    setErrors(found);
    setError(Object.keys(found).length ? "Có ô chưa đúng, vui lòng xem lại" : "");
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const sources = rows.filter((r) => !isEmpty(r)).map(({ price: _price, ...r }) => ({ ...r, cost: Number(r.cost), shipFee: Number(r.shipFee) }));
      await api(`/supplier/products/${product.id}`, { method: "PUT", body: { sources } });
      onDone(`Đã lưu nguồn hàng của “${product.name}”`);
    } catch (err) {
      setError((err instanceof ApiError && err.fieldErrors().sources) || errorMessage(err));
      setBusy(false);
    }
  }

  function fields(r: Row, i: number) {
    const bind = (name: "url" | "warehouse" | "option" | "cost" | "shipFee") => ({
      value: r[name],
      error: errors[`${i}.${name}`],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setRows((all) => all!.map((x, n) => (n === i ? { ...x, [name]: e.target.value } : x))),
    });
    const profit = isNumber(r.cost) && isNumber(r.shipFee) ? r.price - Number(r.cost) - Number(r.shipFee) : null;
    return (
      <>
        <div className="form-grid">
          <Field label="Link DropBuy" type="url" placeholder="https://dropbuy.vn/…_p12345" {...bind("url")} />
          <Field label="Kho" hint="Cùng tên kho thì tính ship một lần" {...bind("warehouse")} />
          <Field label="Phân loại trên DropBuy" placeholder="X6 Max - 2 Đèn" {...bind("option")} />
          <Field label="Giá vốn (đồng)" inputMode="numeric" {...bind("cost")} />
          <Field label="Phí ship ước tính (đồng)" inputMode="numeric" hint="Thường 25000, trên 1kg khoảng 40000" {...bind("shipFee")} />
        </div>
        {profit !== null && <p className={profit > 0 ? "field-hint" : "field-error"}>Bán {formatPrice(r.price)}, {profit > 0 ? "lãi" : "lỗ"} dự kiến {formatPrice(Math.abs(profit))} mỗi đơn một cái.</p>}
      </>
    );
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>Nguồn DropBuy của “{product.name}”</h2>
      <p className="field-hint">Chỉ quản trị viên xem được, không hiện trên web bán hàng.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {!rows ? !error && <p className="empty">Đang tải…</p> : (
        <>
          {rows.length > 1 && <h3>Dùng chung cho mọi phân loại</h3>}
          {fields(rows[0], 0)}
          {rows.length > 1 && (
            <>
              <h3>Riêng từng phân loại</h3>
              <p className="field-hint">Điền khi phân loại có link, kho hoặc giá vốn khác. Bỏ trống thì lấy nguồn dùng chung.</p>
              {rows.slice(1).map((r, n) => (
                <details key={r.variant} className="source-row" open={!isEmpty(r) || undefined}>
                  <summary>{r.variant}</summary>
                  {fields(r, n + 1)}
                </details>
              ))}
            </>
          )}
        </>
      )}
      <div className="form-actions">
        <button className="btn btn-primary" disabled={busy || !rows}>{busy ? "Đang lưu…" : "Lưu nguồn hàng"}</button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Hủy</button>
      </div>
    </form>
  );
}
