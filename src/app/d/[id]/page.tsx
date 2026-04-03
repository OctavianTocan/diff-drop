"use client";

import { use, useEffect, useState } from "react";
import { DiffViewer } from "./diff-viewer";

function decodePayload(
  encoded: string
): Record<string, string | number> | null {
  try {
    // Use TextDecoder for browser
    const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    // Decompress with pako
    const pako = require("pako");
    const inflated = pako.inflate(bytes, { to: "string" });
    return JSON.parse(inflated);
  } catch {
    return null;
  }
}

export default function DiffPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<{
    patch: string;
    path: string;
    title: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Try decoding directly from URL (no API call needed)
    const decoded = decodePayload(decodeURIComponent(id));
    if (decoded && decoded.patch) {
      setData(decoded as any);
      return;
    }

    // Fallback to API (for legacy stored diffs)
    fetch(`/api/diffs/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((d) => setData(d))
      .catch(() => setError("Not found"));
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-300 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-semibold text-red-400">Diff not found</p>
          <p className="text-zinc-500 mt-2 text-sm">
            It may have expired or the ID is wrong.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-500 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div>
          {data.title && (
            <h1 className="text-lg font-semibold">{data.title}</h1>
          )}
          {data.path && (
            <p className="text-sm text-zinc-500 font-mono">{data.path}</p>
          )}
        </div>
        <button
          onClick={() => navigator.clipboard.writeText(window.location.href)}
          className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
        >
          Copy URL
        </button>
      </header>
      <main className="p-4">
        <DiffViewer patch={data.patch} />
      </main>
    </div>
  );
}
