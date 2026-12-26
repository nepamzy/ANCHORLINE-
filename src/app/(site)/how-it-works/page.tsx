import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { Flow } from "@/components/motion/Flow";
import { CTABanner } from "@/components/sections/CTABanner";
import { getHowItWorksContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "From first enquiry to ongoing site reporting: the five-step client journey for Anchorline Project Partners.",
  alternates: { canonical: "/how-it-works" },
};

export default async function HowItWorksPage() {
  const { steps, images } = await getHowItWorksContent();

  return (
    <>
      <Breadcrumbs items={[{ label: "How It Works" }]} />

      <PageHero
        title="How it works"
        description="From your first message to a report you can act on."
        bgImage={images.headerImage}
        bgPosition="center 30%"
      />

      <Section>
        <ol>
          {steps.map((s) => (
            <li
              key={s.step}
              className="grid items-start gap-x-10 gap-y-4 border-t border-navy-900/20 py-12 first:border-0 first:pt-0 lg:grid-cols-[11rem_1.2fr_1fr] lg:py-16"
            >
              <Flow
                as="p"
                text={String(s.step)}
                className="text-[clamp(3.75rem,6.5vw,6.5rem)] leading-[0.8] font-[680] tracking-tighter text-gold-500 [font-stretch:125%]"
              />
              <Flow text={s.title} className="t-h1 text-navy-900" />
              <p className="max-w-[44ch] text-xl text-slate lg:pt-3">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <CTABanner />
    </>
  );
}
