"use client";

import { useEffect, useRef, useState } from "react";
import type { Bundle } from "@/content/i18n";

/* The assistant placed in the page instead of behind a launcher + dialog.
   Same endpoint, request shape and error handling as components/ChatConsole.
   ponytail: the send logic is copied from ChatConsole; if a concept ships,
   lift it into one useChat hook that both use. */

type ChatMsg = { role: "user" | "assistant"; content: string };
class ServerMessage extends Error {}

export default function InlineChat({
  copy,
  ui,
  locale,
  securityHref,
  typed = false,
}: {
  copy: Bundle["site"];
  ui: Bundle["ui"]["chat"];
  locale: string;
  securityHref: string;
  /** concept B: the empty field types the suggested questions itself */
  typed?: boolean;
}) {
  const logRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [ghost, setGhost] = useState(ui.placeholder);

  const idle = messages.length === 0;

  useEffect(() => {
    if (!typed || !idle) return;
    // reduced motion keeps the static placeholder
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const qs = copy.chatSuggestions;
    let q = 0;
    let n = 0;
    let hold = 0;
    const id = setInterval(() => {
      const s = qs[q];
      if (n < s.length) setGhost(s.slice(0, ++n));
      else if (++hold > 45) {
        hold = 0;
        n = 0;
        q = (q + 1) % qs.length;
      }
    }, 42);
    return () => clearInterval(id);
  }, [typed, idle, copy.chatSuggestions]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  async function send(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    const history = [...messages, { role: "user" as const, content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setBusy(true);
    const last = (content: string) =>
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content }]);

    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8), locale }),
      });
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
    } catch (err) {
      const serverText = err instanceof ServerMessage ? err.message : "";
      last(serverText && serverText.length < 300 ? serverText : ui.fallback);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ichat">
      <form
        className="ichat__form"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <div className="ichat__field">
          <input
            className="ichat__input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={typed ? undefined : ui.placeholder}
            maxLength={300}
            enterKeyHint="send"
            autoComplete="off"
            disabled={busy}
            aria-label={ui.inputLabel}
          />
          {typed && !input && (
            <span className="ichat__ghost" aria-hidden="true">
              {ghost}
            </span>
          )}
        </div>
        <button className="ichat__send" type="submit" disabled={busy || !input.trim()}>
          {ui.send}
        </button>
      </form>

      {idle && (
        <div className="ichat__suggestions">
          {copy.chatSuggestions.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} disabled={busy}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="ichat__log" ref={logRef} role="log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`ichat__msg ichat__msg--${m.role}`}>
            <span className="ichat__role mono">{m.role === "user" ? ui.you : "SL·AI"}</span>
            {/* model output: text only, never HTML */}
            <p>{m.content || <span className="ichat__thinking">{ui.thinking}…</span>}</p>
          </div>
        ))}
      </div>

      <p className="ichat__note">{copy.chatNotice.accuracy}</p>
      <p className="ichat__note">{copy.chatNotice.privacy}</p>
      <p className="ichat__note">
        <a href={securityHref}>{copy.chatNotice.securityLink} →</a>
      </p>
    </div>
  );
}
