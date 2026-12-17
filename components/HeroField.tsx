"use client";

import { useEffect, useRef } from "react";

/* The live background behind the home hero: points drift in, then settle into
   the site's check mark. After that it is still, and only moves when the
   pointer passes through it. Decorative (aria-hidden, behind the text).

   Switch it off with heroBackground in content/site.ts. HeroFx mounts it only
   on wide screens with a mouse, motion allowed, after the page has loaded; it
   stops drawing while the hero is off screen and whenever nothing is moving. */

const POINTS = 560;
const REACH = 130; // px around the pointer

export default function HeroField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest<HTMLElement>(".hero");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !hero || !ctx) return;

    const color = getComputedStyle(hero).getPropertyValue("--acc").trim() || "#5FD39A";
    const pts = Array.from({ length: POINTS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }));
    const mouse = { x: -9999, y: -9999 };
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    let settling = false;
    let minX = 0; // the text's right edge: no point goes left of it

    /* where each point ends up: a ring and a tick, the Mark icon's own geometry (24-unit box) */
    function layout(first: boolean) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = hero!.clientWidth;
      h = hero!.clientHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // the mark has the hero's right side to itself: the text keeps to the left
      // (".hero--field" in home.css), and the tape is below. Never under the words.
      const text = hero!.querySelector<HTMLElement>(".hero__claim")!.getBoundingClientRect();
      const box = hero!.getBoundingClientRect();
      const free = hero!.querySelector<HTMLElement>(".tape")?.offsetTop ?? h * 0.8;
      const pad = text.left - box.left;
      minX = text.right - box.left + 32;
      const r = Math.max(40, Math.min((w - pad - minX) / 2, free * 0.4) * 0.94);
      const cx = (minX + w - pad) / 2;
      const cy = free / 2;
      canvas!.dataset.mark = [cx - r, cy - r, cx + r, cy + r].map(Math.round).join(" ");
      const tick = [[7, 12.5], [10.4, 15.9], [17, 9]].map(([x, y]) => [cx + ((x - 12) / 10) * r, cy + ((y - 12) / 10) * r]);
      const l1 = Math.hypot(tick[1][0] - tick[0][0], tick[1][1] - tick[0][1]);
      const l2 = Math.hypot(tick[2][0] - tick[1][0], tick[2][1] - tick[1][1]);
      pts.forEach((p, i) => {
        const u = i / POINTS;
        if (u < 0.68) {
          const a = (u / 0.68) * Math.PI * 2;
          p.tx = cx + Math.cos(a) * r;
          p.ty = cy + Math.sin(a) * r;
        } else {
          const d = ((u - 0.68) / 0.32) * (l1 + l2);
          const [a, b, k] = d < l1 ? [tick[0], tick[1], d / l1] : [tick[1], tick[2], (d - l1) / l2];
          p.tx = a[0] + (b[0] - a[0]) * k;
          p.ty = a[1] + (b[1] - a[1]) * k;
        }
        // a little width to the line, the same every time
        p.tx += (((i * 7919) % 101) / 101 - 0.5) * r * 0.06;
        p.ty += (((i * 104729) % 103) / 103 - 0.5) * r * 0.06;
        if (first) {
          // they start scattered over their own side, not over the text
          p.x = minX + Math.random() * (w - minX);
          p.y = Math.random() * free;
          p.vx = (Math.random() - 0.5) * 0.5;
          p.vy = (Math.random() - 0.5) * 0.5;
        }
      });
    }

    function frame(t: number) {
      const dt = Math.min(2, last ? (t - last) / 16.7 : 1);
      last = t;
      ctx!.clearRect(0, 0, w, h);
      ctx!.fillStyle = color;
      ctx!.globalAlpha = 0.6;
      let moving = !settling;
      for (const p of pts) {
        if (settling) {
          p.vx += (p.tx - p.x) * 0.011 * dt;
          p.vy += (p.ty - p.y) * 0.011 * dt;
        }
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REACH * REACH) {
          const push = ((1 - d2 / (REACH * REACH)) * 1.5) / (Math.sqrt(d2) + 1);
          p.vx += dx * push * dt;
          p.vy += dy * push * dt;
        }
        const drag = settling ? 0.9 : 0.997;
        p.vx *= drag;
        p.vy *= drag;
        p.x = Math.max(minX, p.x + p.vx * dt);
        p.y += p.vy * dt;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.03 || Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.6) moving = true;
        ctx!.fillRect(p.x, p.y, 1.7, 1.7);
      }
      // at rest: stop drawing until something wakes it
      raf = moving && onScreen ? requestAnimationFrame(frame) : 0;
    }
    const wake = () => {
      if (!raf && onScreen) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      mouse.x = e.clientX - box.left;
      mouse.y = e.clientY - box.top;
      wake();
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
      wake();
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      wake();
    });
    const ro = new ResizeObserver(() => {
      layout(false);
      wake();
    });

    layout(true);
    canvas.classList.add("is-in");
    wake();
    const settle = setTimeout(() => {
      settling = true;
      wake();
    }, 1300);
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    io.observe(hero);
    ro.observe(hero);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} />;
}
