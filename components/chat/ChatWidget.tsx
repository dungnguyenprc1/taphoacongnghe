"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { Chat } from "../Icons";

type Turn = { role: "user" | "assistant"; content: string };

const STORAGE = "dtgk_chat"; // giữ cuộc trò chuyện khi khách chuyển trang, mất khi đóng tab
const GREETING = "Chào bạn! Shop có thể tư vấn sạc dự phòng, củ sạc, cáp, mic... Bạn đang tìm sản phẩm cho thiết bị nào?";
const SUGGESTIONS = ["Pin dự phòng sạc được laptop", "Củ sạc nhanh cho iPhone", "Mic không dây quay TikTok"];

// Link sản phẩm (/san-pham/...) mở ngay trong web, link khác mở tab mới
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+[^\s).,]|\/san-pham\/[a-z0-9-]+)/g);
  return parts.map((part, i) =>
    i % 2 === 0 ? (
      <Fragment key={i}>{part}</Fragment>
    ) : part.startsWith("/") ? (
      <Link key={i} href={part}>{part}</Link>
    ) : (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
    ),
  );
}

export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE) || "[]");
      if (Array.isArray(saved)) setTurns(saved);
    } catch {
      /* dữ liệu cũ hỏng thì bỏ */
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORAGE, JSON.stringify(turns));
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [turns, busy, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const next: Turn[] = [...turns, { role: "user", content: question.slice(0, 1000) }];
    setTurns(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      // Chỉ gửi các lượt gần nhất, bắt đầu bằng câu của khách
      let recent = next.slice(-19);
      if (recent[0]?.role === "assistant") recent = recent.slice(1);
      const { reply } = await api<{ reply: string }>("/chat", { method: "POST", body: { messages: recent } });
      setTurns([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      setTurns(turns); // bỏ câu chưa được trả lời, trả lại chữ vào ô để khách gửi lại
      setInput(question);
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setTurns([]);
    setError("");
    inputRef.current?.focus();
  }

  return (
    <>
      {!open && (
        <button type="button" className="chat-fab" onClick={() => setOpen(true)} aria-label="Mở trợ lý tư vấn">
          <Chat size={22} /> <span>Hỏi shop</span>
        </button>
      )}
      {open && (
        <section className="chat-panel" role="dialog" aria-label="Trợ lý tư vấn" data-clarity-mask="true">
          <header className="chat-head">
            <div>
              <b>Trợ lý tư vấn</b>
              <small>Trả lời tự động bằng AI, có thể chưa chính xác</small>
            </div>
            {turns.length > 0 && (
              <button type="button" className="chat-head-btn" onClick={restart} disabled={busy}>Bắt đầu lại</button>
            )}
            <button type="button" className="chat-head-btn chat-close" onClick={() => setOpen(false)} aria-label="Đóng">×</button>
          </header>

          <div className="chat-list" ref={listRef} aria-live="polite">
            <p className="chat-msg chat-bot">{GREETING}</p>
            {turns.length === 0 && (
              <div className="chat-suggest">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}>{s}</button>
                ))}
              </div>
            )}
            {turns.map((t, i) => (
              <p key={i} className={`chat-msg ${t.role === "user" ? "chat-me" : "chat-bot"}`}>
                {t.role === "assistant" ? <Linkified text={t.content} /> : t.content}
              </p>
            ))}
            {busy && <p className="chat-msg chat-bot chat-typing" aria-label="Đang trả lời"><span /><span /><span /></p>}
            {error && <p className="chat-error" role="alert">{error}</p>}
          </div>

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={1000}
              placeholder="Nhập câu hỏi..."
              aria-label="Câu hỏi"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>Gửi</button>
          </form>
        </section>
      )}
    </>
  );
}
