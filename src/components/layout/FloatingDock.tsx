"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

/**
 * Docks the quick actions to the bottom of the screen, and steps aside
 * while a section marked data-has-actions (which offers the same
 * buttons in place) is on screen.
 */
export function FloatingDock({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        setCovered(visible.size > 0);
      },
      { rootMargin: "-20% 0px 0px 0px" }
    );
    document.querySelectorAll("[data-has-actions]").forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      setCovered(false);
    };
  }, [pathname]);

  return (
    <div
      inert={covered}
      className={`pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center gap-2 px-4 transition-[translate,opacity] duration-500 ease-[var(--ease-out)] sm:justify-end sm:px-6 ${
        covered ? "translate-y-24 opacity-0" : ""
      }`}
    >
      {children}
    </div>
  );
}
