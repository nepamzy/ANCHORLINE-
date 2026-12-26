import type { CSSProperties } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Flow } from "@/components/motion/Flow";
import { Seen } from "@/components/motion/Seen";
import { demoProject, demoProgress, demoSummary, demoRecommendations } from "@/content/sample-report-demo";

const barColour = {
  "On Track": "bg-status-ontrack",
  "Minor Delay": "bg-gold-500",
  "Attention Required": "bg-status-attention",
} as const;

export function ReportPreview() {
  return (
    <section className="overflow-clip bg-navy-900 py-20 text-paper sm:py-28 lg:py-32">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+5rem)] lg:self-start">
          <Flow text="Then it lands on your phone" className="t-h2 max-w-[12ch]" />
          <p className="mt-6 max-w-[46ch] text-lg text-paper/80">
            After every visit you get a written report with dated photos and video, on WhatsApp or by email. It says what
            is on track, what is late, and what not to pay for yet.
          </p>
          <Button href="/sample-report" variant="gold" className="mt-8">
            Open the sample report
          </Button>
        </div>

        <Seen className="bg-white p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] sm:p-10 lg:rotate-[1.5deg]">
          <p className="text-sm text-slate">Example only, using a made-up project</p>
          <h3 className="t-h3 mt-1 text-navy-900">{demoProject.projectName}</h3>
          <p className="mt-1 text-slate">
            Visit {demoProject.visitNumber}, {demoProject.visitDate}
          </p>
          <p className="mt-5 text-lg font-semibold text-navy-900">{demoSummary.headline}</p>

          <dl className="mt-7">
            {demoProgress.map((row, i) => (
              <div key={row.area} className="border-t border-line py-3.5">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-navy-900">{row.area}</dt>
                  <dd className="text-sm tabular-nums text-slate">
                    {row.status}, {row.percentComplete}%
                  </dd>
                </div>
                <div className="mt-2 h-1.5 bg-navy-100">
                  <div
                    className={`seen-bar h-full origin-left ${barColour[row.status]}`}
                    style={{ width: `${row.percentComplete}%`, "--i": i } as CSSProperties}
                  />
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-3 bg-gold-100 p-5">
            <p className="font-semibold text-navy-900">What we’d tell you to do next</p>
            <p className="mt-1 text-navy-900">{demoRecommendations[0].action}</p>
          </div>
        </Seen>
      </Container>
    </section>
  );
}
