-- AcademicVerify - database schema (Phase 1)
-- Run this in Supabase SQL editor (in order).

create extension if not exists "pgcrypto";

-- ---------- helpers ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- A small helper to read the caller's role from profiles.
create or replace function public.current_role()
returns text
language sql
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.student_is_locked(student uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.certificates c
    where c.student_id = student and c.status = 'verified'
  );
$$;

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null check (role in ('student', 'admin', 'employer')),
  full_name text,
  university text,
  cgpa numeric(4,2),
  public_visible boolean not null default true,
  resume_bucket text not null default 'resumes',
  resume_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create table if not exists public.academic_records (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  semesters jsonb not null default '[]'::jsonb,
  cgpa numeric(4,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger academic_records_set_updated_at
before update on public.academic_records
for each row execute function public.set_updated_at();

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  university text,
  file_bucket text not null default 'certificates',
  file_path text not null,
  file_hash text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  admin_id uuid references public.profiles(id),
  admin_notes text,
  locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  verified_at timestamptz
);

create index if not exists certificates_student_id_idx on public.certificates(student_id);
create index if not exists certificates_status_idx on public.certificates(status);

create trigger certificates_set_updated_at
before update on public.certificates
for each row execute function public.set_updated_at();

create table if not exists public.verification_audit (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null references public.certificates(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  admin_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approved', 'rejected')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists verification_audit_student_id_idx on public.verification_audit(student_id);
create index if not exists verification_audit_admin_id_idx on public.verification_audit(admin_id);

-- Lock certificate after verification + write audit log
create or replace function public.on_certificate_status_change()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'UPDATE') then
    if (new.status <> old.status) then
      if (new.status = 'verified') then
        new.locked = true;
        new.verified_at = coalesce(new.verified_at, now());
        insert into public.verification_audit(certificate_id, student_id, admin_id, action, notes)
        values (new.id, new.student_id, new.admin_id, 'approved', new.admin_notes);
      elsif (new.status = 'rejected') then
        insert into public.verification_audit(certificate_id, student_id, admin_id, action, notes)
        values (new.id, new.student_id, new.admin_id, 'rejected', new.admin_notes);
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger certificates_status_change
before update on public.certificates
for each row execute function public.on_certificate_status_change();

-- ---------- public views (safe for anon/search) ----------
create or replace view public.public_profiles as
select
  p.id,
  p.full_name,
  p.university,
  p.cgpa,
  p.public_visible,
  exists (
    select 1 from public.certificates c
    where c.student_id = p.id and c.status = 'verified'
  ) as has_verified_credentials
from public.profiles p
where p.role = 'student' and p.public_visible = true;

create or replace view public.employer_profiles as
select
  p.id,
  p.full_name,
  p.university,
  p.cgpa,
  p.public_visible,
  p.resume_bucket,
  p.resume_path,
  exists (
    select 1 from public.certificates c
    where c.student_id = p.id and c.status = 'verified'
  ) as has_verified_credentials
from public.profiles p
where p.role = 'student' and p.public_visible = true;

-- ---------- auth trigger (create profile on signup) ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, full_name, university)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'university', '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

