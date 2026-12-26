"use client";

import { useRouter } from "next/navigation";

/** Returns to wherever the visitor came from, or home when the page was opened directly from a link. */
export function BackLink() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy-900 hover:text-navy-700"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-current">
        <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
      </svg>
      Back
    </button>
  );
}
