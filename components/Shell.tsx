import { site } from "@/content/site";
import type { Bundle } from "@/content/i18n";
import { hasPage, pathFor } from "@/content/i18n/routes";
import LangSwitch, { type Alternate } from "./LangSwitch";
import ThemeToggle from "./ThemeToggle";

/* The frame every page shares: skip link, top bar, footer. Pages supply
   their own <main id="main">. `alternates` = this page in each language. */
export default function Shell({
  b,
  alternates,
  children,
}: {
  b: Bundle;
  alternates: Alternate[];
  children: React.ReactNode;
}) {
  const { ui, locale } = b;
  const home = pathFor(locale);
  const services = hasPage(locale, "services") ? pathFor(locale, "services") : "";

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skipLink}
      </a>

      <header className="top inv">
        <a className="top__mark" href={home}>
          {site.name}
        </a>
        <nav className="top__nav" aria-label={ui.navLabel}>
          <a href={`${home}#work`}>{ui.nav.work}</a>
          <a href={`${home}#ask`}>{ui.nav.ask}</a>
          <a href={`${home}#journey`}>{ui.nav.journey}</a>
          <a href={`${home}#contact`}>{ui.nav.contact}</a>
          {services && ui.navServices && <a href={services}>{ui.navServices}</a>}
        </nav>
        <div className="top__tools">
          <LangSwitch current={locale} alternates={alternates} label={ui.langSwitch.label} />
          <ThemeToggle labels={ui.theme} />
        </div>
        {/* how far down the page: scroll-driven, decorative */}
        <span className="top__progress" aria-hidden="true" />
      </header>

      {children}

      <footer className="foot inv">
        <div className="wrap">
          <p className="foot__name" aria-hidden="true">
            {site.name}
          </p>
          <div className="foot__row">
            <p>
              <span className="mono">SL&#8209;2026 · rev. 2026.5</span> — {ui.footer.builtWith}
            </p>
            <ul>
              <li>
                <a href={pathFor(locale, "security")}>{ui.footer.security}</a>
              </li>
              {services && (
                <li>
                  <a href={services}>{b.services.footerLink}</a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
