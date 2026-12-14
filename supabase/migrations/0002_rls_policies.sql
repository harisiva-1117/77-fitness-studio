-- RLS policies for HARISIVA77 GYM
-- Backend uses SUPABASE_SERVICE_ROLE_KEY (bypasses RLS). These policies protect
-- direct anon/authenticated access.

alter table public.profiles enable row level security;
alter table public.membership_plans enable row level security;
alter table public.membership_enquiries enable row level security;
alter table public.contact_messages enable row level security;
alter table public.gym_programs enable row level security;
alter table public.trainers enable row level security;
alter table public.testimonials enable row level security;
alter table public.gym_settings enable row level security;

-- Helper: is current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- PROFILES
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
for update using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_insert_own_or_admin" on public.profiles;
create policy "profiles_insert_own_or_admin" on public.profiles
for insert with check (auth.uid() = id or public.is_admin());

-- MEMBERSHIP PLANS (public read active; admin manage)
drop policy if exists "membership_plans_public_read_active" on public.membership_plans;
create policy "membership_plans_public_read_active" on public.membership_plans
for select using (is_active = true or public.is_admin());

drop policy if exists "membership_plans_admin_insert" on public.membership_plans;
create policy "membership_plans_admin_insert" on public.membership_plans
for insert with check (public.is_admin());

drop policy if exists "membership_plans_admin_update" on public.membership_plans;
create policy "membership_plans_admin_update" on public.membership_plans
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "membership_plans_admin_delete" on public.membership_plans;
create policy "membership_plans_admin_delete" on public.membership_plans
for delete using (public.is_admin());

-- MEMBERSHIP ENQUIRIES (public can submit; admin can read/manage)
drop policy if exists "membership_enquiries_public_insert" on public.membership_enquiries;
create policy "membership_enquiries_public_insert" on public.membership_enquiries
for insert to anon, authenticated
with check (
  status = 'new'
  and length(trim(full_name)) >= 2
  and length(trim(email)) >= 5
  and length(trim(message)) >= 5
  and membership_plan_id is not null
);

drop policy if exists "membership_enquiries_admin_select" on public.membership_enquiries;
create policy "membership_enquiries_admin_select" on public.membership_enquiries
for select using (public.is_admin());

drop policy if exists "membership_enquiries_admin_update" on public.membership_enquiries;
create policy "membership_enquiries_admin_update" on public.membership_enquiries
for update using (public.is_admin()) with check (public.is_admin());

-- CONTACT MESSAGES (public can submit; admin can read/manage)
drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert" on public.contact_messages
for insert to anon, authenticated
with check (
  status = 'new'
  and length(trim(full_name)) >= 2
  and length(trim(email)) >= 5
  and length(trim(message)) >= 5
);

drop policy if exists "contact_messages_admin_select" on public.contact_messages;
create policy "contact_messages_admin_select" on public.contact_messages
for select using (public.is_admin());

drop policy if exists "contact_messages_admin_update" on public.contact_messages;
create policy "contact_messages_admin_update" on public.contact_messages
for update using (public.is_admin()) with check (public.is_admin());

-- PROGRAMS
drop policy if exists "gym_programs_public_read_active" on public.gym_programs;
create policy "gym_programs_public_read_active" on public.gym_programs
for select using (is_active = true or public.is_admin());

drop policy if exists "gym_programs_admin_insert" on public.gym_programs;
create policy "gym_programs_admin_insert" on public.gym_programs
for insert with check (public.is_admin());
drop policy if exists "gym_programs_admin_update" on public.gym_programs;
create policy "gym_programs_admin_update" on public.gym_programs
for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "gym_programs_admin_delete" on public.gym_programs;
create policy "gym_programs_admin_delete" on public.gym_programs
for delete using (public.is_admin());

-- TRAINERS
drop policy if exists "trainers_public_read_active" on public.trainers;
create policy "trainers_public_read_active" on public.trainers
for select using (is_active = true or public.is_admin());

drop policy if exists "trainers_admin_insert" on public.trainers;
create policy "trainers_admin_insert" on public.trainers
for insert with check (public.is_admin());
drop policy if exists "trainers_admin_update" on public.trainers;
create policy "trainers_admin_update" on public.trainers
for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "trainers_admin_delete" on public.trainers;
create policy "trainers_admin_delete" on public.trainers
for delete using (public.is_admin());

-- TESTIMONIALS (public reads published only)
drop policy if exists "testimonials_public_read_published" on public.testimonials;
create policy "testimonials_public_read_published" on public.testimonials
for select using (is_published = true or public.is_admin());

drop policy if exists "testimonials_admin_insert" on public.testimonials;
create policy "testimonials_admin_insert" on public.testimonials
for insert with check (public.is_admin());
drop policy if exists "testimonials_admin_update" on public.testimonials;
create policy "testimonials_admin_update" on public.testimonials
for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "testimonials_admin_delete" on public.testimonials;
create policy "testimonials_admin_delete" on public.testimonials
for delete using (public.is_admin());

-- SETTINGS (admin only)
drop policy if exists "gym_settings_admin_select" on public.gym_settings;
create policy "gym_settings_admin_select" on public.gym_settings
for select using (public.is_admin());
drop policy if exists "gym_settings_admin_insert" on public.gym_settings;
create policy "gym_settings_admin_insert" on public.gym_settings
for insert with check (public.is_admin());
drop policy if exists "gym_settings_admin_update" on public.gym_settings;
create policy "gym_settings_admin_update" on public.gym_settings
for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "gym_settings_admin_delete" on public.gym_settings;
create policy "gym_settings_admin_delete" on public.gym_settings
for delete using (public.is_admin());
