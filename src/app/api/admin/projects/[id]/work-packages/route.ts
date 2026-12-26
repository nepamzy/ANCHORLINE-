import { NextResponse } from "next/server";
import { requireSessionResponse } from "@/lib/dashboard-auth";
import { createWorkPackage, deleteWorkPackage, listWorkPackages } from "@/lib/portal-db";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id } = await params;
  return NextResponse.json({ ok: true, workPackages: await listWorkPackages(id) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const { id: projectId } = await params;

  let body: { name?: unknown; percentComplete?: unknown; orderIndex?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const percentComplete = Number(body.percentComplete ?? 0);
  const orderIndex = Number(body.orderIndex ?? 0);

  if (!name) return NextResponse.json({ ok: false, error: "Name is required." }, { status: 400 });
  if (!Number.isFinite(percentComplete) || percentComplete < 0 || percentComplete > 100) {
    return NextResponse.json({ ok: false, error: "Percent complete must be between 0 and 100." }, { status: 400 });
  }

  const row = await createWorkPackage({ projectId, name, percentComplete, orderIndex: Number.isFinite(orderIndex) ? orderIndex : 0 });
  return NextResponse.json({ ok: true, workPackage: row });
}

export async function DELETE(request: Request) {
  const unauthorized = await requireSessionResponse();
  if (unauthorized) return unauthorized;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  await deleteWorkPackage(id);
  return NextResponse.json({ ok: true });
}
