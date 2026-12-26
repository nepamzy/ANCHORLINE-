import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Flow } from "@/components/motion/Flow";
import { Seen } from "@/components/motion/Seen";
import { CTABanner } from "@/components/sections/CTABanner";
import { getServicesContent } from "@/lib/content";
import { tierDetails } from "@/content/tier-details";
import { business } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

export function generateStaticParams() {
  return tierDetails.map((t) => ({ tier: t.name.toLowerCase() }));
}

const titleCase = (name: string) => name.charAt(0) + name.slice(1).toLowerCase();

async function findTier(slug: string) {
  const { tiers, images } = await getServicesContent();
  const tier = tiers.find((t) => t.name.toLowerCase() === slug.toLowerCase());
  const detail = tierDetails.find((d) => d.name.toLowerCase() === slug.toLowerCase());
  return tier && detail ? { tier, detail, images } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tier: string }>;
}): Promise<Metadata> {
  const { tier: slug } = await params;
  const found = await findTier(slug);
  if (!found) return { title: "Service Tier" };
  return {
    title: `${titleCase(found.tier.name)}: what the tier covers`,
    description: found.detail.summary,
    alternates: { canonical: `/services/${slug.toLowerCase()}` },
  };
}

export default async function TierDetailPage({ params }: { params: Promise<{ tier: string }> }) {
  const { tier: slug } = await params;
  const found = await findTier(slug);
  if (!found) notFound();
  const { tier, detail, images } = found;
  const others = tierDetails.filter((d) => d.name !== tier.name);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: `${tier.name} — construction oversight`,
    name: `${business.name}: ${tier.name}`,
    description: detail.summary,
    provider: { "@type": "ProfessionalService", name: business.name, url: siteUrl },
    areaServed: ["Abuja", "Federal Capital Territory", "Nigeria"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs items={[{ label: "Services", href: "/services" }, { label: titleCase(tier.name) }]} />

      <PageHero title={titleCase(tier.name)} description={detail.summary} bgImage={images.headerImage} />

      <Section>
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <Flow text="What’s included" className="t-h2 text-navy-900" />
            <ul className="mt-10 border-b border-navy-900/20">
              {detail.whatsIncluded.map((w) => (
                <li key={w} className="border-t border-navy-900/20 py-6 text-xl leading-snug text-navy-900">
                  {w}
                </li>
              ))}
            </ul>
          </div>

          <aside className="self-start bg-navy-900 p-7 text-paper sm:p-9 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <dl className="space-y-6">
              {[
                ["Made for", tier.forWhom],
                ["Visits", detail.cadence],
                ["You receive", detail.deliverable],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="font-semibold text-gold-400">{term}</dt>
                  <dd className="mt-1 text-lg">{value}</dd>
                </div>
              ))}
            </dl>
            <Button href="/contact" variant="gold" className="mt-8 w-full">
              Get a quote for {titleCase(tier.name)}
            </Button>
          </aside>
        </div>
      </Section>

      <section className="grid bg-offwhite lg:grid-cols-2">
        <Seen className="relative min-h-80 lg:order-2 lg:min-h-[36rem]">
          <div className="seen-rise absolute inset-0">
            <Photo src={images.bodyImage} alt="" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        </Seen>
        <div className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:pl-[max(3rem,calc((100vw-88rem)/2+3rem))]">
          <Flow text="It suits you if" className="t-h2 text-navy-900" />
          <ul className="mt-10 max-w-[52ch] space-y-7">
            {detail.bestFor.map((b) => (
              <li key={b} className="border-l-4 border-gold-500 pl-5 text-lg text-ink">
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section>
        <h2 className="text-lg text-slate">Compare with</h2>
        <div className="mt-4 grid gap-10 sm:grid-cols-2">
          {others.map((o) => (
            <Link key={o.name} href={`/services/${o.name.toLowerCase()}`} className="group block">
              <span className="t-h1 link-wide block text-navy-900">{titleCase(o.name)}</span>
              <span className="mt-3 block max-w-[48ch] text-slate">{o.summary}</span>
            </Link>
          ))}
        </div>
      </Section>

      <CTABanner />
    </>
  );
}
