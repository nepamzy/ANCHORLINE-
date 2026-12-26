import { NextResponse } from "next/server";
import { requireSessionResponse } from "@/lib/dashboard-auth";
import { upsertProjectMetrics, getProjectMetrics } from "@/lib/portal-db";

export const runtime = "nodejs";

const VALID_CURRENCIES = ["NGN", "USD"] as const;
const NUMERIC_FIELDS = [
  "physical_completion_pct",
  "baseline_progress_pct",
  "schedule_adherence_pct",
  "approved_budget",
  "actual_expenditure",
  "committed_costs",
  "forecast_final_cost",
  "approved_variations",
  "certified_work_value",
  "outstanding_certified_payments",
] as const;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  const metrics = await getProjectMetrics(id);
  return NextResponse.json({ ok: true, metrics });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id: projectId } = await params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const currency = typeof body.currency === "string" ? body.currency : "NGN";
  if (!VALID_CURRENCIES.includes(currency as (typeof VALID_CURRENCIES)[number])) {
    return NextResponse.json({ ok: false, error: "Unknown currency." }, { status: 400 });
  }

  const numbers: Record<string, number> = {};
  for (const field of NUMERIC_FIELDS) {
    const raw = body[field];
    const num = typeof raw === "number" ? raw : Number(raw ?? 0);
    if (!Number.isFinite(num)) {
      return NextResponse.json({ ok: false, error: `Invalid value for ${field}.` }, { status: 400 });
    }
    numbers[field] = num;
  }

  await upsertProjectMetrics(projectId, {
    location: typeof body.location === "string" ? body.location.trim() || null : null,
    reporting_period: typeof body.reporting_period === "string" ? body.reporting_period.trim() || null : null,
    physical_completion_pct: numbers.physical_completion_pct,
    baseline_progress_pct: numbers.baseline_progress_pct,
    schedule_adherence_pct: numbers.schedule_adherence_pct,
    approved_budget: numbers.approved_budget,
    actual_expenditure: numbers.actual_expenditure,
    committed_costs: numbers.committed_costs,
    forecast_final_cost: numbers.forecast_final_cost,
    approved_variations: numbers.approved_variations,
    certified_work_value: numbers.certified_work_value,
    outstanding_certified_payments: numbers.outstanding_certified_payments,
    currency: currency as (typeof VALID_CURRENCIES)[number],
  });

  return NextResponse.json({ ok: true });
}
