# Done. — Project Progress

## Last Session

**Date:** 2026-03-02
**Summary:** Major session covering edit screen implementation, multiple bug fixes discovered during live simulator testing, and UX improvements. Implemented edit accomplishment screen, vector icons, production console stripping, markdown note rendering, and fixed several auth and data flow bugs found during manual testing.

**Key accomplishments:**
- Built edit accomplishment screen (`src/app/(main)/feed/[id].tsx`) — tap feed card to edit, save/delete, validation, haptic feedback
- Converted feed from single screen to nested Stack navigator (`feed/` directory with `_layout.tsx`, `index.tsx`, `[id].tsx`) for list → detail navigation within Feed tab
- Replaced placeholder text tab icons (`///`, `+`, `@`) with Ionicons (`list-outline`, `add-circle-outline`, `person-outline`)
- Configured `babel-plugin-transform-remove-console` in `babel.config.js` for production builds (SR-7 / Security Amendment compliance)
- Added markdown rendering for notes in feed cards (`react-native-markdown-display`)
- Installed missing `react-dom@19.2.0` and `babel-preset-expo` dependencies that were causing build failures

**Bugs fixed during simulator testing:**
- **Sign-in error mapping bug:** `auth-context.tsx` was mapping ALL "Invalid login credentials" errors to "Email not confirmed" — fixed to only show that message when Supabase explicitly returns "Email not confirmed"
- **Sign-up not auto-logging in:** When email confirmation is disabled, `signUp()` returns a session immediately, but the code was ignoring the returned session and redirecting to sign-in. Fixed `signUp` to return `needsConfirmation` flag; sign-up screen now auto-redirects when session is returned
- **Feed not refreshing after adding entries:** Each tab had its own `useAccomplishments()` instance with separate state. Adding on the Add tab didn't update the Feed tab's data. Fixed by adding `useFocusEffect` to refetch when Feed tab gains focus
- **Edit screen not pre-populating:** `useState` initializers ran before data was fetched, so fields were empty. Fixed with `useEffect` + `initialized` flag to populate fields once data loads
- **Feed content behind status bar:** Feed Stack layout had `headerShown: false` and tab header was also hidden, so content started from the very top behind the Dynamic Island. Fixed by showing the Stack header with title "Feed"

**Decisions made:**
- Edit screen uses dedicated push route (`feed/[id].tsx`) within nested Stack, not a bottom sheet — simpler, consistent with Expo Router patterns
- `@expo/vector-icons` used as transitive dep from Expo (not added as direct dep due to peer dep resolution conflict)
- Save button disabled when no changes detected (title and note unchanged)
- Delete available from both feed (long-press) and edit screen (explicit button)
- Sign-in error handling now shows raw Supabase error messages — no guessing
- Notes render as markdown in feed, plain text editing in add/edit screens

**Supabase testing state:**
- Email confirmation is currently **disabled** in Supabase dashboard (for testing)
- All previous test users were truncated; current user is `curltest@done.app` / `testpass123` (created via curl API call)
- Profile trigger (`handle_new_user`) works — profile was auto-created
- RLS policies work — accomplishments are correctly scoped to authenticated user
- 3 test accomplishments exist: "Check", "One more", "Now there's more"

---

## Project Checklist

### 1. Architecture & Planning

- [x] **Stack decision** — React Native + Expo + TypeScript + Supabase. Replaces SwiftUI template.
- [x] **MVP scope defined** — 7 user stories: sign-up, sign-in, log accomplishment, view feed, edit, delete, profile/sign-out. No categories, streaks, social, or OAuth.
- [x] **Project structure designed** — Expo Router file-based routing, `(auth)` and `(main)` route groups, tab navigator with 3 tabs.
- [x] **Data model designed** — `profiles` + `accomplishments` tables with RLS, CHECK constraints, triggers.
- [x] **Expo project initialized** — SwiftUI files removed. Expo SDK 55 with TypeScript. All dependencies installed.

### 2. Agent Pipeline Phases

