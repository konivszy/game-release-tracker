"use client";

import Image from "next/image";
import { useState } from "react";
import { track } from "@/lib/client/analytics";
import type { Trailer } from "@/lib/types";

/**
 * Click-to-play facade: the page ships a poster image, not a 50 MB video.
 * The video element (and its download) only exists after the click, and
 * small screens get the 480p file when RAWG has one.
 */
export function TrailerPlayer({ trailer, gameSlug, gameName }: { trailer: Trailer; gameSlug: string; gameName: string }) {
  const [src, setSrc] = useState<string | null>(null);

  const play = () => {
    const small = window.matchMedia("(max-width: 640px)").matches;
    setSrc(small && trailer.src480 ? trailer.src480 : trailer.srcMax);
    track("trailer_play", { game_slug: gameSlug });
  };

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface">
      {src ? (
        <video src={src} poster={trailer.poster} controls autoPlay playsInline className="h-full w-full bg-black" aria-label={`${gameName}: ${trailer.name}`} />
      ) : (
        <button type="button" onClick={play} className="group absolute inset-0 h-full w-full" aria-label={`Play ${trailer.name} for ${gameName}`}>
          <Image src={trailer.poster} alt="" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-ink shadow-2xl transition group-hover:scale-110">
            <svg aria-hidden viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="absolute bottom-4 left-4 text-left text-sm font-semibold">{trailer.name}</span>
        </button>
      )}
    </div>
  );
}
