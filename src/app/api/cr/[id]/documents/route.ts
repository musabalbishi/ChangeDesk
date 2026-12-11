import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import fs from "node:fs/promises";
import path from "node:path";
export const runtime = "nodejs";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const db = await getDb();
  const id = Number((await params).id);
  if (!db.prepare("SELECT id FROM change_requests WHERE id=?").get(id))
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size)
    return NextResponse.json(
      { error: "Choose a document to upload." },
      { status: 400 },
    );
  if (file.size > 25 * 1024 * 1024)
    return NextResponse.json(
      { error: "Maximum document size is 25 MB." },
      { status: 400 },
    );
  const safe = file.name.replace(/[^a-zA-Z0-9._ -]/g, "_");
  const folder = path.join(process.cwd(), "uploads", String(id));
  await fs.mkdir(folder, { recursive: true });
  const stored = `${Date.now()}-${safe}`;
  await fs.writeFile(
    path.join(folder, stored),
    Buffer.from(await file.arrayBuffer()),
  );
  db.prepare(
    "INSERT INTO cr_documents(change_request_id,document_type,file_name,file_path,version,received_at,notes) VALUES(?,?,?,?,?,?,?)",
  ).run(
    id,
    String(form.get("document_type") || "Other"),
    file.name,
    path.join("uploads", String(id), stored),
    String(form.get("version") || ""),
    String(form.get("received_at") || ""),
    String(form.get("notes") || ""),
  );
  db.prepare(
    "UPDATE change_requests SET updated_at=CURRENT_TIMESTAMP WHERE id=?",
  ).run(id);
  db.save();
  return NextResponse.json({ ok: true }, { status: 201 });
}
