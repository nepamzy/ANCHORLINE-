import { Button } from "@/components/ui/Button";
import { FloatingDock } from "./FloatingDock";
import { contactNav } from "@/content/site";
import { getContactInfo, whatsappHrefFor } from "@/lib/content";

/**
 * Small pill CTAs docked to the bottom edge of the viewport on every
 * public page, replacing the header's WhatsApp/Get a quote buttons per
 * instruction — "hanging on the base" rather than sitting in big boxes
 * up top. The WhatsApp CTA reads "Book a consultation" but still opens
 * the WhatsApp inbox.
 */
export async function FloatingActions() {
  const { whatsappNumber } = await getContactInfo();

  return (
    <FloatingDock>
      <Button
        href={whatsappHrefFor(whatsappNumber)}
        variant="whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Book a consultation on WhatsApp: ${whatsappNumber}`}
        className="pointer-events-auto rounded-full px-5 py-2.5 text-sm shadow-lg"
      >
        Book a consultation
      </Button>
      <Button
        href={contactNav.href}
        variant="gold"
        className="pointer-events-auto rounded-full px-5 py-2.5 text-sm shadow-lg"
      >
        Get a quote
      </Button>
    </FloatingDock>
  );
}
