import Link from "next/link";
import type { ReactNode } from "react";

// Bộ đọc Markdown nhỏ cho bài viết (đủ dùng, không cần thư viện):
// ## / ### tiêu đề, đoạn văn, danh sách "- " và "1. ", trích dẫn "> ", **đậm**, [chữ](link).
// Dựng thành phần tử React nên không chèn HTML thô. Chữ [CẦN KIỂM TRA] được tô vàng để dễ thấy.

function inline(text: string, key = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\[(CẦN KIỂM TRA[^\]]*)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], k)}</strong>);
    else if (m[4] !== undefined) out.push(<mark key={k}>[{m[4]}]</mark>);
    else {
      const href = m[3];
      out.push(
        href.startsWith("/")
          ? <Link key={k} href={href}>{m[2]}</Link>
          : <a key={k} href={href} target="_blank" rel="noopener noreferrer">{m[2]}</a>,
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Markdown({ source }: { source: string }) {
  const blocks = source.split(/\r?\n\s*\r?\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split(/\r?\n/);
        const k = String(i);
        if (b.startsWith("### ")) return <h3 key={k}>{inline(b.slice(4), k)}</h3>;
        if (b.startsWith("## ")) return <h2 key={k}>{inline(b.slice(3), k)}</h2>;
        if (lines.every((l) => /^[-*] /.test(l)))
          return <ul key={k}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2), `${k}-${j}`)}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l)))
          return <ol key={k}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""), `${k}-${j}`)}</li>)}</ol>;
        if (lines.every((l) => l.startsWith(">")))
          return <p key={k} className="policy-alert">{inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "), k)}</p>;
        return <p key={k}>{inline(lines.join(" "), k)}</p>;
      })}
    </>
  );
}
