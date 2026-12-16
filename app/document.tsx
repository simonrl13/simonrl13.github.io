import localFont from "next/font/local";
import { site } from "@/content/site";
import { FX_MEDIA } from "./fx";

/* Shared by every root document: app/[locale]/layout.tsx and
   app/global-not-found.tsx (which bypasses the layout). */

/* Fonts are self-hosted from app/fonts (SIL OFL 1.1, licenses alongside):
   the latin subset of each variable font, as Google Fonts serves it, so
   builds never reach out to a third party. Latin covers EN/FR/PT; any other
   glyph falls back to the system stack. Next requires font-loader options
   to be literals, hence the repeated latin unicode-range below.

   font-display: Inter and JetBrains Mono use "optional" — a late font is
   never swapped in after first paint, because their swaps rewrap body text.
   All three are preloaded, so normal loads still get them; a very slow first
   view keeps the size-matched fallback and the next view has the cached font.

   Fraunces keeps "swap". It sets the hero claim and every page title, so it
   must show on a first visit (with "optional", a cold load on a busy machine
   kept Times New Roman for the whole view). So that a late swap doesn't move
   lines, its optical size is pinned and its fallback faces are matched to it
   by hand: see "Fraunces Fallback" in app/styles/base.css. */
const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2", // opsz 9–144 + wght axes
  weight: "100 900",
  style: "normal",
  variable: "--font-fraunces",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  // the metric-matched fallbacks are hand-tuned in app/styles/base.css ("Fraunces Fallback"):
  // next/font derives one adjustment from the font file, which can't follow the optical-size axis
  adjustFontFallback: false,
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 600",
  style: "normal",
  variable: "--font-inter",
  display: "optional",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  adjustFontFallback: "Arial",
});

const jetbrains = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 500",
  style: "normal",
  variable: "--font-jetbrains",
  display: "optional",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  adjustFontFallback: false, // monospace: keep the plain fallback stack
});

export const fontClasses = `${fraunces.variable} ${inter.variable} ${jetbrains.variable}`;

/** Theme without a flash + the once-per-session entrance flag. Light is the
    default; a stored choice wins, then the system preference. */
export function ThemeHead() {
  return (
    <>
      <meta name="color-scheme" content="light dark" />
      {/* must precede the script below, which retints it for the dark theme */}
      <meta name="theme-color" content={site.themeColor.light} />
      <script
        dangerouslySetInnerHTML={{
          // theme (no flash) + the hero entrance plays once per tab session:
          // later loads in the same tab get data-drawn and render finished
          __html: `try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name=theme-color]');if(m&&t==='dark')m.content='${site.themeColor.dark}'}catch(e){}try{if(sessionStorage.getItem('drawn'))document.documentElement.dataset.drawn='';else sessionStorage.setItem('drawn','1')}catch(e){}try{if(matchMedia('${FX_MEDIA}').matches)document.documentElement.classList.add('fx')}catch(e){}`,
        }}
      />
    </>
  );
}
