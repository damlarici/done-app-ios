# Security Amendments & Owner Decisions — Done. App

**Version:** 1.0
**Status:** Active
**Scope:** Applies to all AppSec Reviewer outputs, Pen Tester outputs, and Policy Sentinel checks.
**Authority:** These amendments are owner-level decisions. They override AppSec Reviewer defaults where they conflict.

> **For Claude Code sessions:** When adopting the AppSec Reviewer or Pen Tester role, read this file alongside your role prompt. These amendments are not suggestions — they are finalized owner decisions that must be reflected in every risk assessment output.

---

## How This File Fits the Workflow

```
AppSec Reviewer (APPSEC_REVIEWER.md)
  └── reads this file
  └── produces Risk Assessment using amended format + ratings below
        └── Policy Sentinel (POLICY_SENTINEL.md) gates the output
              └── Team Lead merges if PASS
```

This file is the single source of truth for security decisions made by the project owner. It is version-controlled alongside the codebase. Do not duplicate these decisions into other files — reference this file instead.

---

## Section 1 — Required Output Format for All Risk Assessments

Every risk assessment produced by the AppSec Reviewer must use the following table structure. No exceptions.

| # | Risk | Likelihood | Impact | Mitigation | Detection |
|---|------|-----------|--------|------------|-----------|
| n | Description | LOW/MEDIUM/HIGH | LOW/MEDIUM/HIGH/CRITICAL | What prevents it | How we know if it breaks |

**The Detection column is mandatory.** Mitigation prevents; detection catches. Every risk entry must answer: *"How will we notice this broke in production?"*

---

## Section 2 — Amended Risk Ratings & Mitigations

### Risk #1 — RLS Not Enabled (Deny-by-Default Gate)

**Amendment:** CI check for `relrowsecurity` is necessary but not sufficient alone.

**Required additional gates (all must be implemented):**

- Fail the build if any table in the `public` schema lacks RLS enabled.
- Fail the build if any RLS policy contains `USING (true)` on user-owned tables — this is a broad-access foot-gun.
- Fail the build if any new table is owned by an overly-privileged role.
- Fail the build or flag in review if `service_role` key is referenced anywhere in client-side code (React Native bundle, `.env.local` committed to repo, etc.).
- **Migration review gate (pre-merge):** Every migration PR must include a human or automated review step confirming RLS is enabled and policies are correctly scoped before the migration is applied. CI catches post-hoc; migration review catches pre-merge.

**Rationale:** `service_role` bypasses RLS entirely. A single client-side exposure makes all RLS policies irrelevant.

---

### Risk #2 — Session Race Condition on App Launch

**Amendment:** "HIGH" severity is plausible but underspecified. Impact must be classified per failure mode before a severity is assigned.

**Classify impact as one of the following — do not leave it ambiguous:**

| Failure Mode | Correct Impact Label |
|---|---|
| Brief flash of unauthorized UI or data before auth resolves | **Unauthorized screen/data flash — PRIVACY LEAK** |
| Wrong route selected (auth loop, redirect to wrong screen) | **Auth loop — UX BREAK, auth bypass unlikely** |
| API calls made before auth token is available | **Unauthenticated calls — potential data exposure** |

**Required mitigation:** Auth state must be resolved before any navigation or data fetch is initiated. Use a loading/splash gate that blocks rendering until Supabase session is confirmed or absent.

---

### Risk #3 — SecureStore Fallback to AsyncStorage

**Amendment:** Likelihood upgraded from LOW to **MEDIUM** unless the following condition is met and maintained:

> An automated test asserting token storage location (SecureStore, not AsyncStorage) passes on **both iOS and Android** in CI on every build.

If that test exists and is green: LOW likelihood is acceptable.
If that test does not exist or is not enforced in CI: **MEDIUM likelihood / HIGH impact** is the required rating.

