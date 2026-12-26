import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { Flow } from "@/components/motion/Flow";
import { CTABanner } from "@/components/sections/CTABanner";
import { Container } from "@/components/ui/Container";
import { Photo } from "@/components/ui/Photo";
import { Seen } from "@/components/motion/Seen";
import { SiteFilm } from "@/components/sections/SiteFilm";
import { business } from "@/content/site";
import { getAboutContent } from "@/lib/content";
import { siteVisitPhotos, siteVisitVideos } from "@/content/site-visits";
import { siteVisitSizes } from "@/content/site-visit-sizes";

export const metadata: Metadata = {
  title: "About",
  description:
    "Meet the Principal Consultant behind Anchorline Project Partners' independent construction supervision for diaspora clients.",
  alternates: { canonical: "/about" },
};

type SitePhoto = (typeof siteVisitPhotos)[number];

/** Uncropped photos vary a lot in height, so each one goes to whichever column is shortest so far. */
function balanceColumns(photos: readonly SitePhoto[], count: number): SitePhoto[][] {
  const columns = Array.from({ length: count }, () => ({ height: 0, photos: [] as SitePhoto[] }));
  for (const photo of photos) {
    const [width, height] = siteVisitSizes[photo.src];
    const shortest = columns.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.photos.push(photo);
    shortest.height += height / width + 0.15;
  }
  return columns.map((c) => c.photos);
}

export default async function AboutPage() {
  const aboutContent = await getAboutContent();

  return (
    <>
      <Breadcrumbs items={[{ label: "About" }]} />

      <PageHero
        title={business.name}
        description={business.tagline}
        bgImage={aboutContent.images.headerImage}
      />

      <Section>
        <p className="max-w-[62ch] text-lg leading-relaxed font-medium text-navy-900 lg:text-2xl lg:leading-snug">
          {aboutContent.narrative}
        </p>
        <ul className="mt-14 grid gap-x-12 gap-y-6 lg:grid-cols-2">
          {aboutContent.approach.map((a) => (
            <li key={a} className="border-t-4 border-gold-500 pt-5 text-xl font-semibold text-navy-900">
              {a}
            </li>
          ))}
        </ul>
      </Section>

      <section className="grid bg-offwhite lg:grid-cols-[1fr_1.35fr]">
        <Seen className="relative min-h-[34rem] lg:min-h-[52rem]">
          <div className="seen-rise absolute inset-0">
            <Photo
              src="/assets/film/shot-31.jpg"
              alt="Three-storey concrete frame with block walls rising behind scaffold, Abuja"
              sizes="(min-width: 1024px) 43vw, 100vw"
              position="38% center"
            />
          </div>
        </Seen>
        <div className="flex flex-col justify-center px-5 py-20 sm:px-8 lg:px-16 lg:py-28 xl:pr-[max(3rem,calc((100vw-88rem)/2+3rem))]">
          <Flow text={business.principal} className="t-h1 max-w-[10ch] text-navy-900" />
          <p className="mt-5 text-xl text-navy-900">Founder and lead consultant</p>
          <ul className="mt-10">
            {aboutContent.credentials.map((c) => (
              <li key={c} className="border-t border-navy-900/20 py-4 text-lg text-ink">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="relative h-[60svh] min-h-80">
        <Photo src={aboutContent.images.bodyImage} alt="" sizes="100vw" />
      </div>

      <Section>
        <div className="mb-14 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <Flow
            text={`A real site ${business.principal.split(" ")[0]} worked on`}
            className="t-h1 max-w-[12ch] text-navy-900"
          />
          <p className="max-w-[52ch] text-lg text-slate">
            {siteVisitPhotos[0].siteName}, {siteVisitPhotos[0].location}: one of the projects {business.principal} worked
            on in his construction-management career before founding Anchorline. This is not an Anchorline client project.
          </p>
        </div>
        <div className="grid gap-x-5 sm:grid-cols-3">
          {balanceColumns(siteVisitPhotos, 3).map((column, i) => (
            <div key={i}>
              {column.map((photo) => {
                const [width, height] = siteVisitSizes[photo.src];
                return (
                  <figure key={photo.src} className="mb-8 sm:mb-10">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={width}
                      height={height}
                      sizes="(min-width: 640px) 33vw, 100vw"
                      className="h-auto w-full"
                    />
                    <figcaption className="mt-2.5 font-semibold text-navy-900">{photo.caption}</figcaption>
                  </figure>
                );
              })}
            </div>
          ))}
        </div>
      </Section>

      <section className="overflow-clip bg-navy-950 py-20 sm:py-28">
        <Container>
          <Flow text="The same site, moving" className="t-h2 text-paper" />
        </Container>
        <div
          tabIndex={0}
          role="region"
          aria-label="Site videos"
          className="scrollbar-hide mt-10 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 sm:scroll-px-8 sm:px-8 lg:scroll-px-12 lg:px-12"
        >
          {siteVisitVideos.map((video) => (
            <SiteFilm key={video.src} {...video} />
          ))}
        </div>
      </section>

      <CTABanner />
    </>
  );
}
