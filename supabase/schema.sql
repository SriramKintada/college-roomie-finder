-- Roomie-Finder backend schema (Supabase Postgres)
-- Applied once via the Supabase Management API during the Firebase -> Supabase migration.

create extension if not exists vector;

create table if not exists hostels (
  id text primary key,
  name text not null,
  subtitle text,
  icon text,
  description text,
  gender text not null,
  allowed_programs text[] not null default '{}'
);

alter table hostels enable row level security;

drop policy if exists "hostels_public_read" on hostels;
create policy "hostels_public_read" on hostels
  for select
  using (true);

insert into hostels (id, name, subtitle, icon, description, gender, allowed_programs) values
  ('hostel-1-bs-boys', 'Hostel 1', 'BS Boys (1st-4th Year)', '🏠', 'For undergraduate male students', 'Male', array['BS']),
  ('hostel-2-ms-phd-boys', 'Hostel 2', 'MS & PhD Boys', '🏢', 'For postgraduate male students', 'Male', array['MS','PhD']),
  ('hostel-3-bsms-girls', 'Hostel 3 - BSMS Wing', 'BSMS Girls', '🏘️', 'For BSMS female students', 'Female', array['BSMS']),
  ('hostel-3-phd-girls', 'Hostel 3 - PhD Wing', 'PhD Girls', '🏛️', 'For PhD female students', 'Female', array['PhD'])
on conflict (id) do nothing;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  "hostelId" text references hostels(id),
  gender text,
  name text,
  whatsapp text,
  program text,
  "yearOfStudy" text,
  branch text,
  "rollNumber" text,
  "currentHostelBlock" text,
  "currentRoomNumber" text,
  "currentRoommateName" text,
  "currentRoommateYear" text,
  "isLookingForRoommate" boolean not null default false,
  "wakeUpTime" text,
  "sleepTime" text,
  "classSchedule" text,
  "studyHours" text,
  "studyLocation" text,
  "studyStyle" text,
  "projectWork" text,
  cleanliness text,
  "roomOrganization" text,
  "visitorFrequency" text,
  "musicPreference" text,
  "lightsOut" text,
  "sportsParticipation" text,
  "clubMemberships" text[] default '{}',
  "weekendPlans" text,
  "messTiming" text,
  "commonRoomUsage" text,
  "floorLevel" text,
  "roomOrientation" text,
  "nearBathroom" text,
  "nearCommonRoom" text,
  "cornerRoom" text,
  "previousRoommateName" text,
  "stayDuration" text,
  "additionalDetails" text,
  "matchingPriority" text[] default '{}',
  "additionalDetailsEmbedding" vector(768),
  "aiExtractedKeywords" text[] default '{}',
  "createdAt" timestamptz not null default now(),
  "lastActive" timestamptz not null default now()
);

alter table profiles enable row level security;

-- Email-domain gate is enforced twice: here (server-side, hard) and client-side (UX only).
-- See app/auth/callback/route.ts and app/[hostel]/login/page.tsx.

drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles
  for select
  using (auth.uid() = id);

drop policy if exists "profiles_select_browse" on profiles;
create policy "profiles_select_browse" on profiles
  for select
  using (
    "isLookingForRoommate" = true
    and id != auth.uid()
    and "hostelId" = (select p."hostelId" from profiles p where p.id = auth.uid())
  );

drop policy if exists "profiles_insert_own" on profiles;
create policy "profiles_insert_own" on profiles
  for insert
  with check (
    auth.uid() = id
    and (auth.jwt() ->> 'email') like '%@students.iiserpune.ac.in'
  );

drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and (auth.jwt() ->> 'email') like '%@students.iiserpune.ac.in'
  );

drop policy if exists "profiles_delete_own" on profiles;
create policy "profiles_delete_own" on profiles
  for delete
  using (auth.uid() = id);
