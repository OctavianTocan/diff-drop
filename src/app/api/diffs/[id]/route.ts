import { NextRequest, NextResponse } from "next/server";
import { inflateSync } from "zlib";

function decodePayload(
  encoded: string
): Record<string, string | number> | null {
  try {
    const compressed = Buffer.from(encoded, "base64url");
    const json = inflateSync(compressed).toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const data = decodePayload(decodeURIComponent(id));
  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}
