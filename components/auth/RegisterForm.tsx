"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api";
import { Field } from "../Field";
import { destinationFor, useAuth, type User } from "./AuthProvider";
import { TermsContent, useTerms } from "./Terms";
import VerifyEmailForm, { type Verification } from "./VerifyEmailForm";

// Giữ bước nhập mã khi trang bị tải lại: trên điện thoại, mở app email xem mã rồi quay về hay bị tải lại trang.
const STORE_KEY = "dang-ky-cho-xac-nhan";

// Tự đăng ký luôn là khách hàng (customer). Quyền admin chỉ do admin khác cấp, backend không nhận role từ form.
export default function RegisterForm() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const { terms, error: termsError } = useTerms();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [accepted, setAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [verification, setVerification] = useState<Verification | null>(null);
  const set = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    if (!user) return;
    sessionStorage.removeItem(STORE_KEY);
    router.replace(destinationFor(user));
  }, [user, router]);

  useEffect(() => {
    try {
      setVerification(JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null"));
    } catch {
      sessionStorage.removeItem(STORE_KEY);
    }
  }, []);

  function keep(v: Verification | null) {
    setVerification(v);
    if (v) sessionStorage.setItem(STORE_KEY, JSON.stringify(v));
    else sessionStorage.removeItem(STORE_KEY);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!terms) return;
    if (form.password !== form.confirm) return setErrors({ confirm: "Mật khẩu nhập lại không khớp" });
    if (!accepted) return setErrors({ acceptTerms: "Bạn cần đồng ý điều khoản để tạo tài khoản" });
    setBusy(true);
    setErrors({});
    try {
      const res = await api<{ user?: User; verification?: Verification }>("/auth/register", {
        method: "POST",
        body: {
          name: form.name, email: form.email, password: form.password, phone: form.phone || undefined,
          acceptTerms: true, termsVersion: terms.version,
        },
      });
      // Backend tắt xác nhận email (EMAIL_VERIFICATION) thì trả luôn user
      if (res.verification) keep(res.verification);
      else if (res.user) setUser(res.user);
    } catch (err) {
      const fields = err instanceof ApiError ? err.fieldErrors() : {};
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  if (verification) return <VerifyEmailForm verification={verification} onChange={keep} onRestart={() => keep(null)} />;

  return (
    <div className="auth-card">
      <h1>Tạo tài khoản</h1>
      {(errors.form || termsError) && <p className="alert alert-error" role="alert">{errors.form || termsError}</p>}
      <form onSubmit={submit} noValidate>
        <Field label="Họ tên" name="name" autoComplete="name" value={form.name} onChange={set} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={set} error={errors.email} hint="Mã xác nhận sẽ gửi về email này" />
        <Field label="Số điện thoại (không bắt buộc)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set} error={errors.phone} />
        <Field label="Mật khẩu" name="password" type="password" autoComplete="new-password" value={form.password} onChange={set} error={errors.password} hint="Ít nhất 8 ký tự, gồm cả chữ và số" />
        <Field label="Nhập lại mật khẩu" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={set} error={errors.confirm} />
        <label className="check">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} disabled={!terms} />
          <span>Tôi đã đọc và đồng ý {terms?.title ?? "điều khoản"}</span>
        </label>
        {errors.acceptTerms && <p className="field-error">{errors.acceptTerms}</p>}
        {terms && (
          <button type="button" className="text-link" aria-expanded={showTerms} onClick={() => setShowTerms(!showTerms)}>
            {showTerms ? "Ẩn điều khoản" : "Xem điều khoản"}
          </button>
        )}
        {terms && showTerms && <TermsContent terms={terms} />}
        <button className="btn btn-primary btn-xl" disabled={busy || !terms}>{busy ? "Đang gửi mã…" : "Tiếp tục"}</button>
      </form>
      <p className="auth-alt">Đã có tài khoản? <Link href="/dang-nhap">Đăng nhập</Link></p>
    </div>
  );
}
