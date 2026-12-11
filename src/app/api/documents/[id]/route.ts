import { getDb } from "@/lib/db";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
export const runtime = "nodejs";
export async function GET(
  _r: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const db = await getDb();
  const row = db
    .prepare("SELECT * FROM cr_documents WHERE id=?")
    .get(Number((await params).id)) as
    | { file_path: string; file_name: string }
    | undefined;
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const file = await fs.readFile(path.join(process.cwd(), row.file_path));
  return new Response(file, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.file_name)}`,
    },
  });
}
