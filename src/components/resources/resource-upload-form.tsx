"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress-1";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import type {
  Department,
  Module,
  ResourceType,
  Semester,
  Subject,
} from "@/types/database";

interface ResourceUploadFormProps {
  mode: "student" | "admin";
  userId: string;
  defaultDepartmentId?: string;
  defaultSemesterId?: string;
  departments: Department[];
  semesters: Semester[];
  subjects: Subject[];
  modules: Module[];
}

export function ResourceUploadForm({
  mode,
  userId,
  defaultDepartmentId = "",
  defaultSemesterId = "",
  departments,
  semesters,
  subjects,
  modules,
}: ResourceUploadFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceType, setResourceType] = useState<ResourceType>("notes");
  const [departmentId, setDepartmentId] = useState(
    defaultDepartmentId || departments[0]?.id || ""
  );
  const [semesterId, setSemesterId] = useState(
    defaultSemesterId || semesters[0]?.id || ""
  );
  const [subjectId, setSubjectId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [academicYear, setAcademicYear] = useState("2025-26");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const successTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
      }
    };
  }, []);

  const filteredSubjects = useMemo(
    () =>
      subjects.filter(
        (s) =>
          (!departmentId || s.department_id === departmentId) &&
          (!semesterId || s.semester_id === semesterId)
      ),
    [subjects, departmentId, semesterId]
  );

  const effectiveSubjectId = filteredSubjects.some((s) => s.id === subjectId)
    ? subjectId
    : filteredSubjects[0]?.id ?? "";

  const filteredModules = useMemo(
    () => modules.filter((m) => m.subject_id === effectiveSubjectId),
    [modules, effectiveSubjectId]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!file) {
      setError("Please select a PDF file to upload.");
      return;
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported in Phase 1.");
      return;
    }
    if (!effectiveSubjectId) {
      setError("Please select a valid subject.");
      return;
    }

    setLoading(true);
    setUploadProgress(15);
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current);
    }
    progressTimerRef.current = window.setInterval(() => {
      setUploadProgress((prev) => (prev < 88 ? prev + 9 : prev));
    }, 280);

    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const folder = mode === "admin" ? "official" : `submissions/${userId}`;
      const filePath = `${folder}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("academic-resources")
        .upload(filePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        if (progressTimerRef.current) {
          window.clearInterval(progressTimerRef.current);
        }
        setUploadProgress(0);
        setError(`Storage upload failed: ${uploadError.message}`);
        setLoading(false);
        return;
      }

      setUploadProgress(92);

      const isAdmin = mode === "admin";
      const { data: insertedResource, error: insertError } = await supabase
        .from("resources")
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          resource_type: resourceType,
          department_id: departmentId,
          semester_id: semesterId,
          subject_id: effectiveSubjectId,
          module_id: moduleId || null,
          academic_year: academicYear.trim() || null,
          file_path: filePath,
          file_size: file.size,
          uploaded_by: userId,
          approval_status: isAdmin ? "approved" : "pending",
          is_verified: isAdmin,
        })
        .select("id")
        .single();

      if (insertError || !insertedResource) {
        if (progressTimerRef.current) {
          window.clearInterval(progressTimerRef.current);
        }
        setUploadProgress(0);
        setError(insertError?.message ?? "Failed to save resource metadata.");
        setLoading(false);
        return;
      }

      if (!isAdmin) {
        await supabase.from("resource_submissions").insert({
          resource_id: insertedResource.id,
          submitted_by: userId,
          status: "pending",
        });
      }

      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
      }
      setUploadProgress(100);

      setTitle("");
      setDescription("");
      setFile(null);
      setSuccess(
        isAdmin
          ? "Resource uploaded and published to the library."
          : "Resource submitted! It will appear in the library once approved by an admin."
      );
      setShowSuccessAnimation(true);
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
      successTimerRef.current = window.setTimeout(() => {
        setShowSuccessAnimation(false);
        setUploadProgress(0);
      }, 2800);
      setLoading(false);
      router.refresh();
    } catch (err) {
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
      }
      setUploadProgress(0);
      setError(err instanceof Error ? err.message : "Upload failed.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bento-card p-6 space-y-5">
      {error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#B42318]/25 bg-[#B42318]/8 p-3 text-xs text-[#B42318]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#4B1D6E]/25 bg-[#4B1D6E]/8 p-3 text-xs text-[#4B1D6E]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="title">Resource Title</Label>
        <Input
          id="title"
          placeholder="e.g., Operating Systems Module 3 Notes"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="resourceType">Resource Category</Label>
          <Select
            id="resourceType"
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value as ResourceType)}
          >
            <option value="notes">Notes</option>
            <option value="question_paper">Previous Question Paper</option>
            <option value="internal_paper">Internal Assessment Paper</option>
            <option value="lab_resource">Lab Resource</option>
            <option value="question_bank">Question Bank</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="academicYear">Academic Year</Label>
          <Input
            id="academicYear"
            placeholder="e.g., 2025-26"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="departmentId">Department</Label>
          <Select
            id="departmentId"
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setSubjectId("");
              setModuleId("");
            }}
            required
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="semesterId">Semester</Label>
          <Select
            id="semesterId"
            value={semesterId}
            onChange={(e) => {
              setSemesterId(e.target.value);
              setSubjectId("");
              setModuleId("");
            }}
            required
          >
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>
                Semester {s.semester_number}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="subjectId">Subject</Label>
          <Select
            id="subjectId"
            value={effectiveSubjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setModuleId("");
            }}
            required
          >
            {filteredSubjects.length === 0 ? (
              <option value="">No subjects for this dept/sem</option>
            ) : (
              filteredSubjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.subject_code} — {sub.name}
                </option>
              ))
            )}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="moduleId">Module (Optional)</Label>
          <Select
            id="moduleId"
            value={moduleId}
            onChange={(e) => setModuleId(e.target.value)}
          >
            <option value="">All / General</option>
            {filteredModules.map((mod) => (
              <option key={mod.id} value={mod.id}>
                Module {mod.module_number}: {mod.module_name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description / Topics Covered</Label>
        <Textarea
          id="description"
          placeholder="Briefly describe the chapters, IA number (IA 1 / IA 2 / IA 3), or topics included..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pdfFile">PDF Document</Label>
        <label
          htmlFor="pdfFile"
          className="relative flex min-h-[144px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#2A1508]/25 bg-[#FBF5E0]/60 p-6 text-center hover:border-[#4B1D6E] transition-colors"
        >
          <AnimatePresence mode="wait">
            {showSuccessAnimation ? (
              <motion.div
                key="upload-success"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center justify-center"
              >
                <motion.div
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#4B1D6E] text-[#F5D328] shadow-sm"
                >
                  <svg
                    className="h-6 w-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <motion.path
                      d="M5 13l4 4L19 7"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                    />
                  </svg>
                </motion.div>
                <p className="mt-2.5 text-sm font-bold text-[#2A1508]">
                  Successfully Uploaded
                </p>
                <p className="mt-0.5 text-xs text-[#6B5647]">
                  {mode === "admin"
                    ? "Published to the resource library"
                    : "Sent for admin verification"}
                </p>
              </motion.div>
            ) : loading ? (
              <motion.div
                key="uploading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex w-full max-w-xs flex-col items-center justify-center"
              >
                <Loader2 className="h-6 w-6 animate-spin text-[#4B1D6E]" />
                <p className="mt-2 text-sm font-semibold text-[#2A1508] truncate max-w-full">
                  Uploading {file?.name ?? "PDF"}...
                </p>
                <Progress
                  value={uploadProgress}
                  className="mt-3 h-1.5 w-full bg-[#2A1508]/10"
                  indicatorClassName="duration-300 ease-out bg-gradient-to-r from-[#F5D328] via-[#8B458F] to-[#4B1D6E]"
                />
                <span className="mt-1.5 font-mono text-[11px] font-medium text-[#6B5647]">
                  {uploadProgress}%
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5D328]/30 text-[#4B1D6E]">
                  <FileUp className="h-5 w-5" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-[#2A1508]">
                  {file ? file.name : "Select a PDF file"}
                </p>
                <p className="mt-0.5 text-xs text-[#6B5647]">
                  PDF format only · Max 50 MB
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <input
            id="pdfFile"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            disabled={loading}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      <Button
        type="submit"
        className="w-full h-12 rounded-full md:h-10 md:rounded-xl gap-2"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Uploading PDF...
          </>
        ) : mode === "admin" ? (
          "Upload & Publish Resource"
        ) : (
          <>
            <FileUp className="h-4 w-4" />
            Submit for Review
          </>
        )}
      </Button>
    </form>
  );
}
