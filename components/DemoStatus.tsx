"use client";

import { useEffect, useRef } from "react";

/* Is the Scout demo answering? Asked once (/api/scout-status/, a cached
   server-side check: the CSP lets the page contact no other site), when the
   project comes near the screen, because the check wakes the demo up. Only a
   clear "no" changes anything: it sets data-demo="down" on <html>, and CSS
   swaps .demo-up parts (the demo link, the status) for .demo-down ones (the
   "offline" label, the logged run). */
export default function DemoStatus() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        fetch("/api/scout-status/")
          .then((r) => r.json())
          .then((s) => {
            if (s?.up === false) document.documentElement.dataset.demo = "down";
          })
          .catch(() => {});
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <span ref={ref} aria-hidden="true" className="demo-probe" />;
}
