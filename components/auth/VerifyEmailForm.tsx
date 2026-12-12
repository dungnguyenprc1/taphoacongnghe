"use client";

import { useEffect, useState } from "react";
import { api, ApiError, errorMessage } from "@/lib/api";
import { Field } from "../Field";
import { useAuth, type User } from "./AuthProvider";

export type Verification = {
  id: string;
  email: string;
  expiresInMinutes: number;
  resendAfterSeconds: number;
  devOtp?: string; // backend chỉ trả khi chạy dev và chưa cấu hình gửi email
};

// Bước 2 của đăng ký: nhập mã 6 số đã gửi về email. Đúng mã thì tài khoản mới được tạo.
export default function VerifyEmailForm({ verification, onChange, onRestart }: {
  verification: Verification;
  onChange: (v: Verification) => void; // vừa gửi lại mã
  onRestart: () => void; // quay lại form để sửa email
}) {
  const { setUser } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(verification.resendAfterSeconds);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  function fail(err: unknown) {
    setNotice("");
    setError(err instanceof ApiError ? err.fieldErrors().code ?? err.message : errorMessage(err));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) return setError("Nhập đủ 6 chữ số trong email");
    setBusy(true);
    setError("");
    try {
      const { user } = await api<{ user: User }>("/auth/verify-email", { method: "POST", body: { id: verification.id, code } });
      setUser(user); // RegisterForm tự chuyển trang
    } catch (err) {
      fail(err);
      setCode("");
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    setError("");
    try {
      const r = await api<{ verification: Verification }>("/auth/resend-otp", { method: "POST", body: { id: verification.id } });
      onChange(r.verification);
      setWait(r.verification.resendAfterSeconds);
      setCode("");
      setNotice("Đã gửi mã mới. Mã cũ không dùng được nữa.");
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Xác nhận email</h1>
      <p>Nhập mã 6 số đã gửi đến <b className="break">{verification.email}</b>. Mã có hiệu lực {verification.expiresInMinutes} phút. Không thấy thì xem cả mục Thư rác.</p>
      {notice && <p className="alert alert-ok" role="status">{notice}</p>}
      {verification.devOtp && <p className="alert alert-warn">Chế độ dev, chưa gửi email thật. Mã là <b>{verification.devOtp}</b></p>}
      <form onSubmit={submit} noValidate>
        <Field label="Mã xác nhận" name="code" className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus
          value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} error={error} />
        <button className="btn btn-primary btn-xl" disabled={busy}>{busy ? "Đang xử lý…" : "Xác nhận"}</button>
      </form>
      <div className="otp-actions">
        <button type="button" className="text-link" disabled={busy || wait > 0} onClick={resend}>
          {wait > 0 ? `Gửi lại mã sau ${wait}s` : "Gửi lại mã"}
        </button>
        <button type="button" className="text-link" onClick={onRestart}>Đổi email</button>
      </div>
    </div>
  );
}