**Rationale:** Mobile storage regressions after SDK upgrades are historically common. A static LOW rating without an automated assertion gives false confidence.

---

### Risk #4 — Duplicate Accomplishment Entry on Submit

**Amendment:** Button disable is necessary but insufficient. Duplicates can still occur from:

- Slow network retries
- App resume after backgrounding mid-submit
- Double taps before state flips
- Backend retry semantics

**Required architectural mitigation (not optional):** Add an idempotency key and a unique constraint on `(user_id, client_generated_id)` for accomplishment entry creates in the database. This converts a potential data integrity issue into an annoying-but-harmless UX retry. Without this, duplicate data can persist silently.

---

### Risk #5 — Feed Sort Order Incorrect

**Amendment:** Do not label this as cosmetic. The accomplishment feed is the core product truth surface.

**Required label:** **Integrity / UX Trust Risk**

Wrong ordering can cause:
- User mistrust ("the app is lying about when I did things")
- Missed entries (user assumes they didn't log something)
- Incorrect analytics or summaries in future features

LOW/MEDIUM severity rating is acceptable, but the risk description must explicitly use the **Integrity/UX Trust** label.

---

### Risk #6 — Category Name Uniqueness Conflict

**Amendment:** "One gets error" is correct but the mitigation is incomplete.

**Required UX mitigations (all three):**

1. Show a graceful "name already taken" error — not a generic failure.
2. Suggest alternatives (e.g., append a number, show similar names).
3. Log a metric for how often this conflict occurs — useful for both engineering (constraint health) and product (naming pattern insights).

---

### Risk #7 — Android Back Button Navigation

**Amendment:** MEDIUM/MEDIUM is acceptable only if the back button cannot expose auth screens in a way that enables session confusion.

**Conditional severity escalation:** If pressing back could lead a user to believe they are signed out while API calls still proceed with a valid session (session confusion), escalate Impact to **HIGH**.

If the failure mode is purely navigation annoyance with no auth state confusion: MEDIUM/MEDIUM is fair.

**Required check:** Test explicitly whether back-navigating past the auth screen leaves the Supabase session active and whether any subsequent screen can make authenticated calls.

---

## Section 3 — New Risk (Owner-Added)

### Risk #8 — Client Key / Environment Misconfiguration

**This risk was missing from the initial assessment and must be included in all future outputs.**

| Field | Value |
|---|---|
| **Likelihood** | MEDIUM |
| **Impact** | HIGH to CRITICAL |
| **Description** | Accidentally shipping wrong Supabase URL/key, mixing staging and production environments, or exposing privileged keys (`service_role`) in the client bundle. Classic "everything is fine until it isn't" failure mode. |
| **Mitigation** | Build-time checks validating env vars are present and match expected project ref format. Runtime sanity check: allowlist of known Supabase project refs — reject if mismatch. Never bundle `service_role` key. Secret scanning in CI (e.g., truffleHog or similar). Separate `.env.staging` and `.env.production` with explicit build targets. |
| **Detection** | Secret scanning alerts in CI. Runtime project ref mismatch error logged and surfaced to dev. Monitoring alert if unexpected Supabase project ref appears in production logs. |

---

## Section 4 — Format Rules for Future Risk Entries

When the AppSec Reviewer or Pen Tester adds new risks beyond the above, they must:

1. Use the table format defined in Section 1 (including Detection column).
2. Not use the label "cosmetic" for any risk in Done. — the accomplishment feed is the product; presentation errors are integrity errors.
3. Specify which failure mode applies for any ambiguous severity (see Risk #2 pattern).
4. Flag any risk rated LOW that lacks an automated test asserting the mitigation is active — LOW without automation is MEDIUM.

---

## Changelog

| Version | Date | Author | Summary |
|---------|------|--------|---------|
| 1.0 | 2026-02-26 | Project Owner | Initial amendments: Risks #1–7 refined, Risk #8 added, Detection column mandated, format rules established. |
