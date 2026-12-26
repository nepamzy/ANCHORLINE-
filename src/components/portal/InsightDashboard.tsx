"use client";

import { useState } from "react";
import Link from "next/link";
import { StatusPill } from "./StatusPill";
import type {
  Project,
  ProjectMetrics,
  WorkPackage,
  ExpenditurePoint,
  Milestone,
  RiskItem,
  Decision,
  SiteVisitReport,
  ProjectDocument,
} from "@/lib/portal-db";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "portfolio", label: "Portfolio" },
  { key: "financials", label: "Financials" },
  { key: "programme", label: "Programme" },
  { key: "evidence", label: "Site evidence" },
  { key: "governance", label: "Governance & risk" },
  { key: "documents", label: "Documents & reports" },
  { key: "decisions", label: "Decisions & approvals" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export type PortfolioRow = {
  id: string;
  name: string;
  location: string | null;
  progressPct: number;
  utilizationPct: number;
  status: string;
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-paper p-5 shadow-card">
      <p className="text-sm font-semibold text-navy-900">{title}</p>
      {desc && <p className="mt-0.5 text-xs text-slate">{desc}</p>}
      {children}
    </div>
  );
}

function ProgressRow({ label, value, tone = "navy" }: { label: string; value: number; tone?: "navy" | "gold" | "green" }) {
  const barColor = tone === "gold" ? "bg-gold-500" : tone === "green" ? "bg-status-ontrack" : "bg-navy-900";
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="mt-3 first:mt-0">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate">{label}</span>
        <b className="text-navy-900">{value.toFixed(1)}%</b>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-navy-100">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-control border border-dashed border-line bg-navy-50 p-4 text-center text-sm text-slate">{children}</p>;
}

function ExpenditureChart({ points }: { points: ExpenditurePoint[] }) {
  if (points.length < 2) {
    return <EmptyState>Add at least two expenditure data points to see the planned-vs-actual chart.</EmptyState>;
  }
  const width = 600;
  const height = 190;
  const maxValue = Math.max(...points.flatMap((p) => [p.planned_cumulative, p.actual_cumulative]), 1);
  const stepX = width / (points.length - 1);
  const toY = (v: number) => height - (v / maxValue) * (height - 10) - 5;
  const plannedPts = points.map((p, i) => `${i * stepX},${toY(p.planned_cumulative)}`).join(" ");
  const actualPts = points.map((p, i) => `${i * stepX},${toY(p.actual_cumulative)}`).join(" ");

  return (
    <div>
      <div className="mt-3 h-48 border-b border-line">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-full w-full">
          <polyline points={plannedPts} fill="none" stroke="var(--color-gold-500)" strokeWidth="3" />
          <polyline points={actualPts} fill="none" stroke="var(--color-navy-900)" strokeWidth="3" />
          {points.map((p, i) => (
            <circle key={p.id} cx={i * stepX} cy={toY(p.actual_cumulative)} r="4" fill="var(--color-navy-900)" />
          ))}
        </svg>
      </div>
      <div className="mt-3 flex gap-5 text-xs text-slate">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-navy-900" /> Actual
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-gold-500" /> Planned
        </span>
      </div>
    </div>
  );
}

