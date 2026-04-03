import { NextRequest, NextResponse } from "next/server";
import { query, ensureTable } from "@/lib/db";
import { nanoid } from "nanoid";

function makePatch(before: string, after: string, path: string): string {
  const beforeLines = before.split("\n");
  const afterLines = after.split("\n");
  const lines: string[] = [];
  lines.push(`--- a/${path}`);
  lines.push(`+++ b/${path}`);
  lines.push(`@@ -1,${beforeLines.length} +1,${afterLines.length} @@`);
  for (const line of beforeLines) lines.push(`-${line}`);
  for (const line of afterLines) lines.push(`+${line}`);
  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { patch, before, after, path, title } = body;

  let finalPatch = patch;
  if (!finalPatch && before !== undefined && after !== undefined) {
    const filePath = path || "file.txt";
    finalPatch = makePatch(before, after, filePath);
  }

  if (!finalPatch) {
    return NextResponse.json(
      { error: "Provide either 'patch' or 'before'+'after'" },
      { status: 400 }
    );
  }

  const id = nanoid(10);

  await ensureTable();
  await query`INSERT INTO diffs (id, patch, path, title) VALUES (${id}, ${finalPatch}, ${path || ""}, ${title || ""})`;

  const host = req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || "https";
  const url = `${proto}://${host}/d/${id}`;

  return NextResponse.json({ id, url });
}

export async function GET() {
  return NextResponse.json({
    message: "POST a diff here.",
  });
}
