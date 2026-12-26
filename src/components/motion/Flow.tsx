"use client";

import { useEffect, useRef } from "react";
import { Words } from "./Words";

/**
 * A heading whose words flow in from below as it enters the viewport and
 * out through the top as it leaves, in both scroll directions. Written
 * straight to the DOM so scrolling never triggers a React render.
 */
export function Flow({
  text,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const above = entry.boundingClientRect.top < window.innerHeight / 2;
        el.dataset.flow = entry.isIntersecting ? "in" : above ? "above" : "below";
      },
      { rootMargin: "-17% 0px -8% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} data-flow="below" className={className}>
      <Words text={text} />
    </Tag>
  );
}
