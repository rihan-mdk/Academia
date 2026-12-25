"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getResourceTypeLabel } from "@/lib/utils";

export interface RecentlyViewedItem {
  id: string;
  title: string;
  resource_type: string;
  subject_name: string;
  viewed_at: string;
}

const STORAGE_KEY = "academia_recently_viewed";

export function recordRecentlyViewed(item: Omit<RecentlyViewedItem, "viewed_at">) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const existing: RecentlyViewedItem[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((x) => x.id !== item.id);
    const updated = [
      { ...item, viewed_at: new Date().toISOString() },
      ...filtered,
    ].slice(0, 6);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export function RecentlyViewedSection() {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setItems(JSON.parse(raw));
      }
    } catch {
      setItems([]);
    }
  }, []);

  if (items.length === 0) {
    return (
      <div className="bento-card p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#2A1508]">
          <Clock className="h-4 w-4 text-[#4B1D6E]" />
          <span>Recently Viewed</span>
        </div>
        <p className="mt-2 text-xs text-[#6B5647]">
          Resources you preview will appear here for quick return.
        </p>
      </div>
    );
  }

  return (
    <div className="bento-card p-4 sm:p-5 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-[#2A1508]">
          <Clock className="h-4 w-4 text-[#4B1D6E]" />
          <span>Recently Viewed</span>
        </div>
      </div>

      <div className="mt-3.5 space-y-2.5">
        {items.slice(0, 4).map((item) => (
          <Link
            key={item.id}
            href={`/resources/${item.id}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#2A1508]/8 bg-[#FBF5E0]/50 px-3.5 py-2.5 hover:border-[#4B1D6E]/30 transition-colors"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#2A1508]">
                {item.title}
              </p>
              <p className="truncate text-xs text-[#6B5647]">
                {item.subject_name}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="muted">{getResourceTypeLabel(item.resource_type)}</Badge>
              <Eye className="h-3.5 w-3.5 text-[#4B1D6E]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
