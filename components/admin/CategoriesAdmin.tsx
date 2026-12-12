"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Field } from "../Field";
import { useAdminAction, type AdminCategory } from "./useAdminAction";

const emptyForm = { name: "", shortName: "", sortOrder: "100" };

export default function CategoriesAdmin() {
  const { notice, error, save, fail, canEdit } = useAdminAction();
  const [items, setItems] = useState<AdminCategory[] | null>(null);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const load = useCallback(() => api<AdminCategory[]>("/categories/manage/all").then(setItems, fail), [fail]);
  useEffect(() => { load(); }, [load]);

  function edit(c: AdminCategory | null) {
    setEditing(c);
    setErrors({});
    setForm(c ? { name: c.name, shortName: c.shortName ?? "", sortOrder: String(c.sortOrder) } : emptyForm);
  }

  // Trả về true nếu lưu được
  async function run(...args: Parameters<typeof save>) {
    setBusy(true);
    setErrors({});
    try {
      await save(...args);
      await load();
      return true;
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors());
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = { name: form.name, shortName: form.shortName, sortOrder: Number(form.sortOrder) };
    const ok = editing
      ? await run(`/categories/${editing.id}`, "PATCH", body, `Đã lưu danh mục “${form.name}”`)
      : await run("/categories", "POST", body, `Đã thêm danh mục “${form.name}”`);
    if (ok) edit(null);
  }

  async function remove(c: AdminCategory) {
    if (!confirm(`Xóa hẳn danh mục “${c.name}”? Không khôi phục được.`)) return;
    if (await run(`/categories/${c.id}`, "DELETE", undefined, `Đã xóa danh mục “${c.name}”`) && editing?.id === c.id) edit(null);
  }

  return (
    <>
      {canEdit && <form className="panel" onSubmit={submit} noValidate>
        <h2>{editing ? `Sửa danh mục “${editing.name}”` : "Thêm danh mục"}</h2>
        <div className="form-grid">
          <Field label="Tên danh mục" name="name" value={form.name} onChange={set} error={errors.name} placeholder="Pin & trạm sạc" />
          <Field label="Tên ngắn" name="shortName" value={form.shortName} onChange={set} error={errors.shortName} hint="Hiện trên menu. Bỏ trống thì dùng tên danh mục" />
          <Field label="Thứ tự" name="sortOrder" type="number" min={0} value={form.sortOrder} onChange={set} error={errors.sortOrder} hint="Số nhỏ hiện trước. Menu hiện 7 danh mục đầu" />
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" disabled={busy}>{editing ? "Lưu danh mục" : "Thêm danh mục"}</button>
          {editing && <button type="button" className="btn btn-outline" onClick={() => edit(null)}>Hủy</button>}
        </div>
      </form>}

      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {error && <p className="alert alert-error" role="alert">{error}</p>}

      {!items ? !error && <p className="empty">Đang tải…</p> : items.length === 0 ? <p className="empty">Chưa có danh mục nào.</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Thứ tự</th><th>Tên</th><th>Tên ngắn</th><th>Sản phẩm</th><th>Trạng thái</th>{canEdit && <th><span className="sr-only">Thao tác</span></th>}</tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>{c.sortOrder}</td>
                  <td><b>{c.name}</b></td>
                  <td>{c.shortName || "—"}</td>
                  <td>{c._count.products}</td>
                  <td><span className={c.isActive ? "pill pill-on" : "pill"}>{c.isActive ? "Đang hiện" : "Đang ẩn"}</span></td>
                  {canEdit && <td className="row-actions">
                    <button type="button" className="text-link" onClick={() => { edit(c); window.scrollTo({ top: 0 }); }}>Sửa</button>
                    <button type="button" className="text-link" disabled={busy}
                      onClick={() => run(`/categories/${c.id}`, "PATCH", { isActive: !c.isActive }, c.isActive ? `Đã ẩn “${c.name}” và sản phẩm bên trong` : `Đã hiện lại “${c.name}”`)}>
                      {c.isActive ? "Ẩn" : "Hiện"}
                    </button>
                    {/* Backend không cho xóa danh mục còn sản phẩm */}
                    {c._count.products === 0 && <button type="button" className="text-link danger" disabled={busy} onClick={() => remove(c)}>Xóa</button>}
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
