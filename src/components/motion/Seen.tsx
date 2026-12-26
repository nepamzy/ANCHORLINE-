"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marks a block as seen once it scrolls into view; descendants with
 * .seen-rise or .seen-bar (globals.css) then play their entrance once.
 */
export function Seen({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.seen = "true";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-seen="false" className={className}>
      {children}
    </div>
  );
}
