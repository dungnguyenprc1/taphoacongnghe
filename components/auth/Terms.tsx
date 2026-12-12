"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";

export type Terms = { version: string; title: string; sections: { heading: string; body: string[] }[] };

// Điều khoản do backend quản lý: đổi phiên bản ở đó thì mọi tài khoản phải đồng ý lại.
export function useTerms() {
  const [terms, setTerms] = useState<Terms | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Terms>("/auth/terms").then(setTerms, (e) => setError(errorMessage(e)));
  }, []);
  return { terms, error };
}

export function TermsContent({ terms }: { terms: Terms }) {
  return (
    <div className="terms-box" tabIndex={0} role="region" aria-label={terms.title}>
      {terms.sections.map((s) => (
        <section key={s.heading}>
          <h3>{s.heading}</h3>
          <ul>{s.body.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
