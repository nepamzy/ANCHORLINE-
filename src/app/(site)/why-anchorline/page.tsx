import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { Flow } from "@/components/motion/Flow";
import { CTABanner } from "@/components/sections/CTABanner";

export const metadata: Metadata = {
  title: "Why Anchorline",
  description:
    "The problem Anchorline Project Partners exists to solve: giving diaspora clients and staged-payment clients real control over a project they can't personally stand in front of.",
  alternates: { canonical: "/why-anchorline" },
};

const audiences = [
  {
    who: "Diaspora Nigerians",
    why: "Building or buying property remotely, often for the first time, usually with savings that took years to put together and no way to physically check on it themselves.",
  },
  {
    who: "Local private clients",
    why: "Staging payments to a contractor and wanting independent confirmation before releasing the next installment. Present in the country, but still not on-site every day.",
  },
  {
    who: "Developers and larger projects",
    why: "Multi-contractor developments that need coordinated, ongoing quality supervision at a scale beyond a single self-build, covered under the Manage tier.",
  },
];

export default function WhyAnchorlinePage() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Why Anchorline" }]} />

      <PageHero
        title="You shouldn’t have to feel powerless about your own money"
        description="The problem we exist to solve, and who we built Anchorline to serve."
        bgImage="/assets/client-photos/pexels-sonu-kumar-1211352235-33862076.jpg"
      />

      <Section>
        <Flow
          text="“How do I know what’s actually happening on my project when I can’t be there myself?”"
          as="p"
          className="t-h1 max-w-[19ch] text-navy-900"
        />
        <div className="mt-14 grid gap-10 text-lg leading-relaxed text-ink lg:mt-20 lg:grid-cols-2 lg:gap-16">
          <p className="max-w-[60ch]">
            If you&apos;re building or investing in property from abroad, there&apos;s usually no reliable way to know
            what&apos;s actually happening with your money and your project. The people you&apos;d naturally ask to check
            for you, family, friends, informal contacts, usually don&apos;t have the technical training to catch what
            actually matters.
          </p>
          <p className="max-w-[60ch]">
            That question sits behind almost every decision our clients make: which contractor to trust, when to release
            the next payment, whether the person telling them &ldquo;it&apos;s going fine&rdquo; actually has a reason to
            say so either way. Photos can be old. Updates can be vague on purpose or by accident. And the one person
            you&apos;re relying on to flag a problem may be the same person who caused it.
          </p>
        </div>
      </Section>

      <Section variant="navy">
        <Flow text="Anchorline exists to close that gap" className="t-mega max-w-[13ch]" />
        <p className="mt-10 max-w-[52ch] text-xl text-paper/80">
          An independent, technically trained set of eyes on your site, reporting to you and only you, so the next
          decision you make is based on what&apos;s actually true, not on what you&apos;ve been told.
        </p>
      </Section>

      <Section>
        <Flow text="Three kinds of clients, one underlying need" className="t-h2 max-w-[18ch] text-navy-900" />
        <ul className="mt-14 border-b border-navy-900/20">
          {audiences.map((a) => (
            <li key={a.who} className="group grid gap-3 border-t border-navy-900/20 py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-10">
              <h3 className="t-h2 link-wide text-navy-900">{a.who}</h3>
              <p className="max-w-[56ch] text-lg text-slate">{a.why}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section variant="offwhite">
        <Flow
          text="This isn’t about hiring a construction expert. It’s about getting your control back."
          className="t-h1 max-w-[18ch] text-navy-900"
        />
        <div className="mt-12 max-w-[64ch] space-y-5 text-lg leading-relaxed text-ink lg:ml-auto">
          <p>
            It&apos;s worth being direct about this: our clients don&apos;t come to us because they woke up wanting a
            technical audit. They come to us because they&apos;re tired of feeling powerless about money they worked hard
            for, sent across an ocean, and can&apos;t personally watch over. The credentials, the report structure, the
            site visits. All of that exists in service of one outcome: you knowing, not guessing, what&apos;s happening
            with your project.
          </p>
          <p>
            If that&apos;s the feeling you recognise, the not-knowing, the hoping the update you got last week was
            actually true, that&apos;s exactly the problem Anchorline was built to remove.
          </p>
        </div>
      </Section>

      <CTABanner />
    </>
  );
}
