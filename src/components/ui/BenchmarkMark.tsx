/**
 * The site's one recurring signature mark: a surveyor's benchmark
 * symbol (the engraved disc-and-tick used to record a fixed, verified
 * reference point) — literally what Anchorline does for a client's
 * build. Used beside section openers in place of a text eyebrow label,
 * never as standalone decoration.
 */
export function BenchmarkMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="10" r="6.25" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2.5 10h5.3M16.2 10h5.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 16.25V21M9.5 18.5 12 21l2.5-2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
