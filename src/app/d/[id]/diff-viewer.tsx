"use client";

import { useState } from "react";
import ReactDiffViewer, { DiffMethod } from "react-diff-viewer-continued";

const darkTheme = {
  variables: {
    dark: {
      diffViewerBackground: "#09090b",
      diffViewerColor: "#d4d4d8",
      addedBackground: "#052e16",
      addedColor: "#86efac",
      removedBackground: "#450a0a",
      removedColor: "#fca5a5",
      wordAddedBackground: "#166534",
      wordRemovedBackground: "#991b1b",
      addedGutterBackground: "#052e16",
      removedGutterBackground: "#450a0a",
      gutterBackground: "#18181b",
      gutterBackgroundDark: "#18181b",
      highlightBackground: "#27272a",
      highlightGutterBackground: "#27272a",
      codeFoldGutterBackground: "#18181b",
      codeFoldBackground: "#18181b",
      emptyLineBackground: "#09090b",
      gutterColor: "#71717a",
      addedGutterColor: "#86efac",
      removedGutterColor: "#fca5a5",
      codeFoldContentColor: "#71717a",
      diffViewerTitleBackground: "#18181b",
      diffViewerTitleColor: "#a1a1aa",
      diffViewerTitleBorderColor: "#27272a",
    },
  },
  line: {
    padding: "4px 12px",
    fontSize: "13px",
    fontFamily:
      'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  },
  gutter: {
    padding: "0 8px",
    minWidth: "40px",
  },
};

function extractFiles(patch: string): { file: string; diff: string }[] {
  const fileRegex = /^--- a\/(.+)$/gm;
  const files: { file: string; diff: string }[] = [];
  const matches: { file: string; index: number }[] = [];

  let match;
  while ((match = fileRegex.exec(patch)) !== null) {
    matches.push({ file: match[1], index: match.index });
  }

  if (matches.length === 0) {
    return [{ file: "file", diff: patch }];
  }

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : patch.length;
    files.push({
      file: matches[i].file,
      diff: patch.slice(start, end),
    });
  }

  return files;
}

function getLanguage(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    ts: "typescript",
    tsx: "typescript",
    js: "javascript",
    jsx: "javascript",
    py: "python",
    rs: "rust",
    go: "go",
    rb: "ruby",
    java: "java",
    kt: "kotlin",
    swift: "swift",
    css: "css",
    scss: "scss",
    html: "html",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    toml: "toml",
    md: "markdown",
    sh: "bash",
    bash: "bash",
    sql: "sql",
    graphql: "graphql",
    vue: "html",
    svelte: "html",
  };
  return map[ext] || "text";
}

export function DiffViewer({ patch }: { patch: string }) {
  const [splitView, setSplitView] = useState(true);
  const files = extractFiles(patch);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={() => setSplitView(true)}
          className={`text-xs px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
            splitView
              ? "bg-zinc-100 text-zinc-900"
              : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
          }`}
        >
          Split
        </button>
        <button
          onClick={() => setSplitView(false)}
          className={`text-xs px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
            !splitView
              ? "bg-zinc-100 text-zinc-900"
              : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
          }`}
        >
          Unified
        </button>
      </div>
      {files.map(({ file, diff }, i) => (
        <div key={i} className="rounded-lg overflow-hidden border border-zinc-800">
          {files.length > 1 && (
            <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 text-xs text-zinc-400 font-mono">
              {file}
            </div>
          )}
          <div className="diff-container [&_pre]:!bg-transparent [&_.diff-widget]:!bg-transparent">
            <ReactDiffViewer
              oldValue={extractOldValue(diff)}
              newValue={extractNewValue(diff)}
              splitView={splitView}
              compareMethod={DiffMethod.WORDS}
              useDarkTheme
              styles={darkTheme as any}
              leftTitle="before"
              rightTitle="after"
              codeFoldMessageRenderer={(n) => <span>{`Expand ${n} lines`}</span>}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function extractOldValue(diff: string): string {
  const lines = diff.split("\n");
  return lines
    .filter(
      (line) =>
        !line.startsWith("+++") &&
        !line.startsWith("---") &&
        !line.startsWith("@@") &&
        !line.startsWith("diff ") &&
        !line.startsWith("index ")
    )
    .map((line) => {
      if (line.startsWith("+")) return "";
      if (line.startsWith("-")) return line.slice(1);
      return line.startsWith(" ") ? line.slice(1) : line;
    })
    .join("\n");
}

function extractNewValue(diff: string): string {
  const lines = diff.split("\n");
  return lines
    .filter(
      (line) =>
        !line.startsWith("+++") &&
        !line.startsWith("---") &&
        !line.startsWith("@@") &&
        !line.startsWith("diff ") &&
        !line.startsWith("index ")
    )
    .map((line) => {
      if (line.startsWith("-")) return "";
      if (line.startsWith("+")) return line.slice(1);
      return line.startsWith(" ") ? line.slice(1) : line;
    })
    .join("\n");
}
