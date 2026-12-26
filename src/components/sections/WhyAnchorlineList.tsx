"use client";

import { useState } from "react";
import type { PositioningItem } from "@/lib/content";
import { positioningDetails } from "@/content/positioning-details";

/** Each point is a full-width row; opening one widens its title and reveals the longer explanation. */
export function WhyAnchorlineList({ items }: { items: PositioningItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="border-b border-navy-900/20">
      {items.map((item, i) => {
        const open = openIndex === i;
        const detail = positioningDetails[item.title];
        return (
          <div key={item.title} className="border-t border-navy-900/20">
            <h3>
              <button
                type="button"
                onClick={() => setOpenIndex(open ? null : i)}
                aria-expanded={open}
                className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-6 text-left lg:grid-cols-[1.15fr_1fr_auto] lg:py-8"
              >
                <span
                  className="t-h2 link-wide text-navy-900"
                  style={open ? { fontStretch: "125%" } : undefined}
                >
                  {item.title}
                </span>
                <span className="order-3 col-span-2 max-w-[46ch] text-lg text-slate lg:order-none lg:col-span-1">
                  {item.body}
                </span>
                <span
                  aria-hidden
                  className={`relative h-11 w-11 shrink-0 rounded-full transition-[background-color,rotate] duration-500 ${
                    open ? "rotate-45 bg-gold-500" : "bg-navy-900/8 group-hover:bg-gold-500"
                  }`}
                >
                  <span className="absolute top-1/2 left-1/2 h-0.5 w-4 -translate-1/2 bg-navy-900" />
                  <span className="absolute top-1/2 left-1/2 h-4 w-0.5 -translate-1/2 bg-navy-900" />
                </span>
              </button>
            </h3>
            {detail && (
              <div
                inert={!open}
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[68ch] pb-10 text-lg leading-relaxed text-ink">{detail}</p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
