import Link from "next/link";
import type { CSSProperties } from "react";
import { Seen } from "@/components/motion/Seen";
import { tierDetails } from "@/content/tier-details";
import type { Tier } from "@/lib/content";

const fills: Record<Tier["name"], string> = {
  WATCH: "bg-navy-700 text-paper",
  VERIFY: "bg-gold-500 text-navy-950",
  MANAGE: "bg-navy-900 text-paper",
};

const titleCase = (name: string) => name.charAt(0) + name.slice(1).toLowerCase();

/**
 * The tiers are cumulative (Verify includes all of Watch, Manage all of
 * Verify), so they are drawn as buildings: each one stands on the
 * storeys of the tiers before it.
 */
export function TierStoreys({ tiers }: { tiers: Tier[] }) {
  return (
    <Seen className="grid gap-16 lg:grid-cols-3 lg:items-end lg:gap-5">
      {tiers.map((tier, column) => {
        const detail = tierDetails.find((d) => d.name === tier.name);
        const adds = column === 0 ? detail?.whatsIncluded : detail?.whatsIncluded.slice(1);
        return (
          <Link key={tier.name} href={`/services/${tier.name.toLowerCase()}`} className="group block">
            <h3 className="t-h2 link-wide text-navy-900">{titleCase(tier.name)}</h3>
            <p className="mt-2 font-semibold text-navy-900">
              {tier.forWhom}
              {tier.name === "VERIFY" && <span className="font-normal text-slate"> (most popular)</span>}
            </p>
            <p className="mt-2 max-w-[42ch] text-slate">{tier.includes}</p>

            <div className="mt-6 grid gap-1.5">
              <div
                style={{ "--i": column * 2 } as CSSProperties}
                className={`seen-rise p-6 transition-[padding] duration-500 lg:min-h-[19rem] lg:group-hover:pl-9 ${fills[tier.name]}`}
              >
                <ul className="space-y-3">
                  {adds?.map((item) => (
                    <li key={item} className="border-t border-current/25 pt-3 leading-snug first:border-0 first:pt-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {tiers
                .slice(0, column)
                .reverse()
                .map((below, depth) => (
                  <div
                    key={below.name}
                    style={{ "--i": column * 2 - depth - 1 } as CSSProperties}
                    className="seen-rise flex min-h-16 items-center border-2 border-navy-900/25 px-6 font-semibold text-navy-900 lg:min-h-28"
                  >
                    Everything in {titleCase(below.name)}
                  </div>
                ))}
            </div>
            <span className="mt-4 inline-block font-semibold text-navy-900 underline decoration-gold-500 decoration-2 underline-offset-[6px]">
              What {titleCase(tier.name)} covers
            </span>
          </Link>
        );
      })}
    </Seen>
  );
}
