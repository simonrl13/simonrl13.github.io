"use client";

import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import LangSwitch, { type Alternate } from "@/components/LangSwitch";
import type { Bundle } from "@/content/i18n";

const RAIL_NODES = [
  { target: "origin", ref: "01", at: "11%" },
  { target: "journey", ref: "02", at: "24%" },
  { target: "arsenal", ref: "03", at: "38%" },
  { target: "work", ref: "04", at: "52%" },
  { target: "pipeline", ref: "04.1", at: "65%" },
  { target: "languages", ref: "05", at: "79%" },
  { target: "contact", ref: "06", at: "92%" },
] as const;

const NAV_TARGETS = ["journey", "arsenal", "work", "languages", "contact"] as const;

export default function SiteChrome({
  ui,
  locale,
  alternates,
  servicesHref,
}: {
  ui: Bundle["ui"];
  locale: string;
  alternates: Alternate[];
  servicesHref: string;
}) {
  const NAV_LINKS = NAV_TARGETS.map((t) => ({ href: `#${t}`, label: ui.nav[t] }));
  // a page link, not a section: scroll-spy never marks it active
  if (ui.navServices) NAV_LINKS.push({ href: servicesHref, label: ui.navServices });
  const traceRef = useRef<HTMLSpanElement>(null);
  const toplineRef = useRef<HTMLSpanElement>(null);
  const railNodeRefs = useRef<(HTMLLIElement | null)[]>([]);
  const navLinkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = [
      ...document.querySelectorAll<HTMLElement>("main section[id]"),
    ];

    let ticking = false;

    const onScroll = () => {
      // measure everything first, then write: a read after a class change
      // forces a layout each time
      const tops = new Map(sections.map((sec) => [sec.id, sec.getBoundingClientRect().top]));
      const vh = window.innerHeight;
      const doc = document.documentElement;
      const max = doc.scrollHeight - vh;
      const progress =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      if (traceRef.current) {
        traceRef.current.style.transform = `translateX(-50%) scaleY(${progress.toFixed(
          4,
        )})`;
      }
      if (toplineRef.current) {
        toplineRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const mid = vh * 0.5;
      let activeId = sections.length ? sections[0].id : null;
      tops.forEach((top, id) => {
        if (top < mid) activeId = id;
      });

      railNodeRefs.current.forEach((node, i) => {
        if (!node) return;
        const top = tops.get(RAIL_NODES[i].target);
        if (top !== undefined) node.classList.toggle("is-lit", top < vh * 0.66);
      });

      navLinkRefs.current.forEach((a) => {
        if (!a) return;
        a.classList.toggle(
          "is-active",
          a.getAttribute("href") === "#" + activeId,
        );
      });
    };

    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    };

    window.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler);
    onScroll();

    return () => {
      window.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  // open menu: Esc closes it (focus back on the toggle), and so does a tap or
  // click anywhere outside the menu and its toggle
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#origin">
        {ui.skipLink}
      </a>

      {/* LEFT SCHEMATIC RAIL */}
      <aside className="rail" aria-hidden="true">
        <span className="rail__base" />
        <span className="rail__trace" ref={traceRef} />
        <ol className="rail__nodes">
          {RAIL_NODES.map((node, i) => (
            <li
              key={node.target}
              className="rail__node"
              data-target={node.target}
              style={{ ["--at" as string]: node.at }}
              ref={(el) => {
                railNodeRefs.current[i] = el;
              }}
            >
              <span className="rail__ref">{node.ref}</span>
              <span className="rail__label">{ui.rail[node.target]}</span>
            </li>
          ))}
        </ol>
      </aside>

      {/* mobile: rail collapses to a top progress line */}
      <div className="topline" aria-hidden="true">
        <span className="topline__fill" ref={toplineRef} />
      </div>

      {/* NAV */}
      <nav className="nav" aria-label={ui.navLabel}>
        <a className="nav__mark" href="#origin">
          S<span>·</span>L
        </a>
        <div className="nav__right">
          <ul className="nav__list">
            {NAV_LINKS.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  ref={(el) => {
                    navLinkRefs.current[i] = el;
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <LangSwitch current={locale} alternates={alternates} label={ui.langSwitch.label} />
          <ThemeToggle labels={ui.theme} />
          <button
            ref={toggleRef}
            className="nav__toggle"
            aria-expanded={menuOpen}
            aria-controls="nav-list-mobile"
            aria-label={menuOpen ? ui.menu.close : ui.menu.open}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>
      <ul className="nav__mobile" id="nav-list-mobile" hidden={!menuOpen} ref={menuRef}>
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
