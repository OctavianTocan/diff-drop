"use client";

import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [path, setPath] = useState("");
  const [title, setTitle] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);

    // Detect if input looks like a unified diff
    const isDiff = input.includes("---") && input.includes("+++");

    const body: Record<string, string> = {};
    if (isDiff) {
      body.patch = input;
    } else {
      // Treat as before/after split on a separator
      const parts = input.split("\n---\n");
      if (parts.length === 2) {
        body.before = parts[0];
        body.after = parts[1];
      } else {
        body.patch = input;
      }
    }
    if (path) body.path = path;
    if (title) body.title = title;

    try {
      const res = await fetch("/api/diffs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.url) {
        setResult(data.url);
      } else {
        setResult(`Error: ${data.error || "unknown"}`);
      }
    } catch (e) {
      setResult(`Error: ${e}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-2xl font-bold mb-2">diff-drop</h1>
        <p className="text-zinc-500 text-sm mb-8">
          Paste a diff, get a shareable link. Diffs expire after 30 days.
        </p>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                File path (optional)
              </label>
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="src/components/App.tsx"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm font-mono text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">
                Title (optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Fix auth redirect"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
              />
            </div>
          </div>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Paste a unified diff, or use --- as separator between before/after content...`}
            rows={16}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-4 py-3 text-sm font-mono text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 resize-y"
          />

          <button
            onClick={submit}
            disabled={loading || !input.trim()}
            className="bg-zinc-100 text-zinc-900 px-6 py-2.5 rounded-md text-sm font-medium hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? "Creating..." : "Create diff"}
          </button>

          {result && (
            <div className="mt-4 p-4 bg-zinc-900 border border-zinc-800 rounded-md">
              {result.startsWith("Error") ? (
                <p className="text-red-400 text-sm">{result}</p>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <a
                    href={result}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm font-mono underline underline-offset-2 break-all"
                  >
                    {result}
                  </a>
                  <button
                    onClick={() => navigator.clipboard.writeText(result)}
                    className="shrink-0 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1.5 rounded-md cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-16 border-t border-zinc-800 pt-8">
          <h2 className="text-sm font-semibold text-zinc-400 mb-4">API</h2>
          <div className="bg-zinc-900 rounded-md p-4 text-xs font-mono text-zinc-400 overflow-x-auto">
            <pre>{`curl -X POST /api/diffs \\
  -H "Content-Type: application/json" \\
  -d '{
    "patch": "--- a/file.ts\\n+++ b/file.ts\\n@@ ...",
    "path": "src/file.ts",
    "title": "My change"
  }'

# Or with before/after:
{
  "before": "old code",
  "after": "new code",
  "path": "src/file.ts"
}`}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
