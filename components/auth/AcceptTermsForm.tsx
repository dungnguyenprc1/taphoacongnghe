"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { destinationFor, useAuth, type User } from "./AuthProvider";
import { TermsContent, useTerms } from "./Terms";

// Hiện khi điều khoản đổi phiên bản: phải đồng ý lại mới dùng tiếp được tài khoản.
export default function AcceptTermsForm() {
  const { user, loading, setUser, signOut } = useAuth();
  const router = useRouter();
  const { terms, error: termsError } = useTerms();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/dang-nhap");
    else if (!user.mustAcceptTerms) router.replace(destinationFor(user));
  }, [user, loading, router]);

  if (!user?.mustAcceptTerms) return <p className="empty">Đang tải…</p>;

  async function accept() {
    setBusy(true);
    setError("");
    try {
      setUser(await api<User>("/auth/accept-terms", { method: "POST", body: { termsVersion: terms!.version } }));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth-card auth-wide">
      <h1>Điều khoản đã được cập nhật</h1>
      <p>Chào {user.name}, vui lòng đọc và đồng ý để tiếp tục dùng tài khoản.</p>
      {(error || termsError) && <p className="alert alert-error" role="alert">{error || termsError}</p>}
      {terms && <TermsContent terms={terms} />}
      <div className="form-actions">
        <button className="btn btn-primary" disabled={!terms || busy} onClick={accept}>{busy ? "Đang lưu…" : "Đồng ý và tiếp tục"}</button>
        <button className="btn btn-outline" onClick={() => signOut().catch((e) => setError(errorMessage(e)))}>Đăng xuất</button>
      </div>
    </div>
  );
}
