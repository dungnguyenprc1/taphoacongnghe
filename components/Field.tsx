"use client";

import { useId } from "react";

type Extra = { label: string; error?: string; hint?: string };

// Nhãn + ô nhập + dòng báo lỗi (hoặc gợi ý).
function Wrap({ id, label, error, hint, children }: Extra & { id: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="field-error" id={`${id}-note`}>{error}</p> : hint && <p className="field-hint" id={`${id}-note`}>{hint}</p>}
    </div>
  );
}

export function Field({ label, error, hint, ...input }: Extra & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Wrap {...{ id, label, error, hint }}>
      <input id={id} aria-invalid={!!error} aria-describedby={`${id}-note`} {...input} />
    </Wrap>
  );
}

export function TextArea({ label, error, hint, ...input }: Extra & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Wrap {...{ id, label, error, hint }}>
      <textarea id={id} aria-invalid={!!error} aria-describedby={`${id}-note`} {...input} />
    </Wrap>
  );
}

export function Select({ label, error, hint, children, ...input }: Extra & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrap {...{ id, label, error, hint }}>
      <select id={id} aria-invalid={!!error} aria-describedby={`${id}-note`} {...input}>{children}</select>
    </Wrap>
  );
}
