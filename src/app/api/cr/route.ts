import { NextResponse } from "next/server";
import { getDb, nextCrNumber } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const db = await getDb();
  const { searchParams } = new URL(request.url);
  const q = `%${searchParams.get("q") ?? ""}%`;
  const status = searchParams.get("status");
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT e.total_effort FROM estimates e WHERE e.change_request_id=c.id ORDER BY e.version DESC LIMIT 1) AS estimate_hours,
  (SELECT COUNT(*) FROM cr_documents d WHERE d.change_request_id=c.id) AS document_count,
  (SELECT COUNT(*) FROM clarifications x WHERE x.change_request_id=c.id AND x.status='Open') AS open_questions
  FROM change_requests c WHERE (c.title LIKE ? OR c.cr_number LIKE ? OR c.requester LIKE ?) ${status ? "AND c.status=?" : ""} ORDER BY c.updated_at DESC, c.id DESC`,
    )
    .all(...(status ? [q, q, q, status] : [q, q, q]));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const db = await getDb();
  const body = await request.json();
  if (!body.title?.trim())
    return NextResponse.json(
      { error: "A title is required." },
      { status: 400 },
    );
  const crNumber = body.cr_number?.trim() || nextCrNumber(db);
  try {
    const result = db
      .prepare(
        `INSERT INTO change_requests (cr_number,title,summary,requester,business_area,priority,status,target_release,target_date,assumptions,scope_in,scope_out)
   VALUES (@cr_number,@title,@summary,@requester,@business_area,@priority,@status,@target_release,@target_date,@assumptions,@scope_in,@scope_out)`,
      )
      .run({
        cr_number: crNumber,
        title: body.title.trim(),
        summary: body.summary || "",
        requester: body.requester || "",
        business_area: body.business_area || "",
        priority: body.priority || "Medium",
        status: body.status || "Received",
        target_release: body.target_release || "",
        target_date: body.target_date || "",
        assumptions: body.assumptions || "",
        scope_in: body.scope_in || "",
        scope_out: body.scope_out || "",
      });
    db.prepare(
      "INSERT INTO status_history(change_request_id,to_status,note) VALUES(?,?,?)",
    ).run(result.lastInsertRowid, body.status || "Received", "CR created");
    db.save();
    return NextResponse.json(
      { id: result.lastInsertRowid, cr_number: crNumber },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message.includes("UNIQUE")
            ? "That CR number already exists."
            : "Could not save the CR.",
      },
      { status: 400 },
    );
  }
}
