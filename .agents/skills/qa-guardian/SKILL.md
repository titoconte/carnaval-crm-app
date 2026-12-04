---
name: qa-guardian
description: Mandatory final QA, test, build, permission, and security gate for Bloco Bicharada (carnaval-crm-app). Use before closing any feature or bugfix branch or merging into main.
---

# QA Guardian — Bloco Bicharada (`carnaval-crm-app`)

> **Mandatory Gate:** No code task is complete until `qa-guardian` verifies all checks below and reports green status to `po-orchestrator`.

## Verification Checklist

1. **Automated Test Suite:**
   - Run `npm test` (`tsx --test tests/**/*.test.ts`) and verify 100% pass rate with zero skipped/failing tests.
   - If Python scripts/tests were touched, also run `npm run test:python` (`python -m pytest tests/`).
2. **Type Safety & Production Build:**
   - Run `npx tsc --noEmit` (zero TypeScript errors; ensure temporary `tsconfig.tsbuildinfo` is ignored/clean).
   - Run `npm run build` (Next.js production build succeeds cleanly for Vercel deployment).
3. **Domain & Access-Control Regression Audit:**
   - Verify `publico` access remains restricted to the 3 read-only public tabs.
   - Verify `coordenador`-only routes (such as `/api/presencas`) reject unauthenticated or non-coordinator callers.
   - Verify tasks remain persisted exclusively in the database without `localStorage` rollback.
   - Verify every new/modified function has a concise explanatory comment.
4. **Security & Hygiene Audit:**
   - Scan diff for leaked secrets, tokens, `POSTGRES_URL`, or personal CPFs.
   - Verify `git status` has no stray temp files or unignored runner logs (`logs/`).
5. **Report to `po-orchestrator`:**
   - Deliver an objective pass/fail summary (exact test counts, build result, security check) so `po-orchestrator` can close the branch and update the Obsidian mirror.
