-- AcademicVerify - Row Level Security (RLS) policies
-- Run after schema.sql

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.academic_records enable row level security;
alter table public.certificates enable row level security;
alter table public.verification_audit enable row level security;

-- Public view grants (safe columns only)
grant select on public.public_profiles to anon, authenticated;
grant select on public.employer_profiles to authenticated;

-- ---------------- profiles ----------------
create policy "profiles: read own or admin"
on public.profiles
for select
to authenticated
using (auth.uid() = id or public.current_role() = 'admin');

create policy "profiles: insert own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles: update own before verification"
on public.profiles
for update
to authenticated
using (
  auth.uid() = id
  and not public.student_is_locked(auth.uid())
)
with check (
  auth.uid() = id
  and not public.student_is_locked(auth.uid())
);

create policy "profiles: admin update any"
on public.profiles
for update
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

-- ---------------- academic_records ----------------
create policy "academic_records: read own or admin"
on public.academic_records
for select
to authenticated
using (auth.uid() = student_id or public.current_role() = 'admin');

create policy "academic_records: upsert own before verification"
on public.academic_records
for insert
to authenticated
with check (auth.uid() = student_id and not public.student_is_locked(auth.uid()));

create policy "academic_records: update own before verification"
on public.academic_records
for update
to authenticated
using (auth.uid() = student_id and not public.student_is_locked(auth.uid()))
with check (auth.uid() = student_id and not public.student_is_locked(auth.uid()));

-- ---------------- certificates ----------------
create policy "certificates: read own or admin"
on public.certificates
for select
to authenticated
using (auth.uid() = student_id or public.current_role() = 'admin');

create policy "certificates: insert own"
on public.certificates
for insert
to authenticated
with check (auth.uid() = student_id);

create policy "certificates: update own if pending and unlocked"
on public.certificates
for update
to authenticated
using (auth.uid() = student_id and status = 'pending' and locked = false)
with check (auth.uid() = student_id and status = 'pending' and locked = false);

create policy "certificates: admin update (verify/reject)"
on public.certificates
for update
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

-- ---------------- verification_audit ----------------
create policy "audit: read admin or own"
on public.verification_audit
for select
to authenticated
using (public.current_role() = 'admin' or auth.uid() = student_id);

create policy "audit: insert admin only"
on public.verification_audit
for insert
to authenticated
with check (public.current_role() = 'admin');

-- ---------------- storage policies ----------------
-- These apply to Supabase Storage (private buckets recommended).
-- Create buckets named: certificates, resumes

-- Certificates bucket: students upload and read their own; admins can read any.
create policy "storage certificates: upload own"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'certificates' and owner = auth.uid());

create policy "storage certificates: read own or admin"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'certificates'
  and (owner = auth.uid() or public.current_role() = 'admin')
);

-- Resumes bucket: students upload/read own; employers can read verified students' resumes.
create policy "storage resumes: upload own"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'resumes' and owner = auth.uid());

create policy "storage resumes: read own/admin or employer for verified students"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'resumes'
  and (
    owner = auth.uid()
    or public.current_role() = 'admin'
    or (
      public.current_role() = 'employer'
      and exists (
        select 1 from public.certificates c
        where c.student_id = storage.objects.owner and c.status = 'verified'
      )
    )
  )
);

