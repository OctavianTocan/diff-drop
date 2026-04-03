import { NextRequest, NextResponse } from "next/server";
import { deflateSync } from "zlib";

function encodePayload(data: Record<string, string | number>): string {
  const json = JSON.stringify(data);
  const compressed = deflateSync(Buffer.from(json, "utf-8"));
  return compressed.toString("base64url");
}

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

  const data = {
    patch: finalPatch,
    path: path || "",
    title: title || "",
    createdAt: String(Date.now()),
  };

  const encoded = encodePayload(data);
  const host = req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || "http";
  const url = `${proto}://${host}/d/${encoded}`;

  return NextResponse.json({ id: encoded, url });
}

export async function GET() {
  return NextResponse.json({
    message: "POST a diff here.",
  });
}
