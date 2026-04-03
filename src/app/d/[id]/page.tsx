"use client";

import { use, useEffect, useState } from "react";
import { DiffViewer } from "./diff-viewer";

function decodePayload(
  encoded: string
): Record<string, string> | null {
  try {
    const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pako = require("pako");
    const inflated = pako.inflate(bytes, { to: "string" });
    return JSON.parse(inflated);
  } catch {
    return null;
  }
}

interface DiffData {
  patch: string;
  path: string;
  title: string;
}

export default function DiffPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<DiffData | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const decoded = decodePayload(decodeURIComponent(id));
    if (decoded && decoded.patch) {
      setData({ patch: decoded.patch, path: decoded.path || "", title: decoded.title || "" });
      return;
    }

    fetch(`/api/diffs/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((d: DiffData) => setData(d))
      .catch(() => setError(true));
  }, [id]);

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] text-zinc-400 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-lg font-medium text-red-400/80">Diff not found</p>
          <p className="text-zinc-600 mt-2 text-sm">
            It may have expired or the ID is wrong.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] text-zinc-600 flex items-center justify-center">
        <p className="text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-200">
      <header className="border-b border-zinc-800/60 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          {data.title && (
            <h1 className="text-sm sm:text-base font-semibold text-zinc-200 truncate">
              {data.title}
            </h1>
          )}
          {data.path && (
            <p className="text-xs text-zinc-600 font-mono truncate mt-0.5">
              {data.path}
            </p>
          )}
        </div>
        <button
          onClick={copyUrl}
          className="shrink-0 text-xs bg-zinc-800/60 hover:bg-zinc-700/60 active:bg-zinc-600/60 text-zinc-400 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          {copied ? "Copied" : "Share"}
        </button>
      </header>
      <main className="p-3 sm:p-4">
        <DiffViewer patch={data.patch} />
      </main>
    </div>
  );
}
