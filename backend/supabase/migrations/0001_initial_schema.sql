-- HARISIVA77 GYM initial schema
-- Provisional/demo-safe schema for Supabase PostgreSQL.

create extension if not exists pgcrypto;

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles (linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Membership plans (prices stored as numeric INR, not formatted strings)
create table if not exists public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null,
  price_inr numeric(10,2) not null check (price_inr >= 0),
  billing_period text not null default 'month' check (billing_period in ('month', 'year')),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger membership_plans_set_updated_at
before update on public.membership_plans
for each row execute function public.set_updated_at();

create index if not exists idx_membership_plans_active on public.membership_plans (is_active, display_order);

-- Membership enquiries
create table if not exists public.membership_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  membership_plan_id uuid not null references public.membership_plans(id) on delete restrict,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'converted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger membership_enquiries_set_updated_at
before update on public.membership_enquiries
for each row execute function public.set_updated_at();

create index if not exists idx_membership_enquiries_status on public.membership_enquiries (status, created_at desc);
create index if not exists idx_membership_enquiries_plan on public.membership_enquiries (membership_plan_id);

-- Contact messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  subject text not null default 'Website contact form',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger contact_messages_set_updated_at
before update on public.contact_messages
for each row execute function public.set_updated_at();

create index if not exists idx_contact_messages_status on public.contact_messages (status, created_at desc);

-- Gym programs
create table if not exists public.gym_programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  duration text,
  difficulty text,
  image_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger gym_programs_set_updated_at
before update on public.gym_programs
for each row execute function public.set_updated_at();

create index if not exists idx_gym_programs_active on public.gym_programs (is_active, display_order);

-- Trainers
create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialization text not null,
  experience text,
  bio text,
  image_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trainers_set_updated_at
before update on public.trainers
for each row execute function public.set_updated_at();

create index if not exists idx_trainers_active on public.trainers (is_active, display_order);

-- Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  review text not null,
  rating integer not null check (rating between 1 and 5),
  image_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger testimonials_set_updated_at
before update on public.testimonials
for each row execute function public.set_updated_at();

create index if not exists idx_testimonials_published on public.testimonials (is_published, created_at desc);

-- Gym settings
create table if not exists public.gym_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger gym_settings_set_updated_at
before update on public.gym_settings
for each row execute function public.set_updated_at();
