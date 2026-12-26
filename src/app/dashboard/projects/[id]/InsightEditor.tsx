"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { BenchmarkMark } from "@/components/ui/BenchmarkMark";
import type {
  ProjectMetrics,
  WorkPackage,
  ExpenditurePoint,
  Milestone,
  RiskItem,
  Decision,
} from "@/lib/portal-db";

const fieldClasses = "mt-1 w-full rounded-control border border-line bg-paper px-3 py-2 text-sm text-ink";
const labelClasses = "text-xs font-medium text-navy-900";

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-paper p-5 shadow-card">
      <p className="font-semibold text-navy-900">{title}</p>
      {hint && <p className="mt-1 text-xs text-slate">{hint}</p>}
      {children}
    </div>
  );
}

/**
 * Every number shown on the portal's Insight dashboard (Overview,
 * Financials, Programme, Governance & risk, Decisions & approvals)
 * comes from here — real admin-entered figures, not placeholders.
 * Percentages, deltas and the budget position bars are all computed
 * from these raw inputs at render time on the portal side.
 */
export function InsightEditor({
  projectId,
  metrics,
  workPackages,
  expenditurePoints,
  milestones,
  risks,
  decisions,
}: {
  projectId: string;
  metrics: ProjectMetrics;
  workPackages: WorkPackage[];
  expenditurePoints: ExpenditurePoint[];
  milestones: Milestone[];
  risks: RiskItem[];
  decisions: Decision[];
}) {
  return (
    <div className="mt-8">
      <div className="flex items-center gap-2">
        <BenchmarkMark className="h-5 w-5 shrink-0 text-gold-600" />
        <p className="text-sm font-medium text-slate">Insight dashboard</p>
      </div>
      <h2 className="mt-2 text-xl font-bold text-navy-900">Project intelligence data</h2>
      <p className="mt-1 max-w-2xl text-sm text-slate">
        What the client sees on their Insight dashboard for this project — every figure below is real and
        admin-entered; the portal only computes percentages and deltas from it.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <MetricsForm projectId={projectId} initial={metrics} />
        <WorkPackagesSection projectId={projectId} items={workPackages} />
        <ExpenditureSection projectId={projectId} items={expenditurePoints} />
        <MilestonesSection projectId={projectId} items={milestones} />
        <RisksSection projectId={projectId} items={risks} />
        <DecisionsSection projectId={projectId} items={decisions} />
      </div>
    </div>
  );
}

