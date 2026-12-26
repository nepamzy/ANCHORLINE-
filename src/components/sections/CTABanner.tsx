import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Flow } from "@/components/motion/Flow";
import { getContactInfo, whatsappHrefFor } from "@/lib/content";

export async function CTABanner() {
  const { whatsappNumber, contactEmail } = await getContactInfo();

  return (
    <section data-has-actions className="bg-gold-500 py-24 text-navy-950 sm:py-32 lg:py-40">
      <Container>
        <Flow text="Ready for eyes on the ground on your project?" className="t-mega max-w-[16ch]" />
        <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:items-end">
          <p className="max-w-[44ch] text-xl">
            Tell us about your project and we&apos;ll confirm the right tier and visit cadence on a short scoping call.
          </p>
          <div className="lg:justify-self-end">
            <div className="flex flex-wrap gap-3">
              <Button href="/contact">Get a quote</Button>
              <WhatsAppButton href={whatsappHrefFor(whatsappNumber)} number={whatsappNumber} />
            </div>
            <a href={`mailto:${contactEmail}`} className="mt-4 inline-block underline underline-offset-4">
              {contactEmail}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
