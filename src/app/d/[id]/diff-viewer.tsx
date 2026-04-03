"use client";

import { useState, useEffect, useRef } from "react";
import { Diff2HtmlUI } from "diff2html/lib-esm/ui/js/diff2html-ui-slim.js";
import "diff2html/bundles/css/diff2html.min.css";

interface DiffViewerProps {
  patch: string;
}

export function DiffViewer({ patch }: DiffViewerProps) {
  const [splitView, setSplitView] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSplitView(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

      // Nuke the generated filename header since we render our own in the page layout
      const headerName = containerRef.current.querySelector(".d2h-file-name");
      if (headerName) headerName.innerHTML = "";
    } catch (e) {
      console.error("diff2html render error:", e);
    }
  }, [patch, splitView]);

  return (
    <div className="flex flex-col h-full relative">
      {!isMobile && (
        <div className="absolute -top-12 right-0 z-10 hidden sm:flex bg-zinc-900/50 p-0.5 rounded-md border border-zinc-800">
          <button
            onClick={() => setSplitView(false)}
            className={`text-xs px-3 py-1 rounded cursor-pointer transition-all ${
              !splitView
                ? "bg-zinc-800 text-zinc-200 shadow-sm"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Unified
          </button>
          <button
            onClick={() => setSplitView(true)}
            className={`text-xs px-3 py-1 rounded cursor-pointer transition-all ${
              splitView
                ? "bg-zinc-800 text-zinc-200 shadow-sm"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Split
          </button>
        </div>
      )}

      <div className="diff-scroll w-full flex-1">
        <div className="diff-wrap text-sm sm:rounded-lg sm:border sm:border-zinc-800/60 overflow-hidden bg-zinc-950">
          <div ref={containerRef} />
        </div>
      </div>
    </div>
  );
}
