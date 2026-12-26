"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { Words } from "@/components/motion/Words";

const HOLD_MS = 3000;
const ENTER_MS = 1200;
const LEAVE_MS = 700;

/**
 * The client's hero sentences, one at a time: words rise in, hold for
 * three seconds, then flow out through the top as the next arrives.
 */
export function HeroLines({
  lines,
  paused,
  className = "",
}: {
  lines: readonly string[];
  paused: boolean;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = setTimeout(
      () => {
        if (leaving) setIndex((i) => (i + 1) % lines.length);
        setLeaving(!leaving);
      },
      leaving ? LEAVE_MS : HOLD_MS + ENTER_MS
    );
    return () => clearTimeout(timer);
  }, [leaving, index, reducedMotion, paused, lines.length]);

  return (
    <div className={className}>
      <p className="sr-only">{lines.join(" ")}</p>
      <p key={index} aria-hidden className={leaving ? "flow-leave" : "flow-load"}>
        <Words text={lines[index]} />
      </p>
    </div>
  );
}
