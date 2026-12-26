import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { Flow } from "@/components/motion/Flow";
import { CTABanner } from "@/components/sections/CTABanner";
import { TierStoreys } from "@/components/sections/TierStoreys";
import { tierDetails } from "@/content/tier-details";
import { getServicesContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services: Watch, Verify, Manage",
  description:
    "Three tiers of independent construction oversight and quantity surveying: Watch, Verify, and Manage. Fees tailored to project scope, location, and visit frequency.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const { tiers, images } = await getServicesContent();

  return (
    <>
      <Breadcrumbs items={[{ label: "Services" }]} />

      <PageHero
        title="Watch. Verify. Manage."
        description="Each tier stands on the one before it. Fees are tailored to project scope, location, and visit frequency."
        bgImage={images.headerImage}
      />

      <Section>
        <TierStoreys tiers={tiers} />
      </Section>

      <Section variant="offwhite">
        <Flow text="How often, and what you receive" className="t-h2 max-w-[16ch] text-navy-900" />
        <div className="mt-12 border-b border-navy-900/20">
          {tierDetails.map((d) => (
            <div key={d.name} className="grid gap-x-10 gap-y-3 border-t border-navy-900/20 py-7 lg:grid-cols-[0.6fr_1fr_1.4fr]">
              <h3 className="t-h3 text-navy-900">{d.name.charAt(0) + d.name.slice(1).toLowerCase()}</h3>
              <p className="text-lg text-ink">{d.cadence}</p>
              <p className="text-lg text-slate">{d.deliverable}</p>
            </div>
          ))}
        </div>
      </Section>

      <CTABanner />
    </>
  );
}
