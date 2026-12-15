"use client";

import { useEffect, useRef, useState } from "react";
import type { Bundle } from "@/content/i18n";

/* The assistant, in the page. Posts to /api/chat/ (trailing slash: no 308
   hop), which validates, rate-limits and grounds every answer server-side.
   Model output is rendered as text only, never as HTML.

   While a question is in flight the enclosing [data-ask] gets
   data-state="busy" (then "done" on an answer), which is what runs the
   signal down the guard path drawn beside it (app/styles/home.css). */

type ChatMsg = { role: "user" | "assistant"; content: string };

/** A short plain-text body read from our own /api/chat response (rate
    limited, not configured…), as opposed to a fetch/JS exception: the catch
    block never shows a raw "Failed to fetch" to the visitor. */
class ServerMessage extends Error {}

/** `ui.fallback` arrives with {email} already filled in by the server. */
export default function InlineChat({
  copy,
  ui,
  locale,
  securityHref,
}: {
  copy: Bundle["site"];
  ui: Bundle["ui"]["chat"];
  locale: string;
  securityHref: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [ghost, setGhost] = useState(ui.placeholder);

  const idle = messages.length === 0;

  // The empty field types the suggested questions itself: once through, then
  // it rests on the placeholder. It waits while the section is off screen and
  // while the field has focus; reduced motion keeps the static placeholder.
  useEffect(() => {
    if (!idle || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const qs = copy.chatSuggestions;
    let q = 0;
    let n = 0;
    let hold = 0;
    const id = setInterval(() => {
      const root = rootRef.current;
      if (document.hidden || !root?.hasAttribute("data-seen") || root.contains(document.activeElement)) return;
      const s = qs[q];
      if (n < s.length) setGhost(s.slice(0, ++n));
      else if (++hold > 45) {
        hold = 0;
        n = 0;
        if (++q === qs.length) {
          setGhost(ui.placeholder);
          clearInterval(id);
        }
      }
    }, 42);
    const io = new IntersectionObserver(([e]) => rootRef.current?.toggleAttribute("data-seen", e.isIntersecting));
    if (rootRef.current) io.observe(rootRef.current);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [idle, copy.chatSuggestions, ui.placeholder]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  const signal = (state: "busy" | "done" | "idle") => {
    const host = rootRef.current?.closest<HTMLElement>("[data-ask]");
    if (host) host.dataset.state = state;
  };

  async function send(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    const history = [...messages, { role: "user" as const, content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setBusy(true);
    signal("busy");
    const last = (content: string) => setMessages((m) => [...m.slice(0, -1), { role: "assistant", content }]);

    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8), locale }),
      });
      // a real answer never comes back non-OK: a short plain-text body here is
      // one of the endpoint's own messages; anything longer is some other host's error page
      if (!res.ok || !res.body) throw new ServerMessage(await res.text().catch(() => ""));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        last(acc);
      }
      if (!acc.trim()) throw new Error("empty response");
      signal("done");
    } catch (err) {
      const serverText = err instanceof ServerMessage ? err.message : "";
      last(serverText && serverText.length < 300 ? serverText : ui.fallback);
      signal("idle");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat" ref={rootRef}>
      <form
        className="chat__form"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <div className="chat__field">
          <input
            className="chat__input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={300}
            enterKeyHint="send"
            autoComplete="off"
            disabled={busy}
            aria-label={ui.inputLabel}
          />
          {!input && (
            <span className="chat__ghost" aria-hidden="true">
              {ghost}
              <i className="chat__caret" />
            </span>
          )}
        </div>
        <button className="chat__send" type="submit" disabled={busy || !input.trim()}>
          {ui.send}
        </button>
      </form>

      {idle && (
        <div className="chat__suggestions">
          {copy.chatSuggestions.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} disabled={busy}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="chat__log" ref={logRef} role="log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`chat__msg chat__msg--${m.role}`}>
            <span className="chat__role mono">{m.role === "user" ? ui.you : "SL·AI"}</span>
            {/* model output: text only, never HTML */}
            <p>{m.content || <span className="chat__thinking">{ui.thinking}…</span>}</p>
          </div>
        ))}
      </div>

      <p className="chat__note">{copy.chatNotice.accuracy}</p>
      <p className="chat__note">{copy.chatNotice.privacy}</p>
      <p className="chat__note">
        <a href={securityHref}>{copy.chatNotice.securityLink} →</a>
      </p>
    </div>
  );
}
