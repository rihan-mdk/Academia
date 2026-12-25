export type UserRole = "student" | "admin";

export type ResourceType =
  | "notes"
  | "question_paper"
  | "internal_paper"
  | "lab_resource"
  | "question_bank";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface Department {
  id: string;
  name: string;
  code: string;
  created_at?: string;
}

export interface Semester {
  id: string;
  semester_number: number;
  created_at?: string;
}

export interface Subject {
  id: string;
  name: string;
  subject_code: string;
  department_id: string;
  semester_id: string;
  description?: string | null;
  created_at?: string;
  department?: Department | null;
  semester?: Semester | null;
}

export interface Module {
  id: string;
  subject_id: string;
  module_number: number;
  module_name: string;
  created_at?: string;
  subject?: Subject | null;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  department_id: string | null;
  semester_id: string | null;
  role: UserRole;
  created_at: string;
  department?: Department | null;
  semester?: Semester | null;
}

export interface Resource {
  id: string;
  title: string;
  description: string | null;
  resource_type: ResourceType;
  department_id: string;
  semester_id: string;
  subject_id: string;
  module_id: string | null;
  academic_year: string | null;
  file_path: string;
  file_size: number | null;
  uploaded_by: string | null;
  approval_status: ApprovalStatus;
  is_verified: boolean;
  created_at: string;
  department?: Department | null;
  semester?: Semester | null;
  subject?: Subject | null;
  module?: Module | null;
  uploader?: Pick<Profile, "id" | "full_name" | "email"> | null;
}

export interface Bookmark {
  id: string;
  user_id: string;
  resource_id: string;
  created_at: string;
  resource?: Resource | null;
}

export interface DownloadRecord {
  id: string;
  user_id: string | null;
  resource_id: string;
  downloaded_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  target_department: string | null;
  target_semester: string | null;
  created_at: string;
  department?: Department | null;
  semester?: Semester | null;
}

export interface ResourceSubmission {
  id: string;
  resource_id: string;
  submitted_by: string;
  status: ApprovalStatus;
  reviewed_by: string | null;
  created_at: string;
  resource?: Resource | null;
  submitter?: Pick<Profile, "id" | "full_name" | "email"> | null;
}
