"use client";

import { useRef, useState } from "react";
import { useScrollProgress } from "@/components/motion/useScrollProgress";
import { Words } from "@/components/motion/Words";

const told = ["“It’s going fine.”", "“We’re nearly finished.”", "“Just send the next payment.”"];
const answer = "Or you could actually know.";
const STEPS = told.length + 1;

/**
 * Pinned scene: the vague updates people building from abroad live on
 * flow through one after another, then the room turns navy for the
 * answer. With reduced motion all four simply stack.
 */
export function ToldScene() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  useScrollProgress(ref, "pinned", (p) => setStep(Math.min(STEPS - 1, Math.floor(p * STEPS))));

  const answered = step === STEPS - 1;
  const state = (i: number) => (i === step ? "in" : i < step ? "above" : "below");

  return (
    <section ref={ref} className="scene relative h-[340svh]">
      <div
        className={`scene-stage flex flex-col justify-center transition-colors duration-700 motion-reduce:bg-navy-900 noscript:bg-navy-900 motion-reduce:py-24 noscript:py-24 motion-reduce:text-paper noscript:text-paper ${
          answered ? "bg-navy-900 text-paper" : "bg-paper text-navy-900"
        }`}
      >
        <div className="mx-auto w-full max-w-[88rem] px-5 sm:px-8 lg:px-12">
          <p className={`text-lg transition-colors duration-700 sm:text-xl ${answered ? "text-gold-400" : "text-slate motion-reduce:text-gold-400 noscript:text-gold-400"}`}>
            {answered ? "What we do instead" : "What you get told when you can’t be there"}
          </p>
          <div className="mt-6 grid motion-reduce:gap-8 noscript:gap-8">
            {[...told, answer].map((line, i) => (
              <p
                key={line}
                data-flow={state(i)}
                className="t-giant col-start-1 row-start-1 max-w-[13ch] motion-reduce:row-start-auto noscript:row-start-auto"
              >
                <Words text={line} />
              </p>
            ))}
          </div>
          <p
            className={`mt-8 max-w-[46ch] text-lg text-paper/80 transition-opacity delay-300 duration-700 motion-reduce:opacity-100 noscript:opacity-100 sm:text-xl ${
              answered ? "opacity-100" : "opacity-0"
            }`}
          >
            An independent, technically trained set of eyes on your site, reporting to you and only you.
          </p>
        </div>
      </div>
    </section>
  );
}