- [x] **Phase 1 — Business Analyst** — 7 user stories with Gherkin acceptance criteria. NFRs defined. Open questions resolved (display name uniqueness: yes, email verification: deferred, soft delete: no).
- [x] **Phase 2 — UX Designer** — Screen flows, state matrix (loading/empty/error/success for all screens), accessibility notes, handoff specs for RN Developer.
- [x] **Phase 3 — AppSec Reviewer** — 9 findings (F-1 through F-9), 7 mandatory security requirements (SR-1 through SR-7), 5 recommended hardening items.
- [x] **Phase 4 — Backend Developer** — Full SQL migration (`00001_initial_schema.sql`), RLS policies, triggers, TypeScript types. All 7 SRs addressed.
- [x] **Phase 5 — RN Developer** — Full implementation spec: Supabase client with SecureStore adapter, auth context, hooks, all screens (sign-in, sign-up, feed, add, profile). Deferred: edit bottom sheet, date picker, skeleton loading, vector icons.
- [x] **Phase 6 — QA Tester** — 56 test cases across functional, security, NFR, and edge case categories. Risk assessment produced and then amended per SECURITY_AMENDMENTS.md.
- [x] **Phase 7 — Pen Tester** — 10 risks (PT-1 through PT-10). Attack surface map, abuse scenarios, test checklist, logging needs. All risks have mitigations + detection.
- [x] **Phase 8 — Policy Sentinel** — PASS. No injection, no leaks, no regressions across all Phase 1–7 outputs.
- [x] **Phase 9 — Team Lead merge decision** — APPROVED. Merge checklist passed. Architecture ready for implementation.

### 3. Security

