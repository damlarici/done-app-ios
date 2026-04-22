# Done. — Agent Team README

This folder contains role prompts for a multi-agent development team building the Done. app. Each file defines a specialized agent role with security constraints, project context, and output format expectations.

---

## Agent Roster

| File | Role | Purpose |
|------|------|---------|
| `TEAM_LEAD.md` | Team Lead (Orchestrator) | Only decider. Coordinates all other agents. |
| `BUSINESS_ANALYST.md` | Business Analyst | User stories + acceptance criteria |
| `UX_DESIGNER.md` | UI/UX Designer | Flows, screens, states |
| `RN_DEVELOPER.md` | React Native Developer | Frontend implementation (patch-only) |
| `BACKEND_DEVELOPER.md` | Backend Developer (Supabase) | Schema, RLS, Edge Functions (patch-only) |
| `QA_TESTER.md` | QA Tester | Test plans + regression design |
| `APPSEC_REVIEWER.md` | AppSec Reviewer | Security review of architecture + patches |
| `PEN_TESTER.md` | Pen Tester | Adversarial threat modeling |
| `POLICY_SENTINEL.md` | Policy Sentinel | Final gate: injection + leak + regression check |
| `_SHARED_PREAMBLE.md` | Shared Preamble | Security baseline baked into all prompts |

---

## How to Use with Claude Code

### Starting an agent session

In your terminal, launch Claude Code from the project root:

```bash
cd /Users/codeenv/claude-projects/done-app-ios/DONE
claude
```

Then in the Claude Code session, invoke an agent by loading its role prompt:

```
Read the file .claude/agents/TEAM_LEAD.md and adopt that role for this session. 
Your task is: [describe the task]
```

Or for a specific specialist:

```
Read .claude/agents/BUSINESS_ANALYST.md and adopt that role.
The feature we need stories for is: [describe feature]
```

### Recommended orchestration order

For each new feature or architectural decision:

1. **Team Lead** → decompose the task, define scope
2. **Business Analyst** → user stories + acceptance criteria
3. **UX Designer** → flows + screen states
4. **AppSec Reviewer** → threat model + security requirements (before any code)
5. **Backend Developer** → schema + RLS + migrations
6. **React Native Developer** → UI + client-side implementation
7. **QA Tester** → test plan against acceptance criteria
8. **Pen Tester** → adversarial review of the implementation
9. **Policy Sentinel** → final PASS/FAIL gate on all outputs
10. **Team Lead** → merge decision + final artifacts

### Important notes

- Run each agent in its **own Claude Code session** where possible. Mixing agents in one context window increases role confusion risk.
- The Policy Sentinel should always be the **last step** before the Team Lead finalizes anything.
- Never paste Supabase keys, JWT secrets, or database passwords into any agent session.
- The `service_role` key should never appear in any agent output or client-side code — ever.

---

## Project Stack Quick Reference

- **App:** Done. (accomplishment tracker, not a to-do list)
- **Framework:** React Native + Expo + TypeScript
- **Backend:** Supabase (PostgreSQL + Auth + RLS + Edge Functions)
- **Token storage:** expo-secure-store (never plain AsyncStorage for auth tokens)
- **Navigation:** React Navigation
- **Primary platform:** iOS, secondary Android
