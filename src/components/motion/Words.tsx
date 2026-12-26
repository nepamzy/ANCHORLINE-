import type { CSSProperties } from "react";

/** Splits text into the per-word slots the flow animations in globals.css act on. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(/\s+/).map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="flow-w">
        <span className="flow-i" style={{ "--i": from + i } as CSSProperties}>
          {word}
        </span>
      </span>
    </span>
  ));
}