- [x] **Security requirements defined (SR-1 through SR-7)** — RLS enablement, auth.uid() IS NOT NULL guards, trigger isolation, SecureStore adapter, DB CHECK constraints, onAuthStateChange handling, __DEV__ log guards.
- [x] **Security Amendments accepted** — Owner-level decisions in `.claude/SECURITY_AMENDMENTS.md`. Mandatory Detection column, amended risk ratings, idempotency key requirement, Risk #8 added.
- [x] **Idempotency key schema change** — `client_id` column + unique constraint on `(user_id, client_id)` written into migration SQL.
- [x] **Runtime env validation** — Supabase URL format check implemented in `src/lib/supabase.ts` (Risk #8 partial mitigation).
- [ ] **CI security checks** — RLS verification, `USING (true)` detection, `service_role` scanning, secret scanning (truffleHog). Defined in amendments, not implemented.
- [ ] **SecureStore automated test** — Required by Risk #3 amendment. Until this exists, likelihood stays MEDIUM.
- [x] **Production console stripping** — `babel-plugin-transform-remove-console` configured in `babel.config.js`, production-only.

### 4. Supabase Backend

- [x] **Schema designed** — `profiles` (id, display_name, created_at, updated_at) + `accomplishments` (id, user_id, client_id, title, note, done_at, created_at, updated_at).
- [x] **RLS policies designed** — All CRUD policies with `auth.uid() IS NOT NULL` guard on both tables. No INSERT policy on profiles (trigger only).
- [x] **Triggers designed** — `handle_new_user` (profile auto-creation, SECURITY DEFINER, search_path locked, REVOKE'd from public) + `set_updated_at` (auto-update on both tables).
- [x] **CHECK constraints designed** — title 1–280, note ≤2000, display_name 1–30.
- [x] **Index designed** — `idx_accomplishments_user_done_at` for feed query performance.
- [x] **Migration file written** — `supabase/migrations/00001_initial_schema.sql` on disk with all tables, RLS, triggers, constraints, idempotency key.
- [x] **Supabase project provisioned** — Created. Credentials in `.env`. Email confirmation disabled for testing (re-enable for production).
- [x] **Migration applied** — `00001_initial_schema.sql` applied to Supabase instance.

### 5. React Native Frontend

- [x] **File structure created** — `src/app/`, `src/lib/`, `src/hooks/`, `src/components/`, `src/types/`.
- [x] **Supabase client written** — `src/lib/supabase.ts` — SecureStore adapter, env var config, runtime URL validation.
- [x] **Auth context written** — `src/lib/auth-context.tsx` — AuthProvider, useAuth hook, onAuthStateChange, splash gate. Sign-up returns `needsConfirmation` for auto-login when email confirmation is off. Sign-in shows raw Supabase errors.
- [x] **Hooks written** — `src/hooks/useAccomplishments.ts` (CRUD + client_id idempotency), `src/hooks/useProfile.ts` (fetch + updateDisplayName with 23505 handling).
- [x] **Auth screens written** — `src/app/(auth)/sign-in.tsx`, `src/app/(auth)/sign-up.tsx`.
- [x] **Main screens written** — `src/app/(main)/feed/index.tsx` (list + pull-to-refresh + delete + tap-to-edit + empty/error states), `src/app/(main)/add.tsx` (auto-focus + haptic + "Done." button), `src/app/(main)/profile.tsx` (display name + sign out).
- [x] **Routing configured** — Expo Router with `(auth)` and `(main)` route groups, auth splash gate in index.tsx. Feed tab uses nested Stack for list → detail navigation.
- [x] **TypeScript compiles cleanly** — `tsc --noEmit` passes with zero errors.
- [x] **Edit accomplishment screen** — `src/app/(main)/feed/[id].tsx`. Tap card to edit, pre-populated form, save/delete, validation (1–280 title, ≤2000 note), haptic feedback.
- [ ] **Custom date/time picker** — Deferred. `done_at` defaults to "now" for MVP.
- [ ] **Skeleton loading cards** — Deferred. Using ActivityIndicator/RefreshControl for MVP.
- [x] **Vector icons** — Ionicons (`list-outline`, `add-circle-outline`, `person-outline`) via `@expo/vector-icons`.

### 6. QA & Testing

- [x] **Test plan designed** — 56 test cases: T-1.x (sign-up), T-2.x (sign-in), T-3.x (add), T-4.x (feed), T-5.x (edit), T-6.x (delete), T-7.x (profile), T-N.x (NFRs), T-S.x (security isolation), T-E.x (edge cases).
- [ ] **Automated tests written** — No test files exist yet.
- [ ] **RLS isolation tests executed** — T-S.1 through T-S.6 defined but not run.
- [ ] **Manual test pass** — Partial: app runs on simulator, sign-up/add/feed/edit verified working. Still need to test: sign-in after sign-out, edit save, long-press delete, edit-screen delete, profile/display-name, pull-to-refresh. See Next Steps.

### 7. App Store Prep

- [ ] **App icon** — Not designed.
- [ ] **Splash screen** — Not designed.
- [ ] **App Store metadata** — Name, description, screenshots, privacy policy.
- [ ] **Privacy policy** — Required for App Store. Must cover data stored in Supabase.
- [ ] **TestFlight build** — Not attempted.
- [ ] **Production environment** — Separate Supabase project for production vs. staging.

---

## Next Steps

Pick up in the next session:

1. **Complete manual test pass on simulator** — App is running, user `curltest@done.app` / `testpass123` exists. Remaining tests:
   - **T-2: Sign-in after sign-out** — Sign out from Profile tab, sign back in with `curltest@done.app` / `testpass123`. Verify it works without errors.
   - **T-5: Edit save** — Tap a card, change the title/note, tap Save. Go back to feed, verify the change persisted.
   - **T-5: Edit with markdown** — Add a note with markdown syntax (`**bold**`, `- list`, etc.), verify it renders formatted in feed.
   - **T-6: Long-press delete** — Long-press a card in feed, confirm delete, verify it disappears.
   - **T-6: Edit-screen delete** — Tap a card, tap "Delete Accomplishment" at bottom, confirm, verify redirect to feed and entry is gone.
   - **T-7: Profile** — Check Profile tab shows email and display name. Edit display name, verify it saves.
   - **T-7: Sign out** — Tap Sign Out, confirm, verify redirect to sign-in screen.
   - **T-1: Fresh sign-up** — Delete all users via SQL (`TRUNCATE auth.users CASCADE`), sign up with a fresh email. With email confirmation OFF, should auto-login directly to Feed. No need to visit sign-in screen.

2. **Fix sign-in after sign-out** — If sign-in fails after sign-out during testing, investigate. Likely cause: the `curltest@done.app` user was created via curl and may have edge cases. A user created through the normal sign-up flow should work cleanly. Test with a fresh sign-up first.

3. **Verify RLS in dashboard** — Check in Supabase dashboard that RLS is enabled on both `profiles` and `accomplishments` tables and policies are correct.

4. **Test email confirmation UX** — Re-enable email confirmation in Supabase dashboard, sign up with a new email, verify the "Account created! Check your email to confirm" message appears (not auto-login). Then try signing in before confirming — should show "Email not confirmed" with "Resend confirmation email" link. Disable confirmation again when done.

5. **Fix npm peer dep conflict** — `react-dom@19.2.0` was installed (matching `react@19.2.0`), but new `npm install` runs may still have issues with other deps expecting `react-dom@19.2.4`. Run `npm ls react-dom` to check. May need to pin in `package.json` overrides.

6. **CI security checks** — Implement RLS verification, `USING (true)` detection, `service_role` scanning per amendments. Requires deciding on CI platform (GitHub Actions? EAS Build?).

7. **SecureStore automated test** — Required by Risk #3 amendment. Until this exists, likelihood stays MEDIUM.

8. **App Store prep** — Icon, splash screen, metadata, privacy policy, TestFlight build.
