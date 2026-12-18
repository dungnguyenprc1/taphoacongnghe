"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatPrice } from "@/data/products";
import ProductSources from "./ProductSources";
import ProductForm, { type AdminProduct } from "./ProductForm";
import { useAdminAction, type AdminCategory } from "./useAdminAction";

type Page = { items: AdminProduct[]; pagination: { page: number; total: number; totalPages: number } };

export default function ProductsAdmin() {
  const { notice, error, save, fail, canEdit } = useAdminAction();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [query, setQuery] = useState({ q: "", categoryId: "", page: 1 });
  const [data, setData] = useState<Page | null>(null);
  const [form, setForm] = useState<{ product: AdminProduct | null } | null>(null); // null = đang xem danh sách
  const [sourceOf, setSourceOf] = useState<AdminProduct | null>(null); // đang sửa nguồn DropBuy của sản phẩm này
  const [sourceNotice, setSourceNotice] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(query.page), limit: "20" });
    if (query.q) params.set("q", query.q);
    if (query.categoryId) params.set("categoryId", query.categoryId);
    return api<Page>(`/products/manage/all?${params}`);
  }, [query]);

  useEffect(() => {
    let current = true; // bỏ kết quả về muộn của bộ lọc cũ
    load().then((d) => current && setData(d), (e) => current && fail(e));
    return () => { current = false; };
  }, [load, fail]);

  useEffect(() => {
    api<AdminCategory[]>("/categories/manage/all").then(setCategories, fail);
  }, [fail]);

  const reload = () => load().then(setData, fail);

  async function submit(body: Record<string, unknown>) {
    const p = form?.product;
    if (p) await save(`/products/${p.id}`, "PATCH", body, `Đã lưu “${body.name}”`);
    else await save("/products", "POST", body, `Đã thêm “${body.name}”`);
    setForm(null);
    window.scrollTo({ top: 0 }); // để thấy thông báo đã lưu
    await reload();
  }

  async function toggle(p: AdminProduct) {
    setSourceNotice("");
    try {
      await save(`/products/${p.id}`, "PATCH", { isActive: !p.isActive }, p.isActive ? `Đã ẩn “${p.name}”` : `Đã hiện lại “${p.name}”`);
      await reload();
    } catch {
      /* save đã hiện lỗi */
    }
  }

  const messages = (
    <>
      {(sourceNotice || notice) && <p className="alert alert-ok" role="status">{sourceNotice || notice}</p>}
      {error && <p className="alert alert-error" role="alert">{error}</p>}
    </>
  );

  if (form) {
    return (
      <>
        <ProductForm product={form.product} categories={categories} onSave={submit} onCancel={() => setForm(null)} />
        {error && messages}
      </>
    );
  }

  if (sourceOf) {
    const done = (message: string) => { setSourceNotice(message); setSourceOf(null); window.scrollTo({ top: 0 }); };
    return <ProductSources product={sourceOf} onDone={done} onCancel={() => setSourceOf(null)} />;
  }

  return (
    <>
      <div className="admin-bar">
        <form onSubmit={(e) => { e.preventDefault(); setQuery({ ...query, q: String(new FormData(e.currentTarget).get("q")).trim(), page: 1 }); }}>
          <input name="q" type="search" placeholder="Tìm sản phẩm…" aria-label="Tìm sản phẩm" defaultValue={query.q} />
          <button className="btn btn-outline">Tìm</button>
        </form>
        <select aria-label="Lọc theo danh mục" value={query.categoryId} onChange={(e) => setQuery({ ...query, categoryId: e.target.value, page: 1 })}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {canEdit && <button type="button" className="btn btn-primary" disabled={!categories.length} onClick={() => { setSourceNotice(""); setForm({ product: null }); }}>Thêm sản phẩm</button>}
      </div>
      {messages}
      {!data ? !error && <p className="empty">Đang tải…</p> : data.items.length === 0 ? <p className="empty">Không có sản phẩm phù hợp.</p> : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Ảnh</th><th>Tên</th><th>Danh mục</th><th>Giá bán</th><th>Còn</th><th>Trạng thái</th>{canEdit && <th><span className="sr-only">Thao tác</span></th>}</tr></thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id}>
                    <td>{p.images[0] ? <img src={p.images[0]} alt="" className="table-img" loading="lazy" /> : "—"}</td>
                    <td className="cell-name">{p.name}</td>
                    <td>{p.category.name}</td>
                    <td className="nowrap">{formatPrice(p.price)}</td>
                    <td>{p.stock}</td>
                    <td><span className={p.isActive ? "pill pill-on" : "pill"}>{p.isActive ? "Đang hiện" : "Đang ẩn"}</span></td>
                    {canEdit && <td className="row-actions">
                      <button type="button" className="text-link" disabled={!categories.length} onClick={() => { setSourceNotice(""); setForm({ product: p }); window.scrollTo({ top: 0 }); }}>Sửa</button>
                      <button type="button" className="text-link" onClick={() => { setSourceNotice(""); setSourceOf(p); window.scrollTo({ top: 0 }); }}>Nguồn</button>
                      <button type="button" className="text-link" onClick={() => toggle(p)}>{p.isActive ? "Ẩn" : "Hiện"}</button>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <span>{data.pagination.total} sản phẩm</span>
            {data.pagination.totalPages > 1 && (
              <span>
                <button type="button" className="text-link" disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>‹ Trước</button>
                {" "}Trang {data.pagination.page}/{data.pagination.totalPages}{" "}
                <button type="button" className="text-link" disabled={query.page >= data.pagination.totalPages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Sau ›</button>
              </span>
            )}
          </div>
        </>
      )}
    </>
  );
}
