import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { business, contactNav } from "@/content/site";
import { getContactInfo, whatsappHrefFor } from "@/lib/content";

const links = [
  { label: "About", href: "/about" },
  { label: "Why Anchorline", href: "/why-anchorline" },
  { label: "Services", href: "/services" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Sample report", href: "/sample-report" },
  { label: "Coverage area", href: "/coverage-area" },
  { label: "FAQ", href: "/faq" },
  { label: "Get a quote", href: contactNav.href },
];

export async function Footer() {
  const { whatsappNumber, contactEmail } = await getContactInfo();
  const linkClass = "link-wide inline-block py-1 hover:text-gold-400";

  return (
    <footer data-has-actions className="bg-navy-950 pt-20 pb-16 text-paper">
      <Container>
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <span className="inline-block rounded-control bg-paper p-3">
              <Image src="/assets/logo/anchorline-mark.png" alt="" width={443} height={457} className="h-14 w-auto" />
            </span>
            <p className="t-h3 mt-6 max-w-[18ch]">{business.tagline}</p>
          </div>

          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 self-start text-paper/85">
            {links.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <address className="space-y-1 text-paper/85 not-italic">
            <p>
              <a href={whatsappHrefFor(whatsappNumber)} target="_blank" rel="noopener noreferrer" className={linkClass}>
                WhatsApp {whatsappNumber}
              </a>
            </p>
            <p>
              <a href={`mailto:${contactEmail}`} className={linkClass}>
                {contactEmail}
              </a>
            </p>
            <p className="pt-3 text-paper/65">
              {business.location}
              <br />
              Principal consultant: {business.principal}
            </p>
          </address>
        </div>

        <p className="mt-16 text-sm text-paper/60">
          © {new Date().getFullYear()} {business.name}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
