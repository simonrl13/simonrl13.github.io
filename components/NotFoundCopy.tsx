"use client";

import { useSyncExternalStore } from "react";

type Copy = { title: string; body: string; home: string; lang: string; href: string };

const noSubscribe = () => () => {};

export default function NotFoundCopy({ copy }: { copy: Record<string, Copy> }) {
  // the 404 is prerendered once, so the server snapshot is the default
  // locale; the URL's language takes over right after hydration
  const first = useSyncExternalStore(noSubscribe, () => location.pathname.split("/")[1], () => "");
  // English URLs carry no prefix, so anything unmatched falls back to the first (default) locale
  const t = Object.hasOwn(copy, first) ? copy[first] : Object.values(copy)[0];
  return (
    <div className="wrap" lang={t.lang}>
      {/* a ledger row with nothing in it: the dashed ring is the site's mark for "not shipped" */}
      <p className="lost__code" aria-hidden="true">
        <svg className="mark mark--draft" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
        </svg>
        404
      </p>
      <h1>{t.title}</h1>
      <p>{t.body}</p>
      <a className="btn btn--solid" href={t.href}>
        {t.home} →
      </a>
    </div>
  );
}
