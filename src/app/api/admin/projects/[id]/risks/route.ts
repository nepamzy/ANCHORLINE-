import { NextResponse } from "next/server";
import { requireSessionResponse } from "@/lib/dashboard-auth";
import { createRiskItem, deleteRiskItem, listRiskItems } from "@/lib/portal-db";

export const runtime = "nodejs";

const VALID_SEVERITIES = ["High", "Medium", "Low"] as const;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  return NextResponse.json({ ok: true, risks: await listRiskItems(id) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id: projectId } = await params;

  let body: { title?: unknown; domain?: unknown; owner?: unknown; severity?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const domain = typeof body.domain === "string" ? body.domain.trim() : "";
  const owner = typeof body.owner === "string" ? body.owner.trim() : "";
  const severity = typeof body.severity === "string" ? body.severity : "Medium";
  const status = typeof body.status === "string" ? body.status.trim() : "Under review";

  if (!title) return NextResponse.json({ ok: false, error: "Title is required." }, { status: 400 });
  if (!VALID_SEVERITIES.includes(severity as (typeof VALID_SEVERITIES)[number])) {
    return NextResponse.json({ ok: false, error: "Unknown severity." }, { status: 400 });
  }

  const row = await createRiskItem({
    projectId,
    title,
    domain: domain || "General",
    owner: owner || "Project team",
    severity: severity as (typeof VALID_SEVERITIES)[number],
    status,
  });
  return NextResponse.json({ ok: true, risk: row });
}

export async function DELETE(request: Request) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  await deleteRiskItem(id);
  return NextResponse.json({ ok: true });
}
