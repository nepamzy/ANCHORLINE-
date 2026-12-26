import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { CTABanner } from "@/components/sections/CTABanner";
import { getFAQContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Common questions about working with Anchorline Project Partners from abroad.",
  alternates: { canonical: "/faq" },
};

export default async function FAQPage() {
  const { items: faqItems, images } = await getFAQContent();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs items={[{ label: "FAQ" }]} />

      <PageHero title="Frequently asked questions" bgImage={images.headerImage} />

      <Section>
        <div className="border-b border-navy-900/20">
          {faqItems.map((item) => (
            <details key={item.question} className="faq group border-t border-navy-900/20">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-7 marker:content-none lg:py-9">
                <span className="t-h3 link-wide max-w-[34ch] text-navy-900">{item.question}</span>
                <span
                  aria-hidden="true"
                  className="relative h-11 w-11 shrink-0 rounded-full bg-navy-900/8 transition-[background-color,rotate] duration-500 group-open:rotate-45 group-open:bg-gold-500 group-hover:bg-gold-500"
                >
                  <span className="absolute top-1/2 left-1/2 h-0.5 w-4 -translate-1/2 bg-navy-900" />
                  <span className="absolute top-1/2 left-1/2 h-4 w-0.5 -translate-1/2 bg-navy-900" />
                </span>
              </summary>
              <p className="max-w-[62ch] pb-9 text-lg leading-relaxed text-ink">{item.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <CTABanner />
    </>
  );
}
