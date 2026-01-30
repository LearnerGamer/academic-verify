## AcademicVerify

Blockchain-inspired academic credential verification platform (hashing simulation) built with React + Vite + Tailwind and Supabase.

### Features (Phase 1 MVP)
- **Authentication**: Supabase Auth (JWT) with roles (Student/Admin/Employer)
- **Student**: certificate upload + SHA-256 hash + status tracking, GPA/CGPA, resume upload, shareable profile
- **Admin**: verification queue, approve/reject, audit log
- **Employer**: search/filter student profiles, view public profiles, download verified resumes

### Tech stack
- React + Vite
- Tailwind CSS (dark mode)
- React Router
- Supabase (Auth, Postgres + RLS, Storage)

### Setup
See `docs/SETUP.md`.

### Environment variables
Copy `.env.example` to `.env.local`:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
