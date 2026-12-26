"use client";

import { useEffect, useRef, type RefObject } from "react";

type Mode = "pinned" | "through";

/**
 * Reports how far an element has been scrolled, 0 to 1. "pinned" runs
 * while a tall section's stage is stuck to the viewport; "through" runs
 * from the element's top reaching 80% of the viewport height to its
 * bottom reaching 55%. Only listens while the element is on screen.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: Mode, onProgress: (p: number) => void) {
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw =
        mode === "pinned"
          ? -rect.top / Math.max(1, rect.height - vh)
          : (vh * 0.8 - rect.top) / Math.max(1, rect.height + vh * 0.25);
      callback.current(Math.min(1, Math.max(0, raw)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    const observer = new IntersectionObserver(([entry]) => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      }
      schedule();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, mode]);
}
