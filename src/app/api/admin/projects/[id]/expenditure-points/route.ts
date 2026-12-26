import { NextResponse } from "next/server";
import { requireSessionResponse } from "@/lib/dashboard-auth";
import { createExpenditurePoint, deleteExpenditurePoint, listExpenditurePoints } from "@/lib/portal-db";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  return NextResponse.json({ ok: true, expenditurePoints: await listExpenditurePoints(id) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id: projectId } = await params;

  let body: { periodLabel?: unknown; plannedCumulative?: unknown; actualCumulative?: unknown; orderIndex?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const periodLabel = typeof body.periodLabel === "string" ? body.periodLabel.trim() : "";
  const plannedCumulative = Number(body.plannedCumulative ?? 0);
  const actualCumulative = Number(body.actualCumulative ?? 0);
  const orderIndex = Number(body.orderIndex ?? 0);

  if (!periodLabel) return NextResponse.json({ ok: false, error: "Period label is required." }, { status: 400 });
  if (!Number.isFinite(plannedCumulative) || !Number.isFinite(actualCumulative)) {
    return NextResponse.json({ ok: false, error: "Invalid amount." }, { status: 400 });
  }

  const row = await createExpenditurePoint({
    projectId,
    periodLabel,
    plannedCumulative,
    actualCumulative,
    orderIndex: Number.isFinite(orderIndex) ? orderIndex : 0,
  });
  return NextResponse.json({ ok: true, expenditurePoint: row });
}

export async function DELETE(request: Request) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  await deleteExpenditurePoint(id);
  return NextResponse.json({ ok: true });
}
