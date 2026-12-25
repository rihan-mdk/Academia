"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
  cn,
  formatDate,
  formatFileSize,
  getResourceTypeLabel,
} from "@/lib/utils";
import type { Resource } from "@/types/database";

interface ResourceCardProps {
  resource: Resource;
  isBookmarked?: boolean;
  userId?: string | null;
  layout?: "grid" | "list";
  onBookmarkChange?: (resourceId: string, bookmarked: boolean) => void;
}

export function ResourceCard({
  resource,
  isBookmarked = false,
  userId,
  layout = "grid",
  onBookmarkChange,
}: ResourceCardProps) {
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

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
        if (!error) {
          setBookmarked(false);
          onBookmarkChange?.(resource.id, false);
        }
      } else {
        const { error } = await supabase.from("bookmarks").insert({
          user_id: userId,
          resource_id: resource.id,
        });
        if (!error) {
          setBookmarked(true);
          onBookmarkChange?.(resource.id, true);
        }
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

      const { data, error } = await supabase.storage
        .from("academic-resources")
        .createSignedUrl(resource.file_path, 120, {
          download: `${resource.title}.pdf`,
        });

      if (!error && data?.signedUrl) {
        const anchor = document.createElement("a");
        anchor.href = data.signedUrl;
        anchor.download = `${resource.title}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div
      className={cn(
        "bento-card p-5 flex flex-col justify-between gap-4",
        layout === "list" && "sm:flex-row sm:items-center"
      )}
    >
      <div className="space-y-2.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
          </div>
          {resource.academic_year ? (
            <span className="font-mono text-xs font-semibold text-[#6B5647] md:hidden">
              {resource.academic_year}
            </span>
          ) : null}
          {resource.academic_year ? (
            <Badge variant="outline" className="hidden md:inline-flex">
              {resource.academic_year}
            </Badge>
          ) : null}
        </div>

        <div>
          <Link
            href={`/resources/${resource.id}`}
            className="text-base font-bold text-[#2A1508] hover:text-[#4B1D6E] transition-colors line-clamp-2"
          >
            {resource.title}
          </Link>
          <p className="mt-1 text-xs font-medium text-[#6B5647]">
            {resource.subject?.name ?? "Subject"}
            {resource.subject?.subject_code
              ? ` (${resource.subject.subject_code})`
              : ""}
            {resource.module
              ? ` · Module ${resource.module.module_number}: ${resource.module.module_name}`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#6B5647]">
          <span className="inline-flex items-center gap-1 font-mono">
            <FileText className="h-3.5 w-3.5 text-[#4B1D6E]" />
            PDF
          </span>
          <span>·</span>
          <span>{formatFileSize(resource.file_size)}</span>
          <span>·</span>
          <span>{formatDate(resource.created_at)}</span>
        </div>
      </div>

      <div
        className={cn(
          "flex items-center gap-2 pt-2 border-t border-[#2A1508]/8",
          layout === "list" && "sm:border-t-0 sm:pt-0 shrink-0"
        )}
      >
        <Link href={`/resources/${resource.id}`} className="flex-1 sm:flex-initial">
          <Button
            variant="secondary"
            size="sm"
            className="w-full gap-1.5 h-10 rounded-full md:h-8 md:rounded-lg"
          >
            <Eye className="h-4 w-4 md:h-3.5 md:w-3.5" />
            Preview
          </Button>
        </Link>

        <Button
          variant="outline"
          size="sm"
          onClick={handleDownload}
          disabled={downloading}
          className="h-10 w-10 rounded-full p-0 md:h-8 md:w-auto md:rounded-lg md:px-3 gap-1.5"
          title="Download PDF"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 md:h-3.5 md:w-3.5 animate-spin" />
          ) : (
            <Download className="h-4 w-4 md:h-3.5 md:w-3.5" />
          )}
          <span className="hidden md:inline">Download</span>
        </Button>

        <Button
          variant={bookmarked ? "default" : "outline"}
          size="icon"
          onClick={handleBookmark}
          disabled={bookmarkLoading}
          className="h-10 w-10 rounded-full md:h-8 md:w-8 md:rounded-xl shrink-0"
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark resource"}
          title={bookmarked ? "Bookmarked" : "Bookmark"}
        >
          <Bookmark
            className={cn("h-4 w-4 md:h-3.5 md:w-3.5", bookmarked && "fill-current")}
          />
        </Button>
      </div>
    </div>
  );
}
