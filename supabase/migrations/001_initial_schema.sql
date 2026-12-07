-- Kineta Fitness Ecosystem — Supabase PostgreSQL Initial Schema & RLS Policies
-- Execute this migration inside your Supabase SQL Editor when enabling cloud sync.

create extension if not exists "pgcrypto";

-- 1. User Profiles (private per authenticated user)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 50),
  fitness_level text not null default 'Intermediate' check (fitness_level in ('Beginner', 'Intermediate', 'Advanced')),
  unit_system text not null default 'metric' check (unit_system in ('metric', 'imperial')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  daily_move_minutes_target integer not null default 45 check (daily_move_minutes_target between 10 and 240),
  daily_exercise_minutes_target integer not null default 30 check (daily_exercise_minutes_target between 10 and 180),
  weekly_workouts_target integer not null default 4 check (weekly_workouts_target between 1 and 14),
  daily_water_target_ml integer not null default 2500 check (daily_water_target_ml between 500 and 6000),
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Custom Workout Templates
create table if not exists public.workout_templates (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  description text not null default '',
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  estimated_minutes integer not null check (estimated_minutes > 0),
  exercises jsonb not null default '[]'::jsonb,
  is_custom boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_workout_templates_user on public.workout_templates(user_id);

-- 3. Completed Workout Sessions
create table if not exists public.workout_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_template_id text not null,
  workout_title text not null,
  category text not null,
  program_id text,
  program_session_id text,
  started_at timestamptz not null,
  completed_at timestamptz not null,
  duration_sec integer not null check (duration_sec > 0),
  exercises jsonb not null default '[]'::jsonb,
  total_sets_completed integer not null default 0,
  total_reps_completed integer not null default 0,
  total_volume_kg numeric not null default 0,
  notes text not null default '',
  completion_status text not null check (completion_status in ('completed', 'partial'))
);
create index if not exists idx_workout_sessions_user_date on public.workout_sessions(user_id, completed_at desc);

-- 4. Program Enrollments
create table if not exists public.program_enrollments (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id text not null,
  status text not null check (status in ('active', 'paused', 'completed')),
  enrolled_at timestamptz not null default now(),
  start_date date not null,
  completed_session_ids jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, program_id)
);

-- 5. Activity Records
create table if not exists public.activity_records (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  category text not null,
  title text not null,
  duration_minutes integer not null check (duration_minutes between 1 and 720),
  distance_km numeric,
  steps integer,
  notes text not null default '',
  source text not null check (source in ('manual', 'workout_session', 'imported')),
  source_device text,
  created_at timestamptz not null default now()
);
create index if not exists idx_activity_records_user_date on public.activity_records(user_id, date desc);

-- 6. Fitness Goals
create table if not exists public.fitness_goals (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  metric_type text not null,
  target_value numeric not null check (target_value > 0),
  unit text not null,
  period text not null check (period in ('daily', 'weekly', 'monthly', 'custom')),
  start_date date not null,
  end_date date,
  status text not null check (status in ('active', 'paused', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Training Schedule Events
create table if not exists public.training_schedule (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  time_of_day text not null,
  title text not null,
  type text not null check (type in ('workout', 'program_session', 'rest_day', 'custom')),
  workout_template_id text,
  program_id text,
  program_session_id text,
  duration_minutes integer not null check (duration_minutes > 0),
  status text not null check (status in ('scheduled', 'completed', 'cancelled')),
  recurrence text not null default 'none' check (recurrence in ('none', 'weekly')),
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_training_schedule_user_date on public.training_schedule(user_id, date);

-- 8. Nutrition & Wellness Logs
create table if not exists public.nutrition_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  meal_category text not null check (meal_category in ('Breakfast', 'Lunch', 'Dinner', 'Snack')),
  food_name text not null,
  calories integer,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.wellness_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  water_ml integer not null default 0 check (water_ml >= 0),
  sleep_hours numeric check (sleep_hours between 0 and 24),
  recovery_note text default '',
  energy_rating integer check (energy_rating between 1 and 5),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

-- Enable Row Level Security (RLS) on all private user tables
alter table public.user_profiles enable row level security;
alter table public.workout_templates enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.program_enrollments enable row level security;
alter table public.activity_records enable row level security;
alter table public.fitness_goals enable row level security;
alter table public.training_schedule enable row level security;
alter table public.nutrition_entries enable row level security;
alter table public.wellness_entries enable row level security;

-- Owner-only policies
create policy "Users manage own profile" on public.user_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own workout templates" on public.workout_templates
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own workout sessions" on public.workout_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own enrollments" on public.program_enrollments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own activities" on public.activity_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own goals" on public.fitness_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own schedule" on public.training_schedule
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own nutrition" on public.nutrition_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own wellness" on public.wellness_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Optional Storage Bucket for Profile Avatars
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', false)
on conflict (id) do nothing;

create policy "Users access own avatar folder" on storage.objects
  for all using (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  );
