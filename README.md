# Academia — Everything Academic. One Place.

Phase 1 Academic Resource Platform MVP built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Lucide React**, **PDF.js**, and **Supabase**.

## Setup Instructions

### 1. Environment Variables
Copy `.env.example` to `.env.local` and add your Supabase project credentials:

```bash
cp .env.example .env.local
```

Set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Database & Storage Setup
1. Open your Supabase Dashboard → **SQL Editor**.
2. Run [`supabase/schema.sql`](supabase/schema.sql) to create all 10 tables, indexes, triggers, Row Level Security (RLS) policies, and the `academic-resources` storage bucket.
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate sample departments, semesters, subjects, modules, and an initial announcement.

### 3. Create Your First Admin User
1. Register a normal account at `/register`.
2. In Supabase SQL Editor, promote that user to admin:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin-email@college.edu';
   ```
3. Sign in and visit `/admin` to upload resources, review student submissions, and manage academic structures.

### 4. Run Locally
```bash
npm install
npm run dev
```

### 5. Deploy to Vercel
Push the repository to GitHub, import it in Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel Environment Variables, and deploy.
