"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Photo } from "@/components/ui/Photo";
import { documentationPhotos } from "@/content/report-documentation-photos";
import { Words } from "@/components/motion/Words";
import { sampleReportSections, progressAssessmentAreas } from "@/content/site";
import {
  demoProject,
  demoSummary,
  demoProgress,
  demoCostNotes,
  demoRecommendations,
  demoNextVisit,
} from "@/content/sample-report-demo";

/**
 * Interactive tabbed sample report. Each tab uses a distinct layout
 * (facts sidebar, media grid, status table, milestone timeline,
 * priority list, date card) so the report reads as a real deliverable
 * rather than six identical text blocks. All content is the fictional
 * "Agnese Corps" demo project (see src/content/sample-report-demo.ts) —
 * not a real Anchorline client. Photo/video slots are labelled
 * placeholders; real report imagery is provided separately.
 */
export function SampleReportTabs() {
  const [active, setActive] = useState(0);
  const section = sampleReportSections[active];

  return (
    <div className="grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-16">
      <div role="tablist" aria-label="Sample report sections" className="grid self-start sm:grid-cols-2 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:grid-cols-1">
        {sampleReportSections.map((s, i) => (
          <button
            key={s.title}
            role="tab"
            type="button"
            id={`report-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`report-panel-${i}`}
            onClick={() => setActive(i)}
            className={`min-h-12 border-l-4 py-2.5 pr-3 pl-4 text-left text-lg font-semibold transition-[border-color,color,padding] duration-300 ${
              active === i
                ? "border-gold-500 pl-6 text-navy-900"
                : "border-navy-900/15 text-slate hover:border-navy-900/40 hover:text-navy-900"
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`report-panel-${active}`}
        aria-labelledby={`report-tab-${active}`}
        className="min-w-0"
      >
        <p className="text-slate">
          {demoProject.projectName}, visit {demoProject.visitNumber}, {demoProject.visitDate}
        </p>
        <h2 key={active} className="flow-load t-h2 mt-2 text-navy-900">
          <Words text={section.title} />
        </h2>
        <p className="mt-4 max-w-[60ch] text-lg text-slate">{section.body}</p>

        <div key={`panel-${active}`} className="mt-10 animate-fade-up motion-reduce:animate-none">
          {active === 0 && <SummaryPanel />}
          {active === 1 && <DocumentationPanel />}
          {active === 2 && <ProgressPanel />}
          {active === 3 && <CostPanel />}
          {active === 4 && <RecommendationsPanel />}
          {active === 5 && <NextVisitPanel />}
        </div>
      </div>
    </div>
  );
}

function SummaryPanel() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div>
        <p className="t-h3 text-navy-900">{demoSummary.headline}</p>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ink">{demoSummary.overview}</p>
      </div>
      <div className="bg-offwhite p-6">
        <p className="font-semibold text-navy-900">Visit facts</p>
        <dl className="mt-4 space-y-3">
          {demoSummary.facts.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-slate">{f.label}</dt>
              <dd className="font-medium text-navy-900">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function DocumentationPanel() {
  const [openArea, setOpenArea] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const openPhotos = openArea ? documentationPhotos[openArea] : undefined;

  function openGallery(area: string) {
    setOpenArea(area);
    setPhotoIndex(0);
  }

  return (
    <div>
      <p className="text-sm text-slate">
        Every visit is documented with dated photos and video, labelled by area. The images below are
        illustrative (AI-generated representative construction photography, not real Agnese Corps site
        photos) to show how documentation is organised in the real report; the client&apos;s own report
        imagery is supplied separately. Tap a category to see more angles.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {progressAssessmentAreas.map((area, i) => {
          const photos = documentationPhotos[area] ?? [];
          const cover = photos[0];
          return (
            <button
              key={area}
              type="button"
              onClick={() => openGallery(area)}
              disabled={photos.length === 0}
              className="group text-left disabled:cursor-default"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-navy-100">
                {cover && (
                  <Photo
                    src={cover.url}
                    alt={cover.alt}
                    sizes="(min-width: 1024px) 20rem, (min-width: 640px) 50vw, 100vw"
                    className="transition-transform duration-700 ease-[var(--ease-out)] motion-safe:group-hover:scale-105"
                  />
                )}
                {photos.length > 1 && (
                  <span className="absolute right-2 bottom-2 bg-navy-950/85 px-2.5 py-1 text-xs font-semibold text-white">
                    {photos.length} photos
                  </span>
                )}
              </div>
              <div className="pt-3">
                <p className="font-semibold text-navy-900">{area}</p>
                <p className="text-sm text-slate">
                  {demoProject.visitDate}, level {Math.min(3, i + 1)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {openArea && openPhotos && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={openArea}
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/70 p-0 sm:items-center sm:p-6"
          onClick={() => setOpenArea(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-card bg-paper shadow-lg sm:rounded-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-950 sm:rounded-t-card">
              <Photo src={openPhotos[photoIndex].url} alt={openPhotos[photoIndex].alt} sizes="(min-width: 672px) 42rem, 100vw" />
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold text-navy-900">
                  {openArea}
                  {openPhotos.length > 1 &&
                    ` (${photoIndex + 1} / ${openPhotos.length})`}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenArea(null)}
                  aria-label="Close"
                  className="min-h-11 min-w-11 rounded-control text-navy-700 hover:bg-navy-50"
                >
                  ✕
                </button>
              </div>
              {openPhotos.length > 1 && (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPhotoIndex((photoIndex - 1 + openPhotos.length) % openPhotos.length)}
                    className="min-h-11 flex-1 rounded-control border border-line px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoIndex((photoIndex + 1) % openPhotos.length)}
                    className="min-h-11 flex-1 rounded-control border border-line px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProgressPanel() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left">
        <thead className="border-b-2 border-navy-900">
          <tr>
            <th scope="col" className="py-4 pr-5 font-semibold text-navy-900">Area</th>
            <th scope="col" className="py-4 pr-5 font-semibold text-navy-900">Status</th>
            <th scope="col" className="py-4 pr-5 font-semibold text-navy-900">Complete</th>
            <th scope="col" className="py-4 pr-5 font-semibold text-navy-900">Note</th>
          </tr>
        </thead>
        <tbody>
          {demoProgress.map((row) => (
            <tr key={row.area} className="border-t border-line align-top">
              <td className="py-4 pr-5 font-medium text-ink">{row.area}</td>
              <td className="py-4 pr-5"><StatusBadge status={row.status} /></td>
              <td className="py-4 pr-5">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 bg-navy-900/12">
                    <div
                      className="h-full bg-gold-500"
                      style={{ width: `${row.percentComplete}%` }}
                    />
                  </div>
                  <span className="text-sm tabular-nums text-slate">{row.percentComplete}%</span>
                </div>
              </td>
              <td className="py-4 pr-5 text-slate">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CostPanel() {
  return (
    <div>
      <p className="max-w-[60ch] text-lg text-ink">{demoCostNotes.boqReviewStatus}</p>
      <ol className="mt-6 space-y-4 border-l-2 border-line pl-6">
        {demoCostNotes.milestones.map((m) => (
          <li key={m.name} className="relative">
            <span className="absolute top-1.5 -left-[calc(1.5rem+5px)] h-2.5 w-2.5 rounded-full bg-gold-500" />
            <p className="font-semibold text-navy-900">{m.name}</p>
            <p className="text-sm text-slate">{m.date}. {m.amountNote}</p>
            <span
              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                m.status === "Certified" ? "bg-[#e7f5ec] text-status-ontrack" : "bg-gold-100 text-status-minor"
              }`}
            >
              {m.status}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-8 bg-gold-100 p-6 text-navy-900">
        <p className="font-semibold">Flagged this visit</p>
        <p className="mt-1">{demoCostNotes.flaggedVariance}</p>
      </div>
    </div>
  );
}

function RecommendationsPanel() {
  const priorityClasses = {
    High: "bg-[#fbe9e8] text-status-attention",
    Medium: "bg-gold-100 text-status-minor",
    Low: "bg-[#e7f5ec] text-status-ontrack",
  };
  return (
    <ul className="space-y-5">
      {demoRecommendations.map((r, i) => (
        <li key={i} className="flex items-start gap-5 border-t border-navy-900/20 pt-5">
          <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityClasses[r.priority]}`}>
            {r.priority}
          </span>
          <p className="text-lg text-navy-900">{r.action}</p>
        </li>
      ))}
    </ul>
  );
}

function NextVisitPanel() {
  return (
    <div className="bg-navy-900 p-8 text-paper sm:p-10">
      <p className="font-semibold text-gold-400">Next scheduled visit</p>
      <p className="t-h2 mt-2">{demoNextVisit.date}</p>
      <p className="mt-8 font-semibold text-paper/75">Focus for this visit</p>
      <ul className="mt-3 space-y-2">
        {demoNextVisit.focus.map((f) => (
          <li key={f} className="flex items-start gap-3 text-lg">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
