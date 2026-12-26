import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { ClientContentPlaceholder } from "@/components/ui/ClientContentPlaceholder";
import { CTABanner } from "@/components/sections/CTABanner";
import { SampleReportTabs } from "@/components/sections/SampleReportTabs";
import { getSession } from "@/lib/auth";
import { getSampleReportAsset } from "@/lib/content";
import { demoProject } from "@/content/sample-report-demo";

export const metadata: Metadata = {
  title: "Sample Report",
  description:
    "See the structure of an Anchorline site verification report: summary, photo/video documentation, progress assessment, and recommendations.",
  alternates: { canonical: "/sample-report" },
};

export default async function SampleReportPage() {
  const session = await getSession();
  const { images } = await getSampleReportAsset();

  return (
    <>
      <Breadcrumbs items={[{ label: "Sample Report" }]} />

      <PageHero
        title="What you’ll receive after every visit"
        description={`This is an example, not a real client’s report. It uses a made-up project (${demoProject.projectName}) to show the structure and level of detail you can expect.`}
        bgImage={images.headerImage}
        bgPosition="center 30%"
      />

      <Section>
        {session && (
          <div className="mb-10">
            <ClientContentPlaceholder label="Visible only to you: the real anonymised sample report (PDF/images) is still pending from the client. Public visitors do not see this note, only the illustrative report below." />
          </div>
        )}
        <SampleReportTabs />
      </Section>

      <CTABanner />
    </>
  );
}
