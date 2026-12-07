# Kineta Security Architecture

## 1. Secret & Credential Boundaries
- **No Private Secrets in Frontend Code**: Only public client-safe Supabase parameters (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) belong in frontend environment variables.
- **Prohibited Client Keys**: `SUPABASE_SERVICE_ROLE_KEY`, database passwords, SMTP credentials, and OAuth client secrets must never be placed in `VITE_*` variables or committed to Git.
- **Demo Mode Transparency**: Local Demo Mode uses IndexedDB for convenience and explicitly identifies itself as local-only storage rather than production authentication.

## 2. Input Validation & XSS Prevention
- All user-submitted forms (activities, goals, schedule events, meals, custom workouts, profiles) are validated at runtime with **Zod** (`src/validation/schemas.ts`).
- Text inputs pass through `sanitizeText` (`src/utils/sanitize.ts`) to strip control characters and enforce length limits.
- React JSX text bindings escape rendered strings automatically; `dangerouslySetInnerHTML`, `innerHTML`, and `document.write` are never used.
- `isSafeHttpUrl` blocks `javascript:`, `data:`, and `vbscript:` URI schemes.

## 3. Database & Access Control (Supabase)
- `supabase/migrations/001_initial_schema.sql` enables Row Level Security (`ENABLE ROW LEVEL SECURITY`) on all 9 user tables (`user_profiles`, `workout_templates`, `workout_sessions`, `program_enrollments`, `activity_records`, `fitness_goals`, `training_schedule`, `nutrition_entries`, `wellness_entries`).
- Storage access for the `avatars` bucket restricts reads/writes to the authenticated user's folder prefix (`auth.uid()::text = (storage.foldername(name))[1]`).

## 4. Production Deployment Security Headers
- Both `vercel.json` and `netlify.toml` set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
