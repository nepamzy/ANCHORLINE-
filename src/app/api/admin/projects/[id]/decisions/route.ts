import { NextResponse } from "next/server";
import { requireSessionResponse } from "@/lib/dashboard-auth";
import { createDecision, deleteDecision, listDecisions, updateDecisionStatus } from "@/lib/portal-db";

export const runtime = "nodejs";

const VALID_STATUSES = ["Pending", "Completed"] as const;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  return NextResponse.json({ ok: true, decisions: await listDecisions(id) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id: projectId } = await params;

  let body: { reference?: unknown; description?: unknown; dueDate?: unknown; owner?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const reference = typeof body.reference === "string" ? body.reference.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const dueDate = typeof body.dueDate === "string" ? body.dueDate : "";
  const owner = typeof body.owner === "string" ? body.owner.trim() : "";
  const status = typeof body.status === "string" ? body.status : "Pending";

  if (!description) return NextResponse.json({ ok: false, error: "Description is required." }, { status: 400 });
  if (!dueDate) return NextResponse.json({ ok: false, error: "Due date is required." }, { status: 400 });
  if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    return NextResponse.json({ ok: false, error: "Unknown status." }, { status: 400 });
  }

  const row = await createDecision({
    projectId,
    reference: reference || `DEC-${Date.now().toString().slice(-6)}`,
    description,
    dueDate,
    owner: owner || "Client representative",
    status: status as (typeof VALID_STATUSES)[number],
  });
  return NextResponse.json({ ok: true, decision: row });
}

export async function PATCH(request: Request) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;

  let body: { id?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  const status = typeof body.status === "string" ? body.status : "";
  if (!id || !VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  await updateDecisionStatus(id, status as (typeof VALID_STATUSES)[number]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  await deleteDecision(id);
  return NextResponse.json({ ok: true });
}