function MetricsForm({ projectId, initial }: { projectId: string; initial: ProjectMetrics }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch(`/api/admin/projects/${projectId}/metrics`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) {
        setError(result.error || "Could not save.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="lg:col-span-2">
      <Card title="Progress, schedule & budget" hint="Drives the Overview and Financials tabs' KPIs and bars.">
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="location" className={labelClasses}>
              Location
            </label>
            <input id="location" name="location" defaultValue={initial.location ?? ""} className={fieldClasses} />
          </div>
          <div>
            <label htmlFor="reporting_period" className={labelClasses}>
              Reporting period
            </label>
            <input
              id="reporting_period"
              name="reporting_period"
              placeholder="01–23 November 2026"
              defaultValue={initial.reporting_period ?? ""}
              className={fieldClasses}
            />
          </div>
          <div>
            <label htmlFor="currency" className={labelClasses}>
              Currency
            </label>
            <select id="currency" name="currency" defaultValue={initial.currency} className={fieldClasses}>
              <option value="NGN">NGN</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <NumberField name="physical_completion_pct" label="Physical completion %" defaultValue={initial.physical_completion_pct} />
          <NumberField name="baseline_progress_pct" label="Baseline progress %" defaultValue={initial.baseline_progress_pct} />
          <NumberField name="schedule_adherence_pct" label="Schedule adherence %" defaultValue={initial.schedule_adherence_pct} />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <NumberField name="approved_budget" label="Approved budget" defaultValue={initial.approved_budget} />
          <NumberField name="actual_expenditure" label="Actual expenditure" defaultValue={initial.actual_expenditure} />
          <NumberField name="committed_costs" label="Committed costs" defaultValue={initial.committed_costs} />
          <NumberField name="forecast_final_cost" label="Forecast final cost" defaultValue={initial.forecast_final_cost} />
          <NumberField name="approved_variations" label="Approved variations" defaultValue={initial.approved_variations} />
          <NumberField name="certified_work_value" label="Certified work value" defaultValue={initial.certified_work_value} />
          <NumberField
            name="outstanding_certified_payments"
            label="Outstanding certified payments"
            defaultValue={initial.outstanding_certified_payments}
          />
        </div>

        {error && <p className="mt-3 text-sm text-status-attention">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-control bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </Card>
    </form>
  );
}

function NumberField({ name, label, defaultValue }: { name: string; label: string; defaultValue: number }) {
  return (
    <div>
      <label htmlFor={name} className={labelClasses}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="number"
        step="any"
        defaultValue={defaultValue}
        className={fieldClasses}
      />
    </div>
  );
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Remove"
      className="shrink-0 rounded-control border border-line px-2 py-1 text-xs text-slate hover:border-status-attention hover:text-status-attention"
    >
      ✕
    </button>
  );
}

function WorkPackagesSection({ projectId, items }: { projectId: string; items: WorkPackage[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    await fetch(`/api/admin/projects/${projectId}/work-packages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: data.name, percentComplete: Number(data.percentComplete), orderIndex: items.length }),
    });
    (e.target as HTMLFormElement).reset();
    setSaving(false);
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/admin/projects/${projectId}/work-packages?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card title="Work package status" hint="Per-workstream percent complete, shown on the Overview tab.">
      <ul className="mt-3 divide-y divide-line">
        {items.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="text-ink">
              {w.name} — <b>{w.percent_complete}%</b>
            </span>
            <DeleteButton onClick={() => remove(w.id)} />
          </li>
        ))}
        {items.length === 0 && <p className="py-2 text-sm text-slate">No work packages yet.</p>}
      </ul>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input name="name" placeholder="Superstructure" required className={fieldClasses} />
        <input name="percentComplete" type="number" min={0} max={100} placeholder="%" required className={`${fieldClasses} w-24`} />
        <button
          type="submit"
          disabled={saving}
          className="mt-1 shrink-0 rounded-control bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          Add
        </button>
      </form>
    </Card>
  );
}

function ExpenditureSection({ projectId, items }: { projectId: string; items: ExpenditurePoint[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    await fetch(`/api/admin/projects/${projectId}/expenditure-points`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        periodLabel: data.periodLabel,
        plannedCumulative: Number(data.plannedCumulative),
        actualCumulative: Number(data.actualCumulative),
        orderIndex: items.length,
      }),
    });
    (e.target as HTMLFormElement).reset();
    setSaving(false);
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/admin/projects/${projectId}/expenditure-points?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card title="Cumulative expenditure" hint="Planned vs actual over time — drives the Overview chart.">
      <ul className="mt-3 divide-y divide-line">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="text-ink">
              {p.period_label} — planned {p.planned_cumulative.toLocaleString()}, actual {p.actual_cumulative.toLocaleString()}
            </span>
            <DeleteButton onClick={() => remove(p.id)} />
          </li>
        ))}
        {items.length === 0 && <p className="py-2 text-sm text-slate">No expenditure points yet.</p>}
      </ul>
      <form onSubmit={add} className="mt-3 flex flex-wrap gap-2">
        <input name="periodLabel" placeholder="Month 1" required className={`${fieldClasses} w-28`} />
        <input name="plannedCumulative" type="number" step="any" placeholder="Planned" required className={fieldClasses} />
        <input name="actualCumulative" type="number" step="any" placeholder="Actual" required className={fieldClasses} />
        <button
          type="submit"
          disabled={saving}
          className="mt-1 shrink-0 rounded-control bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          Add
        </button>
      </form>
    </Card>
  );
}

function MilestonesSection({ projectId, items }: { projectId: string; items: Milestone[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    await fetch(`/api/admin/projects/${projectId}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, orderIndex: items.length }),
    });
    (e.target as HTMLFormElement).reset();
    setSaving(false);
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/admin/projects/${projectId}/milestones?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card title="Milestone register" hint="Shown on the Programme tab.">
      <ul className="mt-3 divide-y divide-line">
        {items.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="text-ink">
              {m.name} — baseline {m.baseline_date}, now {m.forecast_actual_date} ({m.status})
            </span>
            <DeleteButton onClick={() => remove(m.id)} />
          </li>
        ))}
        {items.length === 0 && <p className="py-2 text-sm text-slate">No milestones yet.</p>}
      </ul>
      <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-2">
        <input name="name" placeholder="Roof structural completion" required className={`${fieldClasses} sm:col-span-2`} />
        <input name="baselineDate" type="date" required className={fieldClasses} />
        <input name="forecastActualDate" type="date" required className={fieldClasses} />
        <select name="status" defaultValue="Baseline" className={fieldClasses}>
          <option value="Baseline">Baseline</option>
          <option value="Achieved">Achieved</option>
          <option value="At Risk">At Risk</option>
          <option value="Delayed">Delayed</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="rounded-control bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          Add
        </button>
      </form>
    </Card>
  );
}

