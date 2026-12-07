# Kineta — Digital Fitness Ecosystem

Kineta is a local-first, backend-ready digital fitness platform engineered with React, TypeScript, Vite, Tailwind CSS, Zustand, Zod, Recharts, and IndexedDB. It delivers an editorial, responsive training experience across desktop and mobile without requiring paid APIs or external database credentials to run locally.

---

## 1. Product Vision
Kineta unifies structured multi-week workout programs, an illustrated exercise library, a custom workout builder, a live drift-free workout player, manual activity and hydration/wellness logging, goal management, a timezone-aware training calendar, and progress analytics inside one connected ecosystem.

## 2. Main Features
- **Home Dashboard**: Daily overview, customizable concentric Activity Rings (Movement, Structured Training, Weekly Consistency), today’s recommended session, weekly metrics, personalized recommendations, and quick actions.
- **Discover (Programs & Challenges)**: 7 structured multi-week programs and challenges (`4-Week Beginner Fitness Foundation`, `6-Week Strength Development`, `30-Day Core Consistency`, `8-Week Endurance Builder`, `21-Day Mobility Reset`, `4-Week Home Workout Program`, `6-Week Full Body Development`) with enroll, pause, resume, leave, duplicate-enrollment prevention, and automatic calendar scheduling.
- **Exercise Library**: 24 curated exercises across upper body, lower body, core, cardio, mobility, and stretching with biomechanical SVG illustrations, step-by-step instructions, safety considerations, common mistakes, search, multi-facet filtering, sorting, and saved favorites.
- **Workout Builder**: Create, edit, reorder, and delete custom workouts with sets, reps or timed intervals, working load, rest timers, and Zod validation.
- **Live Workout Experience**: Dedicated full-screen player with epoch-timestamp drift-free workout timer, rest countdown, timed exercise interval timer, live set/weight editing, pause/resume/skip, IndexedDB interruption recovery, and post-workout summary with transparent MET-based calorie estimation.
- **Activity, Nutrition & Wellness**: Manual activity tracking (`Workout`, `Walking`, `Running`, `Cycling`, `Swimming`, `Mobility`, `Other`) clearly separated from future wearable imports, daily hydration tracker, sleep/recovery notes, and meal logging.
- **Progress & Analytics**: Recharts active minutes and strength load progression charts, personal records calculated from completed logs, dynamic fitness goal tracking, workout history, and deterministic achievement milestones.
- **Training Calendar & Schedule**: Month, Week, and Day views in the user’s local timezone with recurring weekly sessions, rest days, rescheduling, completion toggles, and scheduling conflict warnings.
- **Profile & Personalization**: Metric/Imperial unit conversion, Light/Dark theme, equipment and training day preferences, opt-in browser notification permission, JSON data export, and demo data reset/clear controls.

## 3. Screenshots
_Add production screenshots to `docs/screenshots/` after running locally:_
- `Home Dashboard`: `[Placeholder: docs/screenshots/home-dashboard.png]`
- `Live Workout Player`: `[Placeholder: docs/screenshots/live-workout.png]`
- `Progress & Analytics`: `[Placeholder: docs/screenshots/progress-analytics.png]`

## 4. Technology Stack
- **Frontend**: React 19, TypeScript (strict mode), Vite 8, Tailwind CSS v4, Lucide React
- **State & Forms**: Zustand, React Hook Form, Zod (`@hookform/resolvers`)
- **Charts**: Recharts
- **Local Persistence**: IndexedDB (`idb`) with automatic in-memory fallback
- **Cloud-Ready Backend**: Supabase (`@supabase/supabase-js`) + PostgreSQL migration with Row Level Security
- **Testing**: Vitest, React Testing Library, `jsdom`

## 5. Architecture Overview
See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full layered design (`UI -> Zustand Store & Domain Services -> Repository Interfaces -> IndexedDB / Supabase`).

