"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FX_MEDIA } from "@/app/fx";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* The home hero on wide screens, in two parts (styles: ".fx" in home.css).

   1. The suite. The figures on screen pass one by one (outline fills, check
      lands), then the underline draws under the claim. Once per tab session;
      later loads show the result at once.
   2. The scene. The hero is pinned by CSS (position: sticky inside .scene).
      Scrolling scrubs one timeline: the claim steps back, the tape rises to
      the middle and travels, and each figure fills as it crosses the screen.
      Then the hero releases into the ledger.

   Transform and opacity only. gsap.matchMedia builds this where FX_MEDIA
   holds and reverts every inline style when it stops holding. */
export default function HeroScene() {
  useGSAP(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add(FX_MEDIA, () => {
      const hero = document.querySelector<HTMLElement>(".hero");
      const tape = hero?.querySelector<HTMLElement>(".tape");
      const track = hero?.querySelector<HTMLElement>(".tape__track");
      if (!hero || !tape || !track) return;
      const items = Array.from(track.children) as HTMLElement[];
      root.classList.add("fx");

      // 1. the suite: only the figures already on screen; the rest pass as they arrive
      const instant = "drawn" in root.dataset;
      const onScreen = items.filter((li) => li.getBoundingClientRect().left < window.innerWidth - 40);
      const step = instant ? 0 : 0.26;
      const suite = gsap.timeline({ delay: instant ? 0 : 0.2 });
      onScreen.forEach((li, i) => suite.call(() => li.classList.add("is-on"), undefined, i * step));
      suite.call(() => hero.classList.add("is-checked"), undefined, onScreen.length * step + (instant ? 0 : 0.1));

      // 2. the scene
      const GROW = 1.3; // the tape grows as it takes the stage
      const travel = () => Math.max(0, track.scrollWidth - window.innerWidth / GROW);
      // how far the tape rises to sit in the middle of the screen below the top bar
      const lift = () => Math.min(0, (hero.clientHeight - tape.offsetHeight) / 2 - tape.offsetTop);
      const pass = () => {
        const edge = window.innerWidth * 0.82;
        for (const li of items) if (li.getBoundingClientRect().left < edge) li.classList.add("is-on");
      };
      const scene = gsap
        .timeline({
          defaults: { ease: "none" },
          // checked as the tape actually moves (the scrub trails the scroll a little)
          onUpdate: () => scene.progress() > 0.02 && pass(),
          scrollTrigger: {
            trigger: ".scene",
            start: () => `top ${hero.getBoundingClientRect().top + window.scrollY}px`,
            end: "bottom bottom",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        })
        // autoAlpha: once faded, the claim's links leave the tab order too
        .to(".hero__body, .hero__field", { autoAlpha: 0, y: -48, duration: 0.2 }, 0)
        .to(tape, { y: lift, scale: GROW, transformOrigin: "left center", duration: 0.3 }, 0)
        .to(track, { x: () => -travel(), duration: 0.62 }, 0.3)
        .to({}, { duration: 0.08 }); // a beat before the hero lets go

      // the tape's width changes when the fonts arrive
      document.fonts.ready.then(() => ScrollTrigger.refresh());

      return () => {
        root.classList.remove("fx");
        hero.classList.remove("is-checked");
        items.forEach((li) => li.classList.remove("is-on"));
      };
    });
  });

  return null;
}
