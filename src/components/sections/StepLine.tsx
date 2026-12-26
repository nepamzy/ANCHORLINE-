"use client";

import { useRef, useState } from "react";
import { useScrollProgress } from "@/components/motion/useScrollProgress";
import type { HowItWorksStep } from "@/lib/content";

/** The process as one line that draws itself, lighting each step as it arrives. */
export function StepLine({ steps }: { steps: HowItWorksStep[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);

  useScrollProgress(ref, "through", (p) => {
    line.current?.style.setProperty("--p", p.toFixed(4));
    setReached(Math.min(steps.length, Math.floor(p * steps.length + 0.75)));
  });

  return (
    <div ref={ref} className="relative">
      <div
        ref={line}
        aria-hidden
        className="absolute top-0 bottom-0 left-0 w-1 bg-navy-900/12 lg:right-0 lg:bottom-auto lg:h-1 lg:w-auto"
      >
        <div className="h-full w-full origin-top scale-y-[var(--p,0)] bg-gold-500 motion-reduce:transform-none lg:origin-left lg:scale-x-[var(--p,0)] lg:scale-y-100" />
      </div>
      <ol className="grid gap-10 pl-7 lg:grid-flow-col lg:auto-cols-fr lg:gap-8 lg:pt-10 lg:pl-0">
        {steps.map((s, i) => (
          <li
            key={s.step}
            className={`transition-opacity duration-700 motion-reduce:opacity-100 noscript:opacity-100 ${i < reached ? "opacity-100" : "opacity-45"}`}
          >
            <span aria-hidden className="block text-4xl leading-none font-[680] tracking-tighter text-gold-600 tabular-nums [font-stretch:125%]">
              {s.step}
            </span>
            <h3 className="t-h3 mt-4 text-navy-900">{s.title}</h3>
            <p className="mt-2 max-w-[38ch] text-slate">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
