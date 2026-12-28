create extension if not exists "pgcrypto";

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

create table students (
  id uuid primary key default gen_random_uuid(),
  student_code text not null unique,
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text,
  date_of_birth date,
  department text not null,
  year smallint not null check (year between 1 and 4),
  address text,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index students_department_idx on students (department);
create index students_year_idx on students (year);
create index students_created_at_idx on students (created_at desc);
create index students_name_idx on students (lower(last_name), lower(first_name));
