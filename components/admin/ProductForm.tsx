"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import { conditionLabel, type Condition } from "@/data/products";
import { Field, Select, TextArea } from "../Field";
import type { AdminCategory } from "./useAdminAction";

export type AdminProduct = {
  id: string; slug: string; name: string; shortName: string | null; categoryId: string; category: { name: string };
  price: number; stock: number; images: string[]; warranty: string | null; features: string[]; note: string | null;
  description: string | null; preorder: string | null; badge: string | null; isActive: boolean; variants: unknown[] | null;
  brand: string | null; model: string | null; origin: string | null; specs: Record<string, string> | null;
  condition: Condition | null; responsibleParty: string | null; coGiayTo: boolean;
};

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

// "Công suất: 20W" mỗi dòng <-> { "Công suất": "20W" }. Trả null nếu có dòng sai mẫu.
function parseSpecs(s: string) {
  const out: Record<string, string> = {};
  for (const line of lines(s)) {
    const i = line.indexOf(":");
    const key = line.slice(0, i).trim(), value = line.slice(i + 1).trim();
    if (i < 1 || !key || !value) return null;
    out[key] = value;
  }
  return out;
}

function toForm(p: AdminProduct | null, categories: AdminCategory[]) {
  return {
    name: p?.name ?? "",
    shortName: p?.shortName ?? "",
    categoryId: p?.categoryId ?? categories[0]?.id ?? "",
    price: p ? String(p.price) : "",
    stock: p ? String(p.stock) : "1",
    warranty: p?.warranty ?? "",
    badge: p?.badge ?? "",
    brand: p?.brand ?? "",
    model: p?.model ?? "",
    origin: p?.origin ?? "",
    specs: Object.entries(p?.specs ?? {}).map(([k, v]) => `${k}: ${v}`).join("\n"),
    condition: p?.condition ?? "",
    responsibleParty: p?.responsibleParty ?? "",
    coGiayTo: p?.coGiayTo ? "true" : "false",
    preorder: p?.preorder ?? "",
    images: p?.images.join("\n") ?? "",
    features: p?.features.join("\n") ?? "",
    note: p?.note ?? "",
    description: p?.description ?? "",
  };
}

export default function ProductForm({ product, categories, onSave, onCancel }: {
  product: AdminProduct | null; // null = thêm mới
  categories: AdminCategory[];
  onSave: (body: Record<string, unknown>) => Promise<void>; // ném ApiError khi backend từ chối
  onCancel: () => void;
}) {
  const [form, setForm] = useState(() => toForm(product, categories));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const bind = (name: keyof typeof form) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [name]: e.target.value }),
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!form.name.trim()) found.name = "Vui lòng nhập tên sản phẩm";
    if (!form.categoryId) found.categoryId = "Vui lòng chọn danh mục";
    if (!/^\d+$/.test(form.price) || Number(form.price) === 0) found.price = "Nhập giá bán bằng số, vd. 250000";
    if (!/^\d+$/.test(form.stock)) found.stock = "Nhập số lượng, 0 là hết hàng";
    const specs = parseSpecs(form.specs);
    if (!specs) found.specs = "Mỗi dòng viết theo mẫu Tên: giá trị, vd. Công suất: 20W";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await onSave({ ...form, price: Number(form.price), stock: Number(form.stock), images: lines(form.images), features: lines(form.features), specs, condition: form.condition || null, coGiayTo: form.coGiayTo === "true" });
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>{product ? `Sửa “${product.name}”` : "Thêm sản phẩm"}</h2>
      {!!product?.variants?.length && (
        <p className="alert alert-warn">Sản phẩm này có phân loại (màu, loại…). Form này không sửa được phân loại; nếu phân loại có giá riêng thì web hiện giá đó, không hiện giá bán bên dưới.</p>
      )}
      <div className="form-grid">
        <Field label="Tên sản phẩm" {...bind("name")} />
        <Field label="Tên ngắn" hint="Dùng cho tiêu đề trang. Bỏ trống thì dùng tên sản phẩm" {...bind("shortName")} />
        <Select label="Danh mục" {...bind("categoryId")}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.isActive ? "" : " (đang ẩn)"}</option>)}
        </Select>
        <Field label="Giá bán (đồng)" inputMode="numeric" hint="Ai cũng xem được. Không nhập giá nhập hàng" {...bind("price")} />
        <Field label="Số lượng còn" inputMode="numeric" hint="0 là hết hàng" {...bind("stock")} />
        <Field label="Bảo hành" placeholder="12 tháng" {...bind("warranty")} />
        <Field label="Hãng" hint="Các ô từ Hãng đến Thông số: chỉ điền khi biết chắc, bỏ trống thì web ẩn" {...bind("brand")} />
        <Field label="Model" {...bind("model")} />
        <Field label="Xuất xứ" placeholder="Nước sản xuất ghi trên hộp, tem" {...bind("origin")} />
        <Select label="Tình trạng hàng" {...bind("condition")}>
          <option value="">Chưa rõ</option>
          {Object.entries(conditionLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Field label="Đơn vị chịu trách nhiệm" placeholder="Tên nhà sản xuất hoặc nhập khẩu" {...bind("responsibleParty")} />
        <Select label="Giấy tờ chính hãng" hint="Chọn Có thì web hiện nhãn “Chính hãng”" {...bind("coGiayTo")}>
          <option value="false">Không có</option>
          <option value="true">Có giấy tờ</option>
        </Select>
        <Field label="Nhãn trên ảnh" placeholder="Mới, Bán chạy…" {...bind("badge")} />
        <Field label="Hàng order" placeholder="Hàng về 20/12" hint="Chỉ điền nếu là hàng đặt trước" {...bind("preorder")} />
      </div>
      <TextArea label="Ảnh" rows={3} placeholder={"https://…/anh-chinh.jpg\n/images/ten-anh.jpg"} hint="Mỗi dòng một ảnh, dòng đầu là ảnh chính. Dán link ảnh, hoặc đường dẫn ảnh có sẵn trong public/images" {...bind("images")} />
      <TextArea label="Đặc điểm nổi bật" rows={4} hint="Mỗi dòng một đặc điểm" {...bind("features")} />
      <TextArea label="Thông số" rows={4} placeholder={"Công suất: 20W\nCổng ra: 1 USB-C"} hint="Mỗi dòng một thông số, theo mẫu Tên: giá trị" {...bind("specs")} />
      <TextArea label="Lưu ý cho khách" rows={2} {...bind("note")} />
      <TextArea label="Mô tả chi tiết" rows={6} hint="Mỗi dòng một đoạn, dòng kết thúc bằng dấu : là tiêu đề nhỏ. Bỏ trống thì web tự ghép từ đặc điểm" {...bind("description")} />
      <div className="form-actions">
        <button className="btn btn-primary" disabled={busy}>{busy ? "Đang lưu…" : product ? "Lưu sản phẩm" : "Thêm sản phẩm"}</button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Hủy</button>
      </div>
    </form>
  );
}
