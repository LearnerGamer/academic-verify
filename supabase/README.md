## Supabase (AcademicVerify)

### What to run
- **Schema**: `schema.sql`
- **RLS policies**: `policies.sql`

### Core tables
- **`profiles`**: one row per user (role, university, cgpa, resume pointer)
- **`certificates`**: uploaded certificate metadata + SHA-256 hash + status
- **`verification_audit`**: admin approve/reject history (append-only intent)
- **`academic_records`**: semester-wise GPA data stored as JSONB (Phase 1)

### Signup profile creation
`schema.sql` includes a trigger on `auth.users` that inserts into `profiles` using:
- `role` from `raw_user_meta_data.role`
- `full_name` from `raw_user_meta_data.full_name`
- `university` from `raw_user_meta_data.university`

### Storage buckets
Create buckets:
- `certificates` (private)
- `resumes` (private)

`policies.sql` adds basic `storage.objects` policies so:
- students can upload/read their own files
- admins can read certificates
- employers can read resumes for students who have at least one verified certificate

