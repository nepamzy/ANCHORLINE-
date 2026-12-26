import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { Flow } from "@/components/motion/Flow";
import { CTABanner } from "@/components/sections/CTABanner";
import { AbujaMapEmbed } from "@/components/sections/AbujaMapEmbed";
import { getCoverageAreaContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Coverage Area",
  description:
    "Abuja-based construction oversight with arranged coverage for FCT and interstate projects across Nigeria.",
  alternates: { canonical: "/coverage-area" },
};

export default async function CoverageAreaPage() {
  const coverageArea = await getCoverageAreaContent();

  return (
    <>
      <Breadcrumbs items={[{ label: "Coverage Area" }]} />

      <PageHero
        title="Based in Abuja, arranged nationwide"
        description={coverageArea.intro}
        bgImage={coverageArea.images.headerImage}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <Flow text="Outside the FCT" className="t-h2 text-navy-900" />
            <div className="mt-8 max-w-[52ch] space-y-6 text-lg leading-relaxed text-ink">
              {coverageArea.points.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <AbujaMapEmbed />
        </div>
      </Section>

      <CTABanner />
    </>
  );
}
