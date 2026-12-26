import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Words } from "@/components/motion/Words";
import { getServicesContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Page Not Found",
};

// Top-level not-found boundary: catches any URL that doesn't match a
// route. (site)/layout.tsx doesn't wrap this, so Header/Footer are
// rendered directly here to keep the same chrome on a 404 as everywhere
// else on the site.
export default async function NotFound() {
  const { tiers } = await getServicesContent();

  return (
    <>
      <Header tiers={tiers} />
      <main className="flex-1">
        <Container className="flex min-h-[50vh] flex-col items-start justify-center py-24 sm:py-32">
          <h1 className="t-h1 flow-load max-w-[14ch] text-navy-900">
            <Words text="We couldn’t find that page" />
          </h1>
          <p className="mt-4 max-w-lg text-slate">
            The page you&apos;re looking for may have moved or no longer exists. Here are a few places to
            start instead.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/" variant="primary">
              Back to homepage
            </Button>
            <Button href="/services" variant="secondary">
              View services
            </Button>
            <Button href="/contact" variant="secondary">
              Contact us
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
