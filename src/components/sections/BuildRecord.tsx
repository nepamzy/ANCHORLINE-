"use client";

import { useRef, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { Words } from "@/components/motion/Words";
import { useScrollProgress } from "@/components/motion/useScrollProgress";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { buildRecord } from "@/content/build-record";
import { siteVisitPhotos } from "@/content/site-visits";
import { business } from "@/content/site";

/**
 * One building from hole to envelope, scrubbed by scroll. Each stage's
 * photo rises over the last, and the gold staff on the seam climbs with it.
 */
export function BuildRecord() {
  const ref = useRef<HTMLElement>(null);
  const staff = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const [picked, setPicked] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  // With reduced motion nothing is pinned, so the stage list is a plain picker.
  const step = reducedMotion ? picked : scrolled;

  useScrollProgress(ref, "pinned", (p) => {
    if (staff.current) staff.current.style.transform = `scaleY(${p})`;
    setScrolled(Math.min(buildRecord.length - 1, Math.floor(p * buildRecord.length)));
  });

  function goTo(i: number) {
    const el = ref.current;
    if (reducedMotion || !el) return setPicked(i);
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / buildRecord.length) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  }

  return (
    <section id="the-record" ref={ref} className="scene relative scroll-mt-[var(--header-h)] h-[620svh] bg-navy-950 text-paper">
      <div className="scene-stage grid grid-rows-[52%_1fr] lg:grid-cols-[1fr_1.15fr] lg:grid-rows-1 motion-reduce:min-h-[80svh]">
        <div className="relative order-2 flex flex-col justify-between gap-6 px-5 pt-6 pb-24 sm:px-8 lg:order-1 lg:px-12 lg:py-12 xl:pl-[max(3rem,calc((100vw-88rem)/2+3rem))]">
          <h2 className="max-w-[30ch] text-paper/80 lg:text-lg">
            Every stage of a build raises a question worth asking before you pay. We ask it on site.
          </h2>

          <div className="grid">
            {buildRecord.map((s, i) => (
              <p
                key={s.stage}
                data-flow={i === step ? "in" : i < step ? "above" : "below"}
                className={`t-h2 col-start-1 row-start-1 self-end max-w-[15ch] ${i === step ? "" : "motion-reduce:hidden noscript:hidden"}`}
              >
                <Words text={s.question} />
              </p>
            ))}
          </div>

          <ol className="hidden grid-cols-2 gap-x-6 text-sm motion-reduce:grid lg:grid lg:grid-cols-3">
            {buildRecord.map((s, i) => (
              <li key={s.stage}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={`min-h-11 text-left font-semibold transition-colors duration-500 hover:text-paper ${
                    i === step ? "text-gold-400" : i < step ? "text-paper/80" : "text-paper/45"
                  }`}
                >
                  {s.stage}
                </button>
              </li>
            ))}
          </ol>
          <p className="font-semibold text-gold-400 motion-reduce:hidden lg:hidden">{buildRecord[step].stage}</p>
        </div>

        <div className="relative order-1 overflow-hidden bg-navy-900 lg:order-2">
          {buildRecord.map((s, i) => (
            <div
              key={s.stage}
              className="absolute inset-0 transition-[clip-path] duration-1000 ease-[var(--ease-out)] motion-reduce:transition-none"
              style={{ clipPath: i <= step ? "inset(0)" : "inset(100% 0 0 0)" }}
            >
              <Photo
                src={s.src}
                alt={s.alt}
                sizes="(min-width: 1024px) 54vw, 100vw"
                position={s.position}
                className={`transition-transform duration-[1800ms] ease-[var(--ease-out)] motion-reduce:transition-none ${i <= step ? "scale-100" : "scale-125"}`}
              />
            </div>
          ))}
          <div ref={staff} aria-hidden className="absolute bottom-0 left-0 h-full w-1.5 origin-bottom scale-y-0 bg-gold-500" />
          <p className="absolute top-3 right-3 max-w-[34ch] rounded-control bg-navy-950/85 px-3 py-2 text-xs leading-snug text-paper lg:top-5 lg:right-5">
            {siteVisitPhotos[0].siteName}, Abuja. {business.principal.split(" ")[0]} worked on it before founding
            Anchorline. It is not an Anchorline client project.
          </p>
        </div>
      </div>
    </section>
  );
}
