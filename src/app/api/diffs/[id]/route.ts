import { NextRequest, NextResponse } from "next/server";
import { query, ensureTable } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await ensureTable();
  const rows = (await query`SELECT id, patch, path, title FROM diffs WHERE id = ${id}`) as Record<string, string>[];

  if (rows.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const row = rows[0];
  return NextResponse.json({
    patch: row.patch,
    path: row.path,
    title: row.title,
  });
}
