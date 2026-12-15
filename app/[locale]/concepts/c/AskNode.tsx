"use client";

/* The diagram's last node opens the real assistant.
   ponytail: it clicks ChatConsole's own launcher; if concept C ships,
   ChatConsole should take an `open` trigger instead. */
export default function AskNode({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="btn btn--solid c-flow__ask"
      aria-haspopup="dialog"
      onClick={() => document.querySelector<HTMLButtonElement>(".chat-launcher")?.click()}
    >
      {label}
    </button>
  );
}
