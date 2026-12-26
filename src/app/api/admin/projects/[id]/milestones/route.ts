import { NextResponse } from "next/server";
import { requireSessionResponse } from "@/lib/dashboard-auth";
import { createMilestone, deleteMilestone, listMilestones } from "@/lib/portal-db";

export const runtime = "nodejs";

const VALID_STATUSES = ["Achieved", "At Risk", "Delayed", "Baseline"] as const;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  return NextResponse.json({ ok: true, milestones: await listMilestones(id) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id: projectId } = await params;

  let body: {
    name?: unknown;
    baselineDate?: unknown;
    forecastActualDate?: unknown;
    status?: unknown;
    orderIndex?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const baselineDate = typeof body.baselineDate === "string" ? body.baselineDate : "";
  const forecastActualDate = typeof body.forecastActualDate === "string" ? body.forecastActualDate : "";
  const status = typeof body.status === "string" ? body.status : "Baseline";
  const orderIndex = Number(body.orderIndex ?? 0);

  if (!name) return NextResponse.json({ ok: false, error: "Milestone name is required." }, { status: 400 });
  if (!baselineDate || !forecastActualDate) {
    return NextResponse.json({ ok: false, error: "Both dates are required." }, { status: 400 });
  }
  if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    return NextResponse.json({ ok: false, error: "Unknown status." }, { status: 400 });
  }

  const row = await createMilestone({
    projectId,
    name,
    baselineDate,
    forecastActualDate,
    status: status as (typeof VALID_STATUSES)[number],
    orderIndex: Number.isFinite(orderIndex) ? orderIndex : 0,
  });
  return NextResponse.json({ ok: true, milestone: row });
}

export async function DELETE(request: Request) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  await deleteMilestone(id);
  return NextResponse.json({ ok: true });
}
