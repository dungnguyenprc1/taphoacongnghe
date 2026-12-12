"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api";
import { Field } from "../Field";
import { destinationFor, useAuth, type User } from "./AuthProvider";

export default function LoginForm() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  // Chạy cả khi vừa đăng nhập xong lẫn khi người đã đăng nhập mở lại trang này.
  useEffect(() => {
    if (user) router.replace(destinationFor(user));
  }, [user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { user } = await api<{ user: User }>("/auth/login", { method: "POST", body: form });
      setUser(user);
    } catch (err) {
      const fields = err instanceof ApiError ? err.fieldErrors() : {};
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(err) });
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Đăng nhập</h1>
      {errors.form && <p className="alert alert-error" role="alert">{errors.form}</p>}
      <form onSubmit={submit} noValidate>
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={set} error={errors.email} />
        <Field label="Mật khẩu" name="password" type="password" autoComplete="current-password" value={form.password} onChange={set} error={errors.password} />
        <button className="btn btn-primary btn-xl" disabled={busy}>{busy ? "Đang đăng nhập…" : "Đăng nhập"}</button>
      </form>
      <p className="auth-alt">Chưa có tài khoản? <Link href="/dang-ky">Đăng ký</Link></p>
    </div>
  );
}