export function InsightDashboard({
  project,
  metrics,
  workPackages,
  expenditurePoints,
  milestones,
  risks,
  decisions,
  reports,
  documents,
  portfolio,
}: {
  project: Project;
  metrics: ProjectMetrics;
  workPackages: WorkPackage[];
  expenditurePoints: ExpenditurePoint[];
  milestones: Milestone[];
  risks: RiskItem[];
  decisions: Decision[];
  reports: SiteVisitReport[];
  documents: ProjectDocument[];
  portfolio: PortfolioRow[];
}) {
  const [tab, setTab] = useState<TabKey>("overview");

  const symbol = metrics.currency === "USD" ? "$" : "₦";
  const fmt = (n: number) => `${symbol}${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

  const utilizationPct = metrics.approved_budget > 0 ? (metrics.actual_expenditure / metrics.approved_budget) * 100 : 0;
  const committedPct = metrics.approved_budget > 0 ? (metrics.committed_costs / metrics.approved_budget) * 100 : 0;
  const uncommittedPct = Math.max(0, 100 - utilizationPct - committedPct);
  const forecastVariance = metrics.forecast_final_cost - metrics.approved_budget;
  const progressDelta = metrics.physical_completion_pct - metrics.baseline_progress_pct;

  const criticalRisks = risks.filter((r) => r.severity === "High" && !/resolved|closed/i.test(r.status));
  const topRisk = criticalRisks[0] ?? risks[0];
  const evidenceWithPhotos = reports.filter((r) => r.photo_url).slice(0, 3);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-600">Project intelligence</p>
          <h1 className="mt-1 text-2xl font-bold text-navy-900 sm:text-3xl">{project.name}</h1>
          <p className="mt-1 text-sm text-slate">
            {metrics.location && <>{metrics.location} &middot; </>}
            {metrics.reporting_period ? `Reporting period: ${metrics.reporting_period}` : `With us since ${formatDate(project.created_at)}`}
          </p>
        </div>
        <StatusPill status={project.status} />
      </div>

      <nav className="scrollbar-hide mt-6 flex gap-1 overflow-x-auto border-b border-line pb-px">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 rounded-t-control px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.key
                ? "border-b-2 border-gold-500 text-navy-900"
                : "border-b-2 border-transparent text-slate hover:text-navy-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card title="Physical completion">
                <p className="mt-2 text-2xl font-bold text-navy-900">{metrics.physical_completion_pct.toFixed(1)}%</p>
                <p className={`mt-1 text-xs ${progressDelta >= 0 ? "text-status-ontrack" : "text-status-minor"}`}>
                  {progressDelta >= 0 ? "↑" : "↓"} {Math.abs(progressDelta).toFixed(1)} pp vs baseline
                </p>
              </Card>
              <Card title="Budget utilisation">
                <p className="mt-2 text-2xl font-bold text-navy-900">{utilizationPct.toFixed(1)}%</p>
                <p className="mt-1 text-xs text-slate">
                  {fmt(metrics.actual_expenditure)} of {fmt(metrics.approved_budget)}
                </p>
              </Card>
              <Card title="Schedule adherence">
                <p className="mt-2 text-2xl font-bold text-navy-900">{metrics.schedule_adherence_pct.toFixed(1)}%</p>
                <p className="mt-1 text-xs text-slate">
                  {metrics.schedule_adherence_pct >= 90 ? "Within agreed tolerance" : "Below agreed tolerance"}
                </p>
              </Card>
              <Card title="Critical open issues">
                <p className="mt-2 text-2xl font-bold text-navy-900">{String(criticalRisks.length).padStart(2, "0")}</p>
                <p className="mt-1 text-xs text-slate">
                  {criticalRisks.length > 0 ? "Requires management attention" : "None currently open"}
                </p>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card title="Delivery performance" desc="Verified physical progress against approved baseline">
                <ProgressRow label="Actual physical progress" value={metrics.physical_completion_pct} />
                <ProgressRow label="Baseline progress" value={metrics.baseline_progress_pct} tone="gold" />
                <ProgressRow label="Schedule adherence index" value={metrics.schedule_adherence_pct} tone="green" />
              </Card>
              <Card title="Management attention" desc="Items requiring action or decision">
                {topRisk ? (
                  <div className="mt-3 rounded-control border border-gold-500/40 bg-gold-100/50 p-3.5">
                    <p className="text-sm font-semibold text-navy-900">{topRisk.title}</p>
                    <p className="mt-1 text-xs text-slate">
                      {topRisk.domain} &middot; Owner: {topRisk.owner}
                    </p>
                    <div className="mt-2">
                      <StatusPill status={topRisk.status} />
                    </div>
                  </div>
                ) : (
                  <div className="mt-3">
                    <EmptyState>No open risks or issues logged right now.</EmptyState>
                  </div>
                )}
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card title="Cumulative expenditure" desc={`Planned versus actual · ${metrics.currency}`}>
                <ExpenditureChart points={expenditurePoints} />
              </Card>
              <Card title="Work package status" desc="Current delivery position by major workstream">
                {workPackages.length === 0 ? (
                  <div className="mt-3">
                    <EmptyState>No work packages added yet.</EmptyState>
                  </div>
                ) : (
                  workPackages.map((w) => (
                    <ProgressRow
                      key={w.id}
                      label={w.name}
                      value={w.percent_complete}
                      tone={w.percent_complete >= 100 ? "green" : w.percent_complete < 20 ? "gold" : "navy"}
                    />
                  ))
                )}
              </Card>
            </div>

            <Card title="Latest site evidence" desc="Photographs from recent site visits">
              {evidenceWithPhotos.length === 0 ? (
                <div className="mt-3">
                  <EmptyState>No site-visit photos uploaded yet.</EmptyState>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {evidenceWithPhotos.map((r) => (
                    <div key={r.id} className="relative h-28 overflow-hidden rounded-control bg-navy-100">
                      {/* eslint-disable-next-line @next/next/no-img-element -- remote R2 photo, no next.config remotePattern needed for a plain <img> */}
                      <img src={r.photo_url!} alt={r.summary} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                      <span className="absolute bottom-2 left-2.5 text-[11px] text-paper">{formatDate(r.visit_date)}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {tab === "portfolio" && (
          <Card title="Project portfolio" desc="Your projects with Anchorline">
            {portfolio.length === 0 ? (
              <div className="mt-3">
                <EmptyState>No projects yet.</EmptyState>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-slate">
                      <th className="pb-2 font-medium">Project</th>
                      <th className="pb-2 font-medium">Location</th>
                      <th className="pb-2 font-medium">Progress</th>
                      <th className="pb-2 font-medium">Utilisation</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.map((p) => (
                      <tr key={p.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 font-medium text-navy-900">
                          <Link href={`/portal/projects/${p.id}`} className="hover:underline">
                            {p.name}
                          </Link>
                        </td>
                        <td className="py-2.5 text-slate">{p.location || "—"}</td>
                        <td className="py-2.5 text-ink">{p.progressPct.toFixed(1)}%</td>
                        <td className="py-2.5 text-ink">{p.utilizationPct.toFixed(1)}%</td>
                        <td className="py-2.5">
                          <StatusPill status={p.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {tab === "financials" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card title="Approved budget">
                <p className="mt-2 text-xl font-bold text-navy-900">{fmt(metrics.approved_budget)}</p>
              </Card>
              <Card title="Actual expenditure">
                <p className="mt-2 text-xl font-bold text-navy-900">{fmt(metrics.actual_expenditure)}</p>
              </Card>
              <Card title="Committed costs">
                <p className="mt-2 text-xl font-bold text-navy-900">{fmt(metrics.committed_costs)}</p>
              </Card>
              <Card title="Forecast final cost">
                <p className="mt-2 text-xl font-bold text-navy-900">{fmt(metrics.forecast_final_cost)}</p>
                {forecastVariance !== 0 && (
                  <p className={`mt-1 text-xs ${forecastVariance > 0 ? "text-status-minor" : "text-status-ontrack"}`}>
                    {forecastVariance > 0 ? "+" : ""}
                    {fmt(forecastVariance)} vs approval
                  </p>
                )}
              </Card>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card title="Budget position">
                <ProgressRow label="Actual spend" value={utilizationPct} />
                <ProgressRow label="Committed" value={committedPct} tone="gold" />
                <ProgressRow label="Uncommitted balance" value={uncommittedPct} tone="green" />
              </Card>
              <Card title="Financial control summary">
                <dl className="mt-2 divide-y divide-line text-sm">
                  {[
                    ["Approved variations", metrics.approved_variations],
                    ["Certified work value", metrics.certified_work_value],
                    ["Outstanding certified payments", metrics.outstanding_certified_payments],
                    ["Uncommitted balance", metrics.approved_budget - metrics.actual_expenditure - metrics.committed_costs],
                  ].map(([label, value]) => (
                    <div key={label as string} className="flex items-center justify-between py-2.5">
                      <dt className="text-slate">{label}</dt>
                      <dd className="font-medium text-navy-900">{fmt(value as number)}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </div>
            {forecastVariance > 0 && (
              <div className="rounded-control border border-gold-500/40 bg-gold-100/50 p-4">
                <p className="text-sm font-semibold text-navy-900">Forecast cost variance: {fmt(forecastVariance)}</p>
                <p className="mt-1 text-xs text-slate">
                  Variance requires review, substantiation and approval through the agreed change-control process.
                </p>
              </div>
            )}
          </div>
        )}

        {tab === "programme" && (
          <Card title="Milestone register" desc="Baseline versus actual delivery dates">
            {milestones.length === 0 ? (
              <div className="mt-3">
                <EmptyState>No milestones added yet.</EmptyState>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-slate">
                      <th className="pb-2 font-medium">Milestone</th>
                      <th className="pb-2 font-medium">Baseline date</th>
                      <th className="pb-2 font-medium">Forecast / actual</th>
                      <th className="pb-2 font-medium">Position</th>
                    </tr>
                  </thead>
                  <tbody>
                    {milestones.map((m) => (
                      <tr key={m.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 font-medium text-navy-900">{m.name}</td>
                        <td className="py-2.5 text-slate">{formatDate(m.baseline_date)}</td>
                        <td className="py-2.5 text-slate">{formatDate(m.forecast_actual_date)}</td>
                        <td className="py-2.5">
                          <StatusPill status={m.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {tab === "evidence" && (
          <div className="space-y-4">
            <Card title="Evidence register" desc="A structured record of site observations, photographs and inspections">
              {reports.length === 0 ? (
                <div className="mt-3">
                  <EmptyState>No site-visit records yet.</EmptyState>
                </div>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-line text-left text-xs text-slate">
                        <th className="pb-2 font-medium">Reference</th>
                        <th className="pb-2 font-medium">Date</th>
                        <th className="pb-2 font-medium">Activity</th>
                        <th className="pb-2 font-medium">Uploader</th>
                        <th className="pb-2 font-medium">Review status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((r) => (
                        <tr key={r.id} className="border-b border-line last:border-0">
                          <td className="py-2.5 text-slate">{r.reference || "—"}</td>
                          <td className="py-2.5 text-slate">{formatDate(r.visit_date)}</td>
                          <td className="py-2.5 font-medium text-navy-900">{r.summary}</td>
                          <td className="py-2.5 text-slate">{r.uploader || "—"}</td>
                          <td className="py-2.5">
                            <StatusPill status={r.review_status || "Pending review"} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )}

        {tab === "governance" && (
          <Card title="Risk & issue register" desc="Risk visibility and ownership across the project">
            {risks.length === 0 ? (
              <div className="mt-3">
                <EmptyState>No risks or issues logged yet.</EmptyState>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-slate">
                      <th className="pb-2 font-medium">Risk / issue</th>
                      <th className="pb-2 font-medium">Domain</th>
                      <th className="pb-2 font-medium">Owner</th>
                      <th className="pb-2 font-medium">Severity</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {risks.map((r) => (
                      <tr key={r.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 font-medium text-navy-900">{r.title}</td>
                        <td className="py-2.5 text-slate">{r.domain}</td>
                        <td className="py-2.5 text-slate">{r.owner}</td>
                        <td className="py-2.5">
                          <StatusPill status={r.severity} />
                        </td>
                        <td className="py-2.5 text-slate">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {tab === "documents" && (
          <Card title="Documents & reporting centre" desc="Controlled access to the records supporting this project">
            {documents.length === 0 ? (
              <div className="mt-3">
                <EmptyState>No documents added yet.</EmptyState>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {documents.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium text-navy-900">{d.title}</p>
                      <p className="text-xs text-slate">{formatDate(d.uploaded_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusPill status={d.doc_status || "Controlled"} />
                      <a
                        href={d.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-navy-800 hover:text-navy-900"
                      >
                        View →
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {tab === "decisions" && (
          <Card title="Decisions & approvals" desc="A traceable register of decisions and action owners">
            {decisions.length === 0 ? (
              <div className="mt-3">
                <EmptyState>No decisions pending right now.</EmptyState>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-slate">
                      <th className="pb-2 font-medium">Reference</th>
                      <th className="pb-2 font-medium">Decision required</th>
                      <th className="pb-2 font-medium">Due date</th>
                      <th className="pb-2 font-medium">Owner</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {decisions.map((d) => (
                      <tr key={d.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 text-slate">{d.reference}</td>
                        <td className="py-2.5 font-medium text-navy-900">{d.description}</td>
                        <td className="py-2.5 text-slate">{formatDate(d.due_date)}</td>
                        <td className="py-2.5 text-slate">{d.owner}</td>
                        <td className="py-2.5">
                          <StatusPill status={d.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
