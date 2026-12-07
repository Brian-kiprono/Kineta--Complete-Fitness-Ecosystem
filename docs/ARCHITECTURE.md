# Kineta System Architecture

## 1. Architectural Overview
Kineta uses a layered, local-first web architecture built with React, TypeScript (strict mode), Vite, Zustand, Zod, Recharts, and IndexedDB, backed by a repository abstraction designed for seamless migration to Supabase (PostgreSQL + Auth + Storage).

```
UI Layer (Pages & Components)
   ↓
State & Domain Services (Zustand + Goal/Achievement/Recommendation Engines)
   ↓
Repository Interfaces (src/repositories/interfaces.ts)
   ├── Local IndexedDB Implementation (src/repositories/local/) [Default]
   └── Supabase Remote Implementation (src/repositories/remote/) [Opt-in via env]
```

## 2. Why Supabase as the Single Recommended Cloud Provider
- **Relational Integrity**: Workout sessions, exercises, schedules, and program enrollments map cleanly to PostgreSQL tables with foreign keys and check constraints.
- **Row Level Security (RLS)**: Enforces `auth.uid() = user_id` directly in the database so private records remain isolated without custom middleware boilerplate.
- **Unified Auth & Storage**: Provides email/OAuth authentication and private user storage buckets (`avatars`) under one SDK.

## 3. Offline Persistence & Conflict Strategy
- **Local Mode**: Structured records live in IndexedDB (`kineta-fitness-db`), while small theme/unit flags live inside the user profile record. If IndexedDB is blocked in restricted environments, `src/repositories/local/db.ts` falls back gracefully to an in-memory map.
- **Active Workout Recovery**: Live sessions persist `ActiveWorkoutDraft` to IndexedDB after every set completion, pause/resume, or navigation change, using epoch timestamps (`startedAtEpochMs`, `lastResumedEpochMs`) so browser tab throttling or page refreshes do not corrupt elapsed time.
- **Future Sync & Conflict Resolution**:
  - Public reference catalogs (`exercises`, `programs`, curated `workouts`) are read-only locally and separated from user-owned tables.
  - User records carry `updated_at` timestamps and deterministic UUID/prefixed IDs.
  - When switching from Local Mode to Supabase, local demo records (`isDemoData: true`) are kept separate so demo data never silently overwrites authenticated cloud records.
