import type { Metadata } from "next";
import Link from "next/link";
import { preload } from "react-dom";
import { Section } from "@/components/ui/Section";
import { Flow } from "@/components/motion/Flow";
import { CTABanner } from "@/components/sections/CTABanner";
import { Hero } from "@/components/sections/Hero";
import { ToldScene } from "@/components/sections/ToldScene";
import { BuildRecord } from "@/components/sections/BuildRecord";
import { TierStoreys } from "@/components/sections/TierStoreys";
import { ReportPreview } from "@/components/sections/ReportPreview";
import { WhyAnchorlineList } from "@/components/sections/WhyAnchorlineList";
import { StepLine } from "@/components/sections/StepLine";
import { business } from "@/content/site";
import { getHomeContent, getHowItWorksContent, getServicesContent, getContactInfo } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Independent Construction Oversight for Diaspora Clients in Nigeria",
  description:
    "Independent site verification, quantity surveying, and project management for clients building or investing in property in Nigeria, from wherever they are.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const { heroDescription, positioning, images: homeImages } = await getHomeContent();
  const { tiers } = await getServicesContent();
  const { steps } = await getHowItWorksContent();
  const { contactEmail } = await getContactInfo();

  if (homeImages.heroVideoPoster) preload(homeImages.heroVideoPoster, { as: "image", fetchPriority: "high" });

  // Structured data uses only facts stated in the client brief — no
  // address, ratings, or hours are included because the brief doesn't
  // supply them, and none of that is invented here.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: business.name,
    description:
      "Independent construction oversight, quantity surveying, and project management for diaspora and private clients building in Nigeria.",
    url: siteUrl,
    email: contactEmail,
    areaServed: ["Abuja", "Federal Capital Territory", "Nigeria"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Hero
        heroDescription={heroDescription}
        videoSrc={homeImages.heroVideo}
        videoSrcMobile={homeImages.heroVideoMobile}
        poster={homeImages.heroVideoPoster}
      />

      <ToldScene />
      <BuildRecord />

      <Section>
        <div className="mb-16 grid gap-6 lg:mb-20 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <Flow text="Choose how closely we watch" className="t-h1 max-w-[12ch] text-navy-900" />
          <p className="max-w-[44ch] text-lg text-slate">
            Three tiers, each built on the one below. Fees are tailored to project scope, location, and visit frequency.
          </p>
        </div>
        <TierStoreys tiers={tiers} />
      </Section>

      <ReportPreview />

      <Section variant="offwhite">
        <Flow text="Why us, and not a friend with a phone" className="t-h1 mb-14 max-w-[17ch] text-navy-900 lg:mb-20" />
        <WhyAnchorlineList items={positioning} />
      </Section>

      <Section>
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 lg:mb-20">
          <Flow text="It starts with a message" className="t-h1 max-w-[13ch] text-navy-900" />
          <Link
            href="/how-it-works"
            className="font-semibold text-navy-900 underline decoration-gold-500 decoration-2 underline-offset-[6px]"
          >
            How each step works
          </Link>
        </div>
        <StepLine steps={steps} />
      </Section>

      <CTABanner />
    </>
  );
}
