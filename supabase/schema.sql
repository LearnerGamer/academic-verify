create extension if not exists "pgcrypto";

-- ================= TABLES =================

create table public.profiles (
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

create table public.academic_records (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  semesters jsonb not null default '[]'::jsonb,
  cgpa numeric(4,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  university text,
  file_bucket text not null default 'certificates',
  file_path text not null,
  file_hash text not null,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  admin_id uuid references public.profiles(id),
  admin_notes text,
  locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  verified_at timestamptz
);

create table public.verification_audit (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null references public.certificates(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  admin_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approved', 'rejected')),
  notes text,
  created_at timestamptz not null default now()
);

-- ================= INDEXES =================

create index certificates_student_id_idx on public.certificates(student_id);
create index certificates_status_idx on public.certificates(status);
create index verification_audit_student_id_idx on public.verification_audit(student_id);

-- ================= FUNCTIONS =================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_role()
returns text language sql stable as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.student_is_locked(student uuid)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.certificates
    where student_id = student and status = 'verified'
  );
$$;

-- ================= TRIGGERS =================

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger academic_records_set_updated_at
before update on public.academic_records
for each row execute function public.set_updated_at();

create trigger certificates_set_updated_at
before update on public.certificates
for each row execute function public.set_updated_at();

-- ================= AUTH TRIGGER =================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'role', 'student'))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
