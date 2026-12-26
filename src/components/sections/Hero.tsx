"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { HeroLines } from "./HeroLines";
import { business, contactNav, heroRotatingLines } from "@/content/site";

/**
 * Homepage opening. The footage stays clear apart from the client's
 * rotating sentences; the pitch sits on a solid navy base directly
 * under it, inside the first screen.
 */
export function Hero({
  heroDescription,
  videoSrc,
  videoSrcMobile,
  poster,
}: {
  heroDescription: string;
  videoSrc: string;
  videoSrcMobile?: string;
  poster?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  function toggleMute() {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }

  function togglePlay() {
    const el = videoRef.current;
    if (paused) el?.play();
    else el?.pause();
    setPaused(!paused);
  }

  const control =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-navy-950/60 text-paper backdrop-blur transition-colors hover:bg-navy-950";

  return (
    <section data-has-actions className="flex min-h-[calc(100svh-var(--header-h))] flex-col bg-navy-950 text-paper">
      <div className="relative min-h-[24rem] flex-1 overflow-hidden">
        {videoSrc && (
          <video
            ref={videoRef}
            poster={poster || undefined}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          >
            {videoSrcMobile && <source src={videoSrcMobile} type="video/mp4" media="(max-width: 767px)" />}
            <source src={videoSrc} type="video/mp4" />
          </video>
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/45 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[88rem] px-5 pb-8 sm:px-8 sm:pb-12 lg:px-12">
          <HeroLines lines={heroRotatingLines} paused={paused} className="t-mega max-w-[15ch] sm:max-w-[17ch]" />
        </div>

        {videoSrc && (
          <div className="absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-8 lg:right-12">
            <button type="button" onClick={togglePlay} aria-label={paused ? "Play" : "Pause"} className={control}>
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                <path d={paused ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} />
              </svg>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className={control}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 10v4h3l5 4V6l-5 4z" fill="currentColor" />
                <path d={muted ? "m16 9.5 5 5m0-5-5 5" : "M16 9a4.5 4.5 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11"} />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div className="mx-auto grid w-full max-w-[88rem] gap-6 px-5 pt-6 pb-10 sm:px-8 lg:grid-cols-[1.1fr_1.2fr_auto] lg:items-end lg:gap-12 lg:px-12">
        <h1 className="t-h3 max-w-[22ch] text-gold-400">{business.tagline}</h1>
        <div>
          <p className="max-w-[58ch] text-paper/80">{heroDescription}</p>
          {videoSrc && (
            <p className="mt-2 text-xs text-paper/55">The footage is a real site, not an Anchorline client project.</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href={contactNav.href} variant="gold">
            Get a quote
          </Button>
          <a href="#the-record" className="min-h-11 content-center font-semibold underline decoration-gold-400 decoration-2 underline-offset-[6px] hover:text-gold-400">
            See what we check
          </a>
        </div>
      </div>
    </section>
  );
}
