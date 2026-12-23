"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { track } from "@/lib/client/analytics";
import type { Screenshot } from "@/lib/types";

/**
 * Thumbnail grid with a lightbox built on <dialog>: the browser handles the
 * focus trap, Escape and the backdrop; arrow keys move between screenshots.
 */
export function ScreenshotGallery({ screenshots, gameSlug, gameName }: { screenshots: Screenshot[]; gameSlug: string; gameName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const count = screenshots.length;
  const current = screenshots[index];

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
    track("gallery_open", { game_slug: gameSlug, index: i + 1 });
  };
  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {screenshots.map((s, i) => (
          <li key={s.id}>
            <button type="button" onClick={() => open(i)} className="group relative block aspect-video w-full overflow-hidden border border-ink" aria-label={`Open screenshot ${i + 1} of ${count}`}>
              <Image src={s.url} alt="" fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw" unoptimized={s.url.startsWith("/demo/")} className="object-cover transition duration-300 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${gameName} screenshots`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto w-[min(92vw,1200px,calc((100dvh-6rem)*16/9))] max-w-none overflow-visible bg-transparent p-0 text-ink"
      >
        {current && (
          <figure>
            <div className="relative aspect-video overflow-hidden bg-black">
              <Image src={current.url} alt={`${gameName}, screenshot ${index + 1}`} fill sizes="92vw" loading="eager" unoptimized={current.url.startsWith("/demo/")} className="object-contain" />
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-ink bg-bg/90 text-ink transition hover:bg-accent hover:text-accent-ink"
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 5l-7 7 7 7" strokeLinecap="square" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-ink bg-bg/90 text-ink transition hover:bg-accent hover:text-accent-ink"
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 5l7 7-7 7" strokeLinecap="square" />
                    </svg>
                  </button>
                </>
              )}
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-3 text-sm text-muted">
              <span className="tabular">
                {index + 1} / {count}
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => step(-1)} className="rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-ink">
                  ← Prev
                </button>
                <button type="button" onClick={() => step(1)} className="rounded-full border border-line px-4 py-1.5 hover:border-accent hover:text-ink">
                  Next →
                </button>
                <button type="button" onClick={() => dialogRef.current?.close()} className="rounded-full bg-accent px-4 py-1.5 font-semibold text-accent-ink">
                  Close
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
