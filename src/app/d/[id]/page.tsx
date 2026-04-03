"use client";

import { use, useEffect, useState } from "react";
import { DiffViewer } from "./diff-viewer";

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
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6">
        <a href="/" className="text-zinc-600 font-mono mb-8 hover:text-zinc-400">diff-drop</a>
        <div className="text-center space-y-2">
          <p className="text-zinc-300">Diff not found</p>
          <p className="text-zinc-500 text-sm">
            It may have expired or the ID is wrong.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-4 h-4 rounded-full border-2 border-zinc-800 border-t-zinc-500 animate-spin" />
      </div>
    );
  }

  // Extract a clean filename from the patch if path is missing
  let displayPath = data.path;
  if (!displayPath && data.patch) {
    const lines = data.patch.split("\n");
    for (const line of lines) {
      if (line.startsWith("+++ b/")) {
        displayPath = line.substring(6).trim();
        break;
      }
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 flex flex-col">
      <header className="shrink-0 px-4 sm:px-6 py-4 flex items-start sm:items-center justify-between gap-4 border-b border-zinc-900">
        <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
          <a href="/" className="font-mono text-zinc-500 hover:text-zinc-300 text-sm shrink-0">
            diff-drop
          </a>
          <div className="min-w-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
            {displayPath && (
              <h1 className="text-sm font-mono text-zinc-200 truncate">
                {displayPath}
              </h1>
            )}
            {data.title && (
              <p className="text-sm text-zinc-500 truncate">
                {data.title}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={copyUrl}
          className="shrink-0 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 px-3 py-1.5 rounded-md transition-colors cursor-pointer border border-zinc-800"
        >
          {copied ? "Copied" : "Copy Link"}
        </button>
      </header>

      <main className="flex-1 p-0 sm:p-6 sm:pt-4 max-w-[1200px] mx-auto w-full">
        <DiffViewer patch={data.patch} />
      </main>
    </div>
  );
}
