import { createClient } from "@/lib/supabase/server";
import { AnnouncementsClient } from "@/components/admin/announcements-client";
import type { Announcement, Department, Semester } from "@/types/database";

export const metadata = {
  title: "Announcements — Admin",
};

export default async function AdminAnnouncementsPage() {
  const supabase = await createClient();
  const [annRes, deptRes, semRes] = await Promise.all([
    supabase
      .from("announcements")
      .select(
        `
        *,
        department:departments(id, name, code),
        semester:semesters(id, semester_number)
      `
      )
      .order("created_at", { ascending: false }),
    supabase.from("departments").select("*").order("code"),
    supabase.from("semesters").select("*").order("semester_number"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Share important updates with students across departments and
          semesters.
        </p>
      </div>

      <AnnouncementsClient
        initialAnnouncements={(annRes.data as Announcement[]) ?? []}
        departments={(deptRes.data as Department[]) ?? []}
        semesters={(semRes.data as Semester[]) ?? []}
      />
    </div>
  );
}
