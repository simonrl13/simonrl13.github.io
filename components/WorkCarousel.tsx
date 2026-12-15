"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/content/projects";
import type { Bundle } from "@/content/i18n";

type CarouselUi = Bundle["ui"]["carousel"];
import IsoStack from "@/components/IsoStack";

/* ---------- per-project skin widgets ---------- */

/** A row of headline readings; plain integers count up when revealed. */
function Readings({ items }: { items: { dt: string; value: string; unit?: string }[] }) {
  return (
    <dl className="vitals">
      {items.map((v) => {
        // plain integers only: "8.190" (PT thousands) or "82.2" must never animate into a different number
        const numeric = /^\d+$/.test(v.value);
        return (
          <div key={v.dt} data-reveal {...(numeric ? { "data-count": "" } : {})}>
            <dt>{v.dt}</dt>
            <dd>
              <span className="vitals__n" data-count={v.value}>
                {v.value}
              </span>
              <span>{v.unit ?? ""}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Skin({ skin }: { skin: Project["skin"] }) {
  switch (skin.kind) {
    case "metrics":
      return <Readings items={skin.readings} />;
    case "clinical":
      return (
        <>
          <Readings items={skin.vitals} />
          <svg
            className="ecg"
            viewBox="0 0 320 40"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-reveal
          >
            <path d={skin.ecgPath} />
          </svg>
        </>
      );
    case "game":
      return (
        <>
          <div className="xp">
            <div className="xp__meta">
              <span>{skin.xpMeta}</span>
              <span className="mono">{skin.xpAmount}</span>
            </div>
            <div className="xp__bar" data-reveal>
              <span style={{ width: `${skin.xpPercent}%` }} />
            </div>
          </div>
          <ol className="board">
            {skin.board.map((row) => (
              <li key={row.pos} className={row.you ? "board__you" : undefined}>
                <span className="board__pos mono">{row.pos}</span>
                <span>{row.name}</span>
                <span className="board__pts mono">{row.pts}</span>
              </li>
            ))}
          </ol>
          <p className="plate__caption mono">{skin.caption}</p>
        </>
      );
    case "term":
      return (
        <pre className="termlog mono" aria-hidden="true">
          <code>{skin.log}</code>
        </pre>
      );
    case "lab":
      return null;
  }
}

function LabBody({ skin, label }: { skin: Extract<Project["skin"], { kind: "lab" }>; label: string }) {
  const [lang, setLang] = useState<"pt" | "en">("pt");
  return (
    <>
      <div className="lang-switch" role="group" aria-label={label}>
        <button
          type="button"
          aria-pressed={lang === "pt"}
          onClick={() => setLang("pt")}
        >
          PT
        </button>
        <button
          type="button"
          aria-pressed={lang === "en"}
          onClick={() => setLang("en")}
        >
          EN
        </button>
      </div>
      <p className="pcard__lead" lang={lang}>
        {lang === "pt" ? skin.leadPt : skin.leadEn}
      </p>
      <p className="pcard__note" lang={lang}>
        {lang === "pt" ? skin.notePt : skin.noteEn}
      </p>
    </>
  );
}

/** The inspection mark: a check once shipped, a dashed draft ring while not
    publicly released. Decorative; the status label carries the words. */
function InspMark({ draft }: { draft?: boolean }) {
  return (
    <svg className={`insp__mark${draft ? " insp__mark--draft" : ""}`} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" pathLength={1} />
      {!draft && <path d="M12.5 20.5l5 5 10-11" pathLength={1} />}
    </svg>
  );
}

/* ---------- live demo, or not ---------- */

/** The project's links, without the demo's while it doesn't answer. */
const liveLinks = (p: Project, demoDown: boolean) =>
  (p.links ?? []).filter((l) => !(demoDown && l.href === p.demo?.href));

function Status({ project, demoDown, ui }: { project: Project; demoDown: boolean; ui: CarouselUi }) {
  const label = project.demo && demoDown ? ui.demoOffline : project.status;
  return label ? <span className="status-label">{label}</span> : null;
}

/* ---------- dialog ---------- */

/** Click-to-load video: a self-hosted poster button until pressed, then the
    youtube-nocookie.com player (the only frame-src in the CSP). Nothing is
    requested from YouTube before the click. Fixed 16:9 box, so no layout shift. */
function VideoFacade({ video, title, ui }: { video: NonNullable<Project["video"]>; title: string; ui: CarouselUi }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);

  return (
    <div className="video">
      {playing ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={`${title}, ${ui.videoFrame}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          className="video__play"
          aria-label={`${ui.playVideo}: ${title} (${video.seconds} s)`}
          onClick={() => setPlaying(true)}
        >
          {/* pre-sized, compressed by hand (images are unoptimized site-wide) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={video.poster} alt="" width={960} height={540} decoding="async" />
          <span className="video__icon" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function ProjectDialog({
  project,
  open,
  onClose,
  demoDown,
  ui,
}: {
  project: Project | null;
  open: boolean;
  onClose: () => void;
  demoDown: boolean;
  ui: CarouselUi;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  const handleBackdrop = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dlg = ref.current;
    if (!dlg) return;
    const r = dlg.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    ) {
      dlg.close();
    }
  };

  const links = project ? liveLinks(project, demoDown) : [];

  // full-screen drawing sheet: text beside a large IsoStack, and a title block
  // (role, outcome, the inspection mark) across the bottom
  return (
    <dialog
      className="sheet sheet--project"
      id="sheet"
      aria-labelledby="sheet-title"
      ref={ref}
      onClose={onClose}
      onClick={handleBackdrop}
    >
      <form method="dialog">
        <button className="sheet__close" aria-label={ui.close} value="close">
          &times;
        </button>
      </form>
      {project && (
        <div className="sheet__inner">
          <div className="sheet__main">
            <div className="sheet__text">
              <p className="sheet__tag mono">
                {project.tag}
                <Status project={project} demoDown={demoDown} ui={ui} />
              </p>
              <h2 id="sheet-title" lang={project.detailLang ?? "en"}>{project.dialogTitle ?? project.title}</h2>
              {ui.detailNote && <p className="sheet__note mono">{ui.detailNote}</p>}
              {project.video && (
                // keyed on open: closing the dialog unmounts the player, so it stops
                <VideoFacade key={`${project.id}-${open}`} video={project.video} title={project.title} ui={ui} />
              )}
              <p className="sheet__body" lang={project.detailLang ?? "en"}>{project.detail.body}</p>
              <p className="sheet__stack mono" lang={project.detailLang ?? "en"}>{project.detail.stack}</p>
              {project.demo && demoDown && (
                <figure className="demolog">
                  <figcaption>{ui.demoOfflineNote}</figcaption>
                  <blockquote lang="en">
                    <p className="demolog__q">{project.demo.example.question}</p>
                    <p>{project.demo.example.answer}</p>
                  </blockquote>
                  <p className="demolog__meta mono">
                    {ui.exampleMeta} ·{" "}
                    <a href={project.demo.example.source} target="_blank" rel="noopener noreferrer">
                      {ui.exampleSource} ↗
                    </a>
                  </p>
                </figure>
              )}
              {project.walkthrough === "pending" ? (
                <p className="video video--pending mono">{ui.walkthroughPending}</p>
              ) : project.walkthrough && (
                <VideoFacade key={`${project.id}-walk-${open}`} video={project.walkthrough} title={`${project.title}, ${ui.walkthrough}`} ui={ui} />
              )}
              {links.length > 0 && (
                <p className="sheet__links">
                  {links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </p>
              )}
              {links.map((l) => l.note && (
                <p key={l.href} className="sheet__linknote mono">{l.note}</p>
              ))}
            </div>
            <div className="sheet__iso">
              <IsoStack layers={project.layers} label={ui.layers} className="iso--lg" />
            </div>
          </div>
          <div className="sheet__titleblock">
            <dl className="sheet__meta" lang={project.detailLang ?? "en"}>
              <div>
                <dt>{ui.role}</dt>
                <dd>{project.detail.role}</dd>
              </div>
              <div>
                <dt>{ui.outcome}</dt>
                <dd>{project.detail.outcome}</dd>
              </div>
            </dl>
            <div className="sheet__stamp">
              <InspMark draft={project.draft} />
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

/* ---------- carousel ---------- */

export default function WorkCarousel({ projects, ui }: { projects: Project[]; ui: CarouselUi }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const dotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const lastFocused = useRef<HTMLButtonElement | null>(null);

  // `active` outlives the dialog closing, so the sheet keeps its content
  // while it animates out; `open` alone drives showModal/close.
  const [active, setActive] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);

  // is the live demo answering? Asked once, when the carousel comes near the
  // screen (the check wakes the demo up). Only a clear "no" hides its link.
  const [demoDown, setDemoDown] = useState(false);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        fetch("/api/scout-status/")
          .then((r) => r.json())
          .then((s) => setDemoDown(s?.up === false))
          .catch(() => {});
      },
      { rootMargin: "400px" },
    );
    io.observe(track);
    return () => io.disconnect();
  }, []);

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cardStep = useCallback(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLLIElement[];
    if (cards.length > 1) {
      return (
        cards[1].getBoundingClientRect().left -
        cards[0].getBoundingClientRect().left
      );
    }
    return cards[0]?.getBoundingClientRect().width ?? 0;
  }, []);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = cardRefs.current.filter(Boolean) as HTMLLIElement[];
    const trackMid = track.getBoundingClientRect().left + track.clientWidth / 2;

    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const cardMid =
        card.getBoundingClientRect().left +
        card.getBoundingClientRect().width / 2;
      const d = Math.abs(cardMid - trackMid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });

    // survey traverse: the current station shows its mark; earlier ones are inked
    dotRefs.current.forEach((dot, di) => {
      dot?.classList.toggle("is-active", di === best);
      dot?.classList.toggle("is-passed", di < best);
    });

    const atStart = track.scrollLeft <= 2;
    const atEnd =
      track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    if (prevRef.current) prevRef.current.disabled = atStart;
    if (nextRef.current) nextRef.current.disabled = atEnd;
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let ticking = false;
    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        sync();
        ticking = false;
      });
    };
    track.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", sync);
    sync();
    return () => {
      track.removeEventListener("scroll", handler);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  const scrollByDir = (dir: number) => {
    trackRef.current?.scrollBy({
      left: dir * cardStep(),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  // inspection pass, once per card while it sits whole in the track: the
  // line work starts when the card's top (tag row) is on screen, the mark
  // lands when its button row is — a card can be taller than the screen, so
  // you see it inspected as you read down and stamped at the end. Cards that
  // qualify together go 180ms apart.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = cardRefs.current.filter(Boolean) as HTMLLIElement[];
    const inTrack = new Set<Element>();
    const onScreen = new Set<Element>(); // tag rows and button rows
    const step = (rowSel: string, cls: string, delayVar: string) => {
      let n = 0;
      for (const card of cards) {
        const row = card.querySelector(rowSel);
        if (card.classList.contains(cls) || !inTrack.has(card) || !row || !onScreen.has(row)) continue;
        card.style.setProperty(delayVar, `${n++ * 180}ms`);
        card.classList.add(cls);
      }
    };
    const run = () => {
      step(".pcard__tag", "is-inspected", "--insp-delay");
      step(".pcard__actions", "is-stamped", "--stamp-delay");
    };
    const watch = (set: Set<Element>) => (entries: IntersectionObserverEntry[]) => {
      for (const e of entries) {
        if (e.isIntersecting) set.add(e.target);
        else set.delete(e.target);
      }
      run();
    };
    const trackIo = new IntersectionObserver(watch(inTrack), { root: track, threshold: 0.85 });
    const pageIo = new IntersectionObserver(watch(onScreen), {
      threshold: 1,
      rootMargin: "-64px 0px -10% 0px", // clear of the fixed nav
    });
    // the top dimension line is labelled with the card's real width (px)
    const sizer = new ResizeObserver((entries) => {
      for (const e of entries) {
        const label = e.target.querySelector(".insp__label");
        if (label) label.textContent = String(Math.round(e.borderBoxSize[0].inlineSize));
      }
    });
    for (const card of cards) {
      trackIo.observe(card);
      sizer.observe(card);
      card.querySelectorAll(".pcard__tag, .pcard__actions").forEach((row) => pageIo.observe(row));
    }
    return () => {
      trackIo.disconnect();
      pageIo.disconnect();
      sizer.disconnect();
    };
  }, []);

  const openDialog = (project: Project, e: React.MouseEvent<HTMLButtonElement>) => {
    lastFocused.current = e.currentTarget;
    const from = e.currentTarget.closest(".pcard")?.getBoundingClientRect();
    const sheet = document.getElementById("sheet") as HTMLDialogElement | null;
    flushSync(() => {
      setActive(project);
      setOpen(true);
    });
    if (!sheet) return;
    if (!sheet.open) sheet.showModal(); // the effect then finds it open
    if (reduceMotion || !from) return;

    // the card unfolds into the full-screen sheet (FLIP): the sheet's paper
    // (::before, no text, so stretching it is harmless) starts on the card's
    // footprint and grows edge to edge; the drawing fades up as it lands.
    // The live dialog stays clickable throughout (a View Transition's
    // overlay swallowed clicks).
    const ease = "cubic-bezier(.22, 1, .36, 1)";
    const sx = from.width / window.innerWidth;
    const sy = from.height / window.innerHeight;
    sheet.animate(
      [
        { transformOrigin: "0 0", transform: `translate(${from.left}px, ${from.top}px) scale(${sx}, ${sy})` },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 420, easing: ease, pseudoElement: "::before" },
    );
    sheet.querySelector(".sheet__inner")?.animate(
      [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
      { duration: 300, delay: 140, easing: ease, fill: "backwards" },
    );
  };

  const closeDialog = () => {
    setOpen(false);
    lastFocused.current?.focus();
  };

  return (
    <div className="carousel">
      <ul
        className="carousel__track"
        ref={trackRef}
        tabIndex={0}
        aria-label={ui.label}
      >
        {projects.map((p, i) => (
          <li
            key={p.id}
            className={`pcard ${p.skinClass}`}
            id={`proj-${p.id}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
          >
            <div className="pcard__inner">
              <p className="pcard__tag mono">
                {p.tag}
                <Status project={p} demoDown={demoDown} ui={ui} />
                {p.video && (
                  <span className="status-label status-label--video">
                    <span aria-hidden="true">▶ </span>
                    {ui.videoMark}
                  </span>
                )}
              </p>
              <h3>{p.title}</h3>

              <div className="pcard__iso">
                <IsoStack layers={p.layers} label={ui.layers} />
              </div>

              {p.skin.kind === "lab" ? (
                <LabBody skin={p.skin} label={ui.cardLanguage} />
              ) : (
                <p className="pcard__lead">{p.lead}</p>
              )}

              <Skin skin={p.skin} />

              {liveLinks(p, demoDown).length > 0 && (
                <p className="pcard__links">
                  {liveLinks(p, demoDown).map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </p>
              )}

              <div className="pcard__actions">
                <button
                  className="pcard__more"
                  onClick={(e) => openDialog(p, e)}
                >
                  {ui.more}
                </button>
              </div>
            </div>

            {/* inspection pass: dimension lines, tolerance ticks, then the mark
                in the title-block corner — a check once shipped, a dashed
                draft ring while not publicly released. Decorative only. */}
            <span className="insp" aria-hidden="true">
              <span className="insp__dim insp__dim--top" />
              <span className="insp__dim insp__dim--left" />
              <span className="insp__label mono" />
              <span className="insp__ticks" />
              <InspMark draft={p.draft} />
            </span>
          </li>
        ))}
      </ul>

      <div className="carousel__ctrl">
        <button
          className="carousel__btn"
          ref={prevRef}
          onClick={() => scrollByDir(-1)}
          aria-label={ui.prev}
        >
          &larr;
        </button>
        <ol className="carousel__dots" aria-hidden="true">
          {projects.map((p, i) => (
            <li
              key={p.id}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
            />
          ))}
        </ol>
        <button
          className="carousel__btn"
          ref={nextRef}
          onClick={() => scrollByDir(1)}
          aria-label={ui.next}
        >
          &rarr;
        </button>
      </div>

      <ProjectDialog project={active} open={open} onClose={closeDialog} demoDown={demoDown} ui={ui} />
    </div>
  );
}
