"use client";

import { useState, useEffect, useRef } from "react";
import { Diff2HtmlUI } from "diff2html/lib-esm/ui/js/diff2html-ui-slim.js";
import "diff2html/bundles/css/diff2html.min.css";

interface DiffViewerProps {
  patch: string;
}

export function DiffViewer({ patch }: DiffViewerProps) {
  const [splitView, setSplitView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect screen size: only allow split on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSplitView(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Render the diff
  useEffect(() => {
    if (!containerRef.current || !patch) return;

    containerRef.current.innerHTML = "";

    try {
      const ui = new Diff2HtmlUI(containerRef.current, patch, {
        matching: "words" as const,
        outputFormat: splitView
          ? ("side-by-side" as const)
          : ("line-by-line" as const),
        drawFileList: false,
        fileContentToggle: false,
        synchronisedScroll: true,
      });
      ui.draw();
    } catch (e) {
      console.error("diff2html render error:", e);
    }
  }, [patch, splitView]);

  return (
    <div>
      <div className="flex gap-1.5 mb-4">
        <button
          onClick={() => setSplitView(false)}
          className={`text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-all font-medium ${
            !splitView
              ? "bg-white text-zinc-900 shadow-sm"
              : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Unified
        </button>
        <button
          onClick={() => setSplitView(true)}
          className={`text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-all font-medium ${
            splitView
              ? "bg-white text-zinc-900 shadow-sm"
              : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Split
        </button>
      </div>
      <div className="diff-scroll">
        <div className="diff-wrap rounded-xl overflow-hidden border border-zinc-800/40">
          <div ref={containerRef} />
        </div>
      </div>
    </div>
  );
}
