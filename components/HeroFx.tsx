"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { FX_MEDIA } from "@/app/fx";

/* The home hero's two extras, both loaded only where they run:
   - HeroScene (GSAP): the figures passing one by one, and the pinned scroll
     scene. Wide screens with motion allowed.
   - HeroField: the live background. Same, plus a real pointer, the flag in
     content/site.ts (heroBackground), and only once the page has loaded.
   Phones and reduced motion download neither. */
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });
const HeroField = dynamic(() => import("./HeroField"), { ssr: false });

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
  const wide = useMedia(FX_MEDIA);
  const mouse = useMedia("(hover: hover) and (pointer: fine)");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const go = () => (window.requestIdleCallback ?? setTimeout)(() => setLoaded(true));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  return (
    <div className="hero__field" aria-hidden="true">
      {wide && <HeroScene />}
      {wide && mouse && field && loaded && <HeroField />}
    </div>
  );
}
