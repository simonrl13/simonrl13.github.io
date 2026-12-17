"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";

/* Click-to-load project video: a self-hosted poster until play is pressed,
   then the youtube-nocookie player. Nothing reaches YouTube before the click
   (the smoke test checks it; CSP frame-src allows only that origin). */
export default function VideoFacade({
  video,
  title,
  labels,
}: {
  video: NonNullable<Project["video"]>;
  title: string;
  labels: { playVideo: string; videoFrame: string };
}) {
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
          title={`${title}, ${labels.videoFrame}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          className="video__play"
          aria-label={`${labels.playVideo}: ${title} (${video.seconds} s)`}
          onClick={() => setPlaying(true)}
        >
          {/* pre-sized, compressed by hand (images are unoptimized site-wide) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={video.poster} alt="" width={960} height={540} loading="lazy" decoding="async" />
          <span className="video__icon" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
