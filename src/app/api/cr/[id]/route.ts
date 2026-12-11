import { NextResponse } from "next/server";
import { getDb, type ChangeRequest } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const db = await getDb();
  const id = Number((await params).id);
  const cr = db.prepare("SELECT * FROM change_requests WHERE id=?").get(id) as
    | ChangeRequest
    | undefined;
  if (!cr) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const get = (table: string, order: string) =>
    db
      .prepare(
        `SELECT * FROM ${table} WHERE change_request_id=? ORDER BY ${order}`,
      )
      .all(id);
  const estimate = db
    .prepare(
      "SELECT * FROM estimates WHERE change_request_id=? ORDER BY version DESC LIMIT 1",
    )
    .get(id) as { id: number } | undefined;
  const estimateItems = estimate
    ? db
        .prepare("SELECT * FROM estimate_items WHERE estimate_id=?")
        .all(estimate.id)
    : [];
  const impacts = db
    .prepare(
      `SELECT i.*,a.name AS application_name,m.name AS module_name FROM cr_technical_impacts i JOIN applications a ON a.id=i.application_id LEFT JOIN modules m ON m.id=i.module_id WHERE i.change_request_id=?`,
    )
    .all(id);
  const deployments = db
    .prepare(
      "SELECT * FROM deployments WHERE change_request_id=? ORDER BY id DESC",
    )
    .all(id) as Array<{ id: number }>;
  const deploymentSteps = deployments.flatMap((d) =>
    db
      .prepare(
        "SELECT * FROM deployment_steps WHERE deployment_id=? ORDER BY sort_order",
      )
      .all(d.id),
  );
  return NextResponse.json({
    cr,
    documents: get("cr_documents", "created_at DESC"),
    clarifications: get("clarifications", "asked_at DESC"),
    breakdown: get("breakdown_items", "sort_order,id"),
    estimate,
    estimateItems,
    impacts,
    deployments,
    deploymentSteps,
    history: get("status_history", "changed_at DESC"),
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const db = await getDb();
  const id = Number((await params).id);
  const body = await request.json();
  const existing = db
    .prepare("SELECT status FROM change_requests WHERE id=?")
    .get(id) as { status: string } | undefined;
  if (!existing)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const fields = [
    "title",
    "summary",
    "requester",
    "business_area",
    "priority",
    "status",
    "target_release",
    "target_date",
    "assumptions",
    "scope_in",
    "scope_out",
  ];
  const update: Record<string, string> = {};
  for (const field of fields) update[field] = body[field] ?? "";
  if (!update.title.trim())
    return NextResponse.json(
      { error: "A title is required." },
      { status: 400 },
    );
  db.prepare(
    `UPDATE change_requests SET title=@title,summary=@summary,requester=@requester,business_area=@business_area,priority=@priority,status=@status,target_release=@target_release,target_date=@target_date,assumptions=@assumptions,scope_in=@scope_in,scope_out=@scope_out,updated_at=CURRENT_TIMESTAMP WHERE id=@id`,
  ).run({ ...update, id });
  if (existing.status !== update.status)
    db.prepare(
      "INSERT INTO status_history(change_request_id,from_status,to_status,note) VALUES(?,?,?,?)",
    ).run(
      id,
      existing.status,
      update.status,
      body.status_note || "Status updated",
    );
  db.save();
  return NextResponse.json({ ok: true });
}
