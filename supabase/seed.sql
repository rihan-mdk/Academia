-- ============================================================================
-- ACADEMIA (Phase 1) - Seed Data for Academic Structure
-- Run this after schema.sql in the Supabase SQL Editor.
-- ============================================================================

-- Departments
insert into public.departments (name, code) values
  ('Artificial Intelligence & Machine Learning', 'AIML'),
  ('Computer Science & Engineering', 'CSE'),
  ('Information Science & Engineering', 'ISE'),
  ('Electronics & Communication Engineering', 'ECE'),
  ('Mechanical Engineering', 'ME')
on conflict (code) do nothing;

-- Semesters 1 to 8
insert into public.semesters (semester_number) values
  (1), (2), (3), (4), (5), (6), (7), (8)
on conflict (semester_number) do nothing;

-- Sample Subjects for AIML & CSE (Semesters 3 and 4)
do $$
declare
  v_aiml uuid;
  v_cse uuid;
  v_sem3 uuid;
  v_sem4 uuid;
  v_os uuid;
  v_dbms uuid;
  v_dsa uuid;
  v_ml uuid;
begin
  select id into v_aiml from public.departments where code = 'AIML';
  select id into v_cse from public.departments where code = 'CSE';
  select id into v_sem3 from public.semesters where semester_number = 3;
  select id into v_sem4 from public.semesters where semester_number = 4;

  if v_aiml is not null and v_sem4 is not null then
    insert into public.subjects (name, subject_code, department_id, semester_id, description)
    values
      ('Operating Systems', '22AI41', v_aiml, v_sem4, 'Process management, memory allocation, scheduling, deadlocks, and file systems.'),
      ('Database Management Systems', '22AI42', v_aiml, v_sem4, 'Relational algebra, SQL, normalization, transactions, and indexing.'),
      ('Machine Learning Foundations', '22AI43', v_aiml, v_sem4, 'Supervised and unsupervised learning, regression, classification, and model evaluation.')
    on conflict (department_id, semester_id, subject_code) do nothing;

    select id into v_os from public.subjects where subject_code = '22AI41' and department_id = v_aiml;
    select id into v_dbms from public.subjects where subject_code = '22AI42' and department_id = v_aiml;
    select id into v_ml from public.subjects where subject_code = '22AI43' and department_id = v_aiml;

    if v_os is not null then
      insert into public.modules (subject_id, module_number, module_name) values
        (v_os, 1, 'Introduction & OS Structures'),
        (v_os, 2, 'Process Scheduling & Synchronization'),
        (v_os, 3, 'Deadlocks & Memory Management'),
        (v_os, 4, 'Virtual Memory & File Systems'),
        (v_os, 5, 'Disk Scheduling & Linux Case Study')
      on conflict (subject_id, module_number) do nothing;
    end if;

    if v_dbms is not null then
      insert into public.modules (subject_id, module_number, module_name) values
        (v_dbms, 1, 'ER Modeling & Relational Model'),
        (v_dbms, 2, 'SQL & Relational Algebra'),
        (v_dbms, 3, 'Normalization & Functional Dependencies'),
        (v_dbms, 4, 'Transaction Processing & Concurrency'),
        (v_dbms, 5, 'Indexing & NoSQL Overview')
      on conflict (subject_id, module_number) do nothing;
    end if;

    if v_ml is not null then
      insert into public.modules (subject_id, module_number, module_name) values
        (v_ml, 1, 'Introduction to Machine Learning'),
        (v_ml, 2, 'Linear & Logistic Regression'),
        (v_ml, 3, 'Decision Trees & Ensemble Methods'),
        (v_ml, 4, 'Support Vector Machines & Neural Nets'),
        (v_ml, 5, 'Clustering & Dimensionality Reduction')
      on conflict (subject_id, module_number) do nothing;
    end if;
  end if;

  if v_cse is not null and v_sem3 is not null then
    insert into public.subjects (name, subject_code, department_id, semester_id, description)
    values
      ('Data Structures & Algorithms', '22CS31', v_cse, v_sem3, 'Arrays, linked lists, trees, graphs, sorting, and algorithm analysis.')
    on conflict (department_id, semester_id, subject_code) do nothing;

    select id into v_dsa from public.subjects where subject_code = '22CS31' and department_id = v_cse;
    if v_dsa is not null then
      insert into public.modules (subject_id, module_number, module_name) values
        (v_dsa, 1, 'Asymptotic Analysis & Recursion'),
        (v_dsa, 2, 'Stacks, Queues & Linked Lists'),
        (v_dsa, 3, 'Trees & Binary Search Trees'),
        (v_dsa, 4, 'Graphs & Shortest Path Algorithms'),
        (v_dsa, 5, 'Hashing & Dynamic Programming')
      on conflict (subject_id, module_number) do nothing;
    end if;
  end if;
end $$;

-- Sample Announcement
insert into public.announcements (title, description)
values (
  'Welcome to Academia Phase 1',
  'Explore verified subject-wise notes, previous university question papers, internal assessment papers, and lab manuals organized by department and semester.'
);