function RisksSection({ projectId, items }: { projectId: string; items: RiskItem[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    await fetch(`/api/admin/projects/${projectId}/risks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    (e.target as HTMLFormElement).reset();
    setSaving(false);
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/admin/projects/${projectId}/risks?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card title="Risk & issue register" hint="Shown on Governance & risk, and drives the Overview alert.">
      <ul className="mt-3 divide-y divide-line">
        {items.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="text-ink">
              {r.title} — {r.domain} · {r.owner} · {r.severity} · {r.status}
            </span>
            <DeleteButton onClick={() => remove(r.id)} />
          </li>
        ))}
        {items.length === 0 && <p className="py-2 text-sm text-slate">No risks logged yet.</p>}
      </ul>
      <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-2">
        <input name="title" placeholder="Critical procurement lead-time" required className={`${fieldClasses} sm:col-span-2`} />
        <input name="domain" placeholder="Delivery" className={fieldClasses} />
        <input name="owner" placeholder="Project team" className={fieldClasses} />
        <select name="severity" defaultValue="Medium" className={fieldClasses}>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <input name="status" placeholder="Under review" defaultValue="Under review" className={fieldClasses} />
        <button
          type="submit"
          disabled={saving}
          className="rounded-control bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          Add
        </button>
      </form>
    </Card>
  );
}

function DecisionsSection({ projectId, items }: { projectId: string; items: Decision[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    await fetch(`/api/admin/projects/${projectId}/decisions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    (e.target as HTMLFormElement).reset();
    setSaving(false);
    router.refresh();
  }

  async function toggle(id: string, status: Decision["status"]) {
    await fetch(`/api/admin/projects/${projectId}/decisions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: status === "Pending" ? "Completed" : "Pending" }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/admin/projects/${projectId}/decisions?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card title="Decisions & approvals" hint="A traceable register of client decisions requested.">
      <ul className="mt-3 divide-y divide-line">
        {items.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span className="text-ink">
              {d.reference} — {d.description} · due {d.due_date} · {d.owner}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => toggle(d.id, d.status)}
                className="rounded-control border border-line px-2 py-1 text-xs text-navy-800 hover:bg-navy-50"
              >
                {d.status === "Pending" ? "Mark completed" : "Mark pending"}
              </button>
              <DeleteButton onClick={() => remove(d.id)} />
            </span>
          </li>
        ))}
        {items.length === 0 && <p className="py-2 text-sm text-slate">No decisions logged yet.</p>}
      </ul>
      <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-2">
        <input name="reference" placeholder="ANK-DEC-018 (optional)" className={fieldClasses} />
        <input name="owner" placeholder="Client representative" className={fieldClasses} />
        <input name="description" placeholder="Review proposed material substitution" required className={`${fieldClasses} sm:col-span-2`} />
        <input name="dueDate" type="date" required className={fieldClasses} />
        <button
          type="submit"
          disabled={saving}
          className="rounded-control bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          Add
        </button>
      </form>
    </Card>
  );
}
