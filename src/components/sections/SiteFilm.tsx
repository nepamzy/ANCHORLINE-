"use client";

import { useEffect, useRef } from "react";

/** Silent site clip that only downloads and plays while it is on screen. */
export function SiteFilm({ src, poster, caption }: { src: string; poster: string; caption: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="w-[68vw] shrink-0 snap-start sm:w-72 lg:w-80">
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        controls
        preload="none"
        className="aspect-[9/16] w-full bg-navy-950 object-cover"
      />
      <figcaption className="mt-3 font-semibold text-paper">{caption}</figcaption>
    </figure>
  );
}
