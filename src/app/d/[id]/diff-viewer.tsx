"use client";

import { useState, useEffect, useRef } from "react";
import { Diff2HtmlUI } from "diff2html/lib/ui/js/diff2html-ui-slim.js";
import "diff2html/bundles/css/diff2html.min.css";

export function DiffViewer({ patch }: { patch: string }) {
  const [splitView, setSplitView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !patch) return;

    const draw = () => {
      if (!containerRef.current) return;
      containerRef.current.innerHTML = "";

      try {
        const ui = new Diff2HtmlUI(
          containerRef.current,
          patch,
          {
            matching: "words",
            diffStyle: "word",
            outputFormat: splitView ? "side-by-side" : "line-by-line",
            drawFileList: false,
            fileContentToggle: false,
            synchronisedScroll: true,
          }
        );
        ui.draw();
        try { ui.highlightCode(); } catch {}
      } catch (e) {
        console.error("diff2html error:", e);
        containerRef.current.innerHTML = `<pre class="p-4 text-red-400 text-sm">Failed to render diff</pre>`;
      }
    };

    draw();
  }, [patch, splitView]);

  return (
    <div className="space-y-4">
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
      <div className="diff-wrapper rounded-lg overflow-hidden border border-zinc-800">
        <div ref={containerRef} />
      </div>
    </div>
  );
}
