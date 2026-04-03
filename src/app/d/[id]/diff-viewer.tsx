"use client";

import { useState, useEffect, useRef } from "react";
import { Diff2HtmlUI } from "diff2html/lib-esm/ui/js/diff2html-ui-slim.js";
import "diff2html/bundles/css/diff2html.min.css";

export function DiffViewer({ patch }: { patch: string }) {
  const [splitView, setSplitView] = useState(false); // Default unified on mobile
  const [isDesktop, setIsDesktop] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect screen size on mount and resize
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!containerRef.current || !patch) return;

    const configuration = {
      drawFileList: false,
      fileListToggle: false,
      fileContentToggle: false,
      matching: "words" as const,
      outputFormat: splitView
        ? ("side-by-side" as const)
        : ("line-by-line" as const),
      synchronisedScroll: true,
      highlight: true,
      renderNothingWhenEmpty: false,
    };

    const diff2htmlUi = new Diff2HtmlUI(
      containerRef.current,
      patch,
      configuration
    );
    diff2htmlUi.draw();
  }, [patch, splitView]);

  return (
    <div>
      {isDesktop && (
        <div className="flex gap-1.5 mb-4">
          <button
            onClick={() => setSplitView(false)}
            className={`text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-all font-medium ${
              !splitView
                ? "bg-white text-zinc-900 shadow-sm"
                : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            Unified
          </button>
          <button
            onClick={() => setSplitView(true)}
            className={`text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-all font-medium ${
              splitView
                ? "bg-white text-zinc-900 shadow-sm"
                : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            Split
          </button>
        </div>
      )}
      <div className="diff-scroll">
        <div className="diff-wrap rounded-xl overflow-hidden border border-zinc-800/40">
          <div ref={containerRef} />
        </div>
      </div>
    </div>
  );
}
