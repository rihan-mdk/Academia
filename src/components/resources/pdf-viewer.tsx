"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface PdfViewerProps {
  url: string | null;
  title: string;
}

export function PdfViewer({ url, title }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdfDoc, setPdfDoc] = useState<any>(null);

  useEffect(() => {
    if (!url) {
      setLoading(false);
      setError("PDF file URL is unavailable or could not be signed.");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function loadPdf() {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjsLib.getDocument({
          url: url!,
          withCredentials: false,
        });
        const doc = await loadingTask.promise;

        if (!cancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setPageNumber(1);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? `Failed to load PDF: ${err.message}`
              : "Failed to load PDF document."
          );
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
    };
  }, [url]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let renderCancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let renderTask: any = null;

    async function renderPage() {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (renderCancelled || !canvasRef.current) return;

        const containerWidth = containerRef.current?.clientWidth
          ? Math.max(containerRef.current.clientWidth - 32, 280)
          : 760;

        const unscaledViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.min(containerWidth / unscaledViewport.width, 1.8);
        const effectiveScale = fitScale * scale;

        const viewport = page.getViewport({ scale: effectiveScale });
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        if (!context) return;

        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform =
          outputScale !== 1
            ? [outputScale, 0, 0, outputScale, 0, 0]
            : undefined;

        renderTask = page.render({
          canvasContext: context,
          transform,
          viewport,
        });

        await renderTask.promise;
      } catch {
        // Ignore cancelled render errors during rapid page/zoom changes
      }
    }

    renderPage();

    return () => {
      renderCancelled = true;
      if (renderTask?.cancel) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, scale]);

  return (
    <div className="bento-card overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A1508]/10 bg-[#FBF5E0]/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={loading || pageNumber <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[84px] text-center font-mono text-xs font-semibold text-[#2A1508]">
            {numPages > 0 ? `Page ${pageNumber} / ${numPages}` : "—"}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            disabled={loading || pageNumber >= numPages}
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))))}
            disabled={loading}
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="min-w-[52px] text-center font-mono text-xs text-[#6B5647]">
            {Math.round(scale * 100)}%
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))))}
            disabled={loading}
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas Area */}
      <div
        ref={containerRef}
        className="flex min-h-[480px] w-full items-start justify-center overflow-auto bg-[#F3EAD0]/55 p-4"
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#4B1D6E]" />
            <p className="mt-3 text-sm font-medium text-[#6B5647]">
              Rendering {title}...
            </p>
          </div>
        ) : error ? (
          <div className="my-16 flex max-w-md flex-col items-center rounded-2xl border border-[#B42318]/20 bg-[#FFFDF7] p-6 text-center">
            <AlertCircle className="h-8 w-8 text-[#B42318]" />
            <p className="mt-3 text-sm font-bold text-[#2A1508]">
              Unable to preview PDF
            </p>
            <p className="mt-1 text-xs text-[#6B5647]">{error}</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="rounded-lg bg-white shadow-md"
          />
        )}
      </div>
    </div>
  );
}