## 6. Folder Structure
```
src/
  config/          # Centralized environment config & domain constants
  types/           # TypeScript domain interfaces
  validation/      # Zod schemas for forms & inputs
  data/            # Exercise library, workouts, programs, and demo seed generator
  repositories/    # Repository interfaces, IndexedDB implementation, Supabase adapters
  services/        # Auth abstraction, achievements, recommendations, export, health capability interfaces
  stores/          # Zustand application store
  utils/           # Local-timezone date math, unit conversion, sanitization, drift-free timers
  components/      # Design system UI primitives, SVG visuals, AppShell, LiveWorkoutPlayer, modals
  pages/           # Home, Discover, Workouts, Exercises, Activity, Progress, Schedule, Profile
  test/            # Vitest unit and component integration tests
supabase/
  migrations/      # PostgreSQL schema, indexes, and RLS policies
docs/              # Architecture, Security, and Privacy/Terms documentation
```

## 7. Prerequisites
- Node.js 20+ (recommended LTS)
- npm 10+

## 8. Installation
```bash
npm install
```

## 9. Running Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser. No external API keys or database setup are required to explore the full application in Local Demo Mode.

## 10. Environment Variables
Copy `.env.example` to `.env` if connecting external services:
- `VITE_DATA_PROVIDER`: `"local"` (default) or `"supabase"`
- `VITE_SUPABASE_URL`: Public Supabase project URL (optional)
- `VITE_SUPABASE_ANON_KEY`: Public Supabase anon key (optional)

> **Security Warning**: Never place `SUPABASE_SERVICE_ROLE_KEY` or database passwords in `VITE_*` variables.

## 11. Demo Mode
On first launch, Kineta seeds realistic demonstration data into IndexedDB relative to your current local date and labels demo records clearly. You can restore or wipe all local data anytime under **Profile -> Data Ownership**.

## 12. Authentication Architecture
`src/services/authService.ts` provides a clean `AuthProvider` interface supporting Local Demo Mode out of the box and Supabase Auth (`signIn`, `signUp`, `requestPasswordReset`, `signOut`) once Supabase environment variables are configured.

## 13. Database & Storage Architecture
Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor to provision all 9 user tables (`user_profiles`, `workout_templates`, `workout_sessions`, `program_enrollments`, `activity_records`, `fitness_goals`, `training_schedule`, `nutrition_entries`, `wellness_entries`), indexes, constraints, Row Level Security policies, and the private `avatars` storage bucket.

## 14. External Integrations & Platform Limits
Native Apple Health (HealthKit) and Android Health Connect cannot be accessed directly by standard web browsers. `src/services/healthIntegrationService.ts` documents the integration boundaries and adapter contracts for future native mobile wrappers or OAuth 2.0 wearable APIs.

## 15. Testing Commands
```bash
npm run lint     # TypeScript strict check (tsc --noEmit)
npm test         # Vitest unit & integration test suite
```

## 16. Production Build
```bash
npm run build
npm run preview
```

## 17. Deploying to Vercel
1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Verify build settings (auto-detected via `vercel.json`):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Optionally add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_DATA_PROVIDER=supabase` in Project Environment Variables.

## 18. Deploying to Netlify
1. Push this repository to GitHub.
2. Create a new site from Git in Netlify (`netlify.toml` is preconfigured):
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
3. Add optional Supabase `VITE_*` environment variables under **Site settings -> Environment variables**.

## 19. Security & Privacy
See [`docs/SECURITY.md`](docs/SECURITY.md) and [`docs/PRIVACY_AND_TERMS.md`](docs/PRIVACY_AND_TERMS.md).

## 20. Troubleshooting
- **Blank data or stale demo dates**: Open **Profile -> Reset Demo Data** to re-seed IndexedDB relative to today’s date.
- **Port 3000 already in use**: Stop existing dev servers or run `npx vite --port=3001`.

## 21. License
MIT License — see [`LICENSE`](LICENSE).
