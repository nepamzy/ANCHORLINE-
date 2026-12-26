import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Flow } from "@/components/motion/Flow";
import { getContactInfo, whatsappHrefFor } from "@/lib/content";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact / Get a Quote",
  description:
    "Tell us about your project and request a quote from Anchorline Project Partners, or reach us directly on WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { whatsappNumber, contactEmail, images } = await getContactInfo();

  return (
    <>
      <Breadcrumbs items={[{ label: "Contact" }]} />

      <PageHero
        title="Tell us about your project"
        description="We’ll confirm the right tier and visit cadence on a short scoping call."
        bgImage={images.headerImage}
      />

      <Section>
        <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <ContactForm />

          <aside className="self-start bg-navy-900 text-paper lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <div className="p-7 sm:p-9">
              <Flow text="Rather just message us?" className="t-h3" />
              <p className="mt-3 text-paper/80">WhatsApp reaches us just as well as the form.</p>
              <WhatsAppButton href={whatsappHrefFor(whatsappNumber)} number={whatsappNumber} className="mt-5" />
              <p className="mt-5 text-paper/80">{whatsappNumber}</p>
              <a href={`mailto:${contactEmail}`} className="mt-1 inline-block break-all underline underline-offset-4 hover:text-gold-400">
                {contactEmail}
              </a>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
