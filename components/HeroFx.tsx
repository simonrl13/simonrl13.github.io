"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

/* The home hero's two bits of script; the rest of its motion is CSS (home.css).
   - The figure tape: a natively scrollable strip (swipe, trackpad). Here: the
     page's own scroll nudges it along, on every screen size, and a mouse can
     drag it.
   - The live background (HeroField, a canvas), loaded only where it runs: a
     wide screen (1100 px and up), motion allowed, a real pointer, the flag in content/site.ts
     (heroBackground), and only once the page has loaded. Phones and reduced
     motion never download it. */
const HeroField = dynamic(() => import("./HeroField"), { ssr: false });

// the same query as ".hero--field" in home.css, which keeps the text out of the mark's side
const WHERE = "(min-width: 1100px) and (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)";

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export default function HeroFx({ field }: { field: boolean }) {
  const here = useMedia(WHERE);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const go = () => (window.requestIdleCallback ?? setTimeout)(() => setLoaded(true));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  useEffect(() => {
    const tape = document.querySelector<HTMLElement>(".hero .tape");
    if (!tape) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let y = window.scrollY;
    let pos = tape.scrollLeft; // kept here too: scrollLeft rounds, small steps would be lost
    let drag: { x: number; left: number } | null = null;
    const onScroll = () => {
      const d = window.scrollY - y;
      y = window.scrollY;
      if (still.matches || drag) return;
      if (Math.abs(tape.scrollLeft - pos) > 2) pos = tape.scrollLeft; // the visitor moved it
      pos = Math.max(0, Math.min(tape.scrollWidth - tape.clientWidth, pos + d * 0.6));
      tape.scrollLeft = pos;
    };
    // touch and trackpads scroll it natively; a mouse drags it
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: tape.scrollLeft };
      tape.setPointerCapture(e.pointerId);
      tape.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      if (drag) tape.scrollLeft = drag.left - (e.clientX - drag.x);
    };
    const up = () => {
      drag = null;
      tape.classList.remove("is-dragging");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    tape.addEventListener("pointerdown", down);
    tape.addEventListener("pointermove", move);
    tape.addEventListener("pointerup", up);
    tape.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("scroll", onScroll);
      tape.removeEventListener("pointerdown", down);
      tape.removeEventListener("pointermove", move);
      tape.removeEventListener("pointerup", up);
      tape.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="hero__field" aria-hidden="true">
      {here && field && loaded && <HeroField />}
    </div>
  );
}
