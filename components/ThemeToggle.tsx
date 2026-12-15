"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

type Theme = "dark" | "light";

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function setTheme(next: Theme, from: HTMLElement) {
  // the new theme opens as a circle from the button (CSS: .theming in
  // app/styles/base.css). Without view transitions, or with reduced motion,
  // it just switches.
  const root = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return applyTheme(next);
  const r = from.getBoundingClientRect();
  root.style.setProperty("--tx", `${r.left + r.width / 2}px`);
  root.style.setProperty("--ty", `${r.top + r.height / 2}px`);
  root.classList.add("theming");
  document.startViewTransition(() => applyTheme(next)).finished.finally(() => root.classList.remove("theming"));
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  // keep the phone's status bar / browser chrome on the sheet's colour
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", site.themeColor[next]);
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode — the choice just won't persist */
  }
  listeners.forEach((l) => l());
}

export type ThemeLabels = { toLight: string; toDark: string; lightTitle: string; darkTitle: string };

export default function ThemeToggle({ labels }: { labels: ThemeLabels }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => "light");

  return (
    <button
      className="theme-toggle"
      onClick={(e) => setTheme(theme === "dark" ? "light" : "dark", e.currentTarget)}
      aria-label={theme === "dark" ? labels.toLight : labels.toDark}
      title={theme === "dark" ? labels.lightTitle : labels.darkTitle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path className="theme-toggle__fill" d="M12 3.5a8.5 8.5 0 0 1 0 17z" />
      </svg>
    </button>
  );
}
