"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

/* The home hero's live background (HeroField, a canvas), loaded only where it
   runs: a wide screen, motion allowed, a real pointer, the flag in
   content/site.ts (heroBackground), and only once the page has loaded.
   Phones and reduced motion never download it. The rest of the hero's motion
   is CSS (home.css). */
const HeroField = dynamic(() => import("./HeroField"), { ssr: false });

const WHERE = "(min-width: 901px) and (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)";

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

  return (
    <div className="hero__field" aria-hidden="true">
      {here && field && loaded && <HeroField />}
    </div>
  );
}
