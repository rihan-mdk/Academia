"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PdfViewer } from "@/components/resources/pdf-viewer";
import { recordRecentlyViewed } from "@/components/dashboard/recently-viewed";
import { createClient } from "@/lib/supabase/client";
import {
  cn,
  formatDate,
  formatFileSize,
  getResourceTypeLabel,
} from "@/lib/utils";
import type { Resource } from "@/types/database";

interface ResourceDetailViewProps {
  resource: Resource;
  signedUrl: string | null;
  initialBookmarked: boolean;
  userId?: string | null;
}

export function ResourceDetailView({
  resource,
  signedUrl,
  initialBookmarked,
  userId,
}: ResourceDetailViewProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    recordRecentlyViewed({
      id: resource.id,
      title: resource.title,
      resource_type: resource.resource_type,
      subject_name: resource.subject?.name ?? "Subject",
    });
  }, [resource]);

  async function handleBookmark() {
    if (!userId) {
      window.location.href = `/login?next=/resources/${resource.id}`;
      return;
    }

    setBookmarkLoading(true);
    try {
      const supabase = createClient();
      if (bookmarked) {
        const { error } = await supabase
          .from("bookmarks")
          .delete()
          .eq("user_id", userId)
          .eq("resource_id", resource.id);
        if (!error) setBookmarked(false);
      } else {
        const { error } = await supabase.from("bookmarks").insert({
          user_id: userId,
          resource_id: resource.id,
        });
        if (!error) setBookmarked(true);
      }
    } finally {
      setBookmarkLoading(false);
    }
  }

  async function handleDownload() {
    setDownloading(true);
    try {
      const supabase = createClient();
      await supabase.from("downloads").insert({
        user_id: userId ?? null,
        resource_id: resource.id,
      });

      const { data } = await supabase.storage
        .from("academic-resources")
        .createSignedUrl(resource.file_path, 120, {
          download: `${resource.title}.pdf`,
        });

      const targetUrl = data?.signedUrl ?? signedUrl;
      if (targetUrl) {
        const a = document.createElement("a");
        a.href = targetUrl;
        a.download = `${resource.title}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/resources"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B1D6E] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Resource Library
        </Link>
      </div>

      {/* Metadata Header Card */}
      <div className="bento-card p-6 glass-surface">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">
                {getResourceTypeLabel(resource.resource_type)}
              </Badge>
              {resource.is_verified ? (
                <Badge variant="verified">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="muted">{resource.approval_status}</Badge>
              )}
              {resource.academic_year ? (
                <Badge variant="outline">{resource.academic_year}</Badge>
              ) : null}
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508] sm:text-3xl">
              {resource.title}
            </h1>

            {resource.description ? (
              <p className="max-w-3xl text-sm text-[#6B5647]">
                {resource.description}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-medium text-[#6B5647]">
              <span>
                <strong className="text-[#2A1508]">Department:</strong>{" "}
                {resource.department?.code ?? "—"}
              </span>
              <span>
                <strong className="text-[#2A1508]">Semester:</strong>{" "}
                {resource.semester?.semester_number ?? "—"}
              </span>
              <span>
                <strong className="text-[#2A1508]">Subject:</strong>{" "}
                {resource.subject?.name ?? "—"}{" "}
                {resource.subject?.subject_code
                  ? `(${resource.subject.subject_code})`
                  : ""}
              </span>
              {resource.module ? (
                <span>
                  <strong className="text-[#2A1508]">Module:</strong>{" "}
                  {resource.module.module_number} — {resource.module.module_name}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 font-mono">
                <FileText className="h-3.5 w-3.5 text-[#4B1D6E]" />
                PDF · {formatFileSize(resource.file_size)}
              </span>
              <span>Uploaded {formatDate(resource.created_at)}</span>
            </div>
          </div>

          <div className="hidden md:flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant={bookmarked ? "default" : "outline"}
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              className="gap-2"
            >
              <Bookmark
                className={cn("h-4 w-4", bookmarked && "fill-current")}
              />
              {bookmarked ? "Bookmarked" : "Bookmark"}
            </Button>

            <Button
              variant="secondary"
              onClick={handleDownload}
              disabled={downloading}
              className="gap-2"
            >
              {downloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download PDF
            </Button>
          </div>
        </div>
      </div>

      {/* PDF.js Viewer */}
      <PdfViewer url={signedUrl} title={resource.title} />

      {/* Mobile Sticky Bottom Action Dock (Stitch PDF Preview Sheet) */}
      <div className="sticky bottom-0 z-30 -mx-4 flex md:hidden items-center gap-2.5 border-t border-[#2A1508]/12 bg-[#FFFDF7]/95 px-4 py-3 backdrop-blur-md">
        <Button
          variant="secondary"
          onClick={handleDownload}
          disabled={downloading}
          className="flex-1 h-10 rounded-full gap-2"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download PDF
        </Button>

        <Button
          variant={bookmarked ? "default" : "outline"}
          size="icon"
          onClick={handleBookmark}
          disabled={bookmarkLoading}
          className="h-10 w-10 rounded-full shrink-0"
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark resource"}
        >
          <Bookmark className={cn("h-4 w-4", bookmarked && "fill-current")} />
        </Button>
      </div>
    </div>
  );
}
