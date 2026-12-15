import SheetFrame from "@/components/SheetFrame";
import RevealController from "@/components/RevealController";
import ChatConsole from "@/components/ChatConsole";
import ThemeToggle from "@/components/ThemeToggle";
import type { Bundle } from "@/content/i18n";
import type { load } from "../data";

/* Concept C keeps the live site's sheet frame, theme toggle, reveal logic
   and chat dialog; only the left rail is dropped for a plain top bar. */
export default function Chrome({
  ui,
  chat,
  markHref,
  back,
}: {
  ui: Bundle["ui"];
  chat: Awaited<ReturnType<typeof load>>["chat"];
  markHref: string;
  back?: { href: string; label: string };
}) {
  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skipLink}
      </a>
      <SheetFrame />
      <RevealController />
      <ChatConsole {...chat} />
      <header className="subnav">
        <a className="nav__mark" href={markHref} aria-label="Simon Laborde">
          S<span>·</span>L
        </a>
        <div className="subnav__right">
          {back ? (
            <a className="subnav__back" href={back.href}>
              {back.label}
            </a>
          ) : (
            <nav className="c-nav" aria-label={ui.navLabel}>
              <a href="#work">{ui.nav.work}</a>
              <a href="#journey">{ui.nav.journey}</a>
              <a href="#contact">{ui.nav.contact}</a>
            </nav>
          )}
          <ThemeToggle labels={ui.theme} />
        </div>
      </header>
    </>
  );
}
