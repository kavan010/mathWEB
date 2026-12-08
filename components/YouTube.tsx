"use client";

import { useState } from "react";
import type { Video } from "@/lib/site";

/** Thumbnail first; the real player loads only when clicked. */
export function YouTube({ v }: { v: Video }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="yt">
      <div className="yt-frame">
        {on ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
            title={v.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setOn(true)} aria-label={`Play: ${v.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="yt-play" />
          </button>
        )}
      </div>
      <figcaption>{v.title} <span>· {v.by}</span></figcaption>
    </figure>
  );
}
