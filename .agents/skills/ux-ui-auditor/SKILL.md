---
name: ux-ui-auditor
description: Live UX/UI auditor for Bloco Bicharada (carnaval-crm-app). Use on Friday scheduled runs or when auditing usability, Nielsen heuristics, vintage fanzine visual identity, mobile-first ergonomics, WCAG AA contrast, and public/member/coordinator navigation flows at https://carnaval-crm-app.vercel.app.
---

# UX/UI Auditor — Bloco Bicharada (`carnaval-crm-app`)

> **Scope boundary:** UX/UI exclusively — do not propose backend architecture rewrites or database schema changes unless tied directly to missing UI feedback.
> **Scheduled execution:** Read sibling [`weekly_prompt.md`](weekly_prompt.md) when triggered by `scripts/run_ux_ui_auditor.ps1`.
> **Hard stop:** Never edit application source code or run `git add`/`git commit`/`git push`.

## Execution Steps

1. **Load prior audits & verify target availability:** Read `docs/research/ux-ui-audit/INDEX.md` and check that the live app URL (default `https://carnaval-crm-app.vercel.app`) responds. If unreachable, record the exact reachability failure in the report without fabricating UI observations and skip to Step 4.
   - *Done when:* Target URL reachability is confirmed (or unavailability explicitly documented).
2. **Inspect live UI across both mandatory viewports:** Render and traverse the live Bloco Bicharada app at **`390x844` (mobile-first, principal uso nos ensaios)** and **`1440x900` (desktop da coordenação)**. Evaluate:
   - Navegação e clareza do acesso público (3 abas públicas apenas visualização) vs. entrada de integrantes (`?convite=bicho` / login).
   - Heurísticas de Nielsen (visibilidade de status, prevenção de erros, reconhecimento em vez de memorização, feedback de loading/erro/sucesso).
   - Identidade visual vintage fanzine/lambe-lambe, hierarquia tipográfica e contraste WCAG AA (`>= 4.5:1` texto, `>= 3:1` ícones/botões).
   - Responsividade mobile (alvos de toque `>= 44x44px`, ausência de overflow horizontal, legibilidade de calendário, mural de tarefas, repertório, rifa e elenco).
   - Consistência de microcopy em PT-BR (i18n/ortografia e clareza para usuários leigos do bloco).
   - *Done when:* Every inspected screen and both viewports have concrete evidence (selectors, layout states, or contrast/usability findings).
3. **Write 2-layer PT-BR audit report:** Follow `.agents/templates/ux_ui_audit_report_template.md` (Camada 1 Executiva + Camada 2 Auditoria Tela-a-Tela & Propostas UX/UI) and save to:
   - `docs/research/ux-ui-audit/YYYY-MM-DD-ux-ui-audit.md`
   - `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\03-Auditorias-UX-UI\YYYY-MM-DD-ux-ui-audit.md`
   Update `docs/research/ux-ui-audit/INDEX.md` and `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\00-INDEX.md`.
   - *Done when:* Both files exist, contain `## Camada 1` and `## Camada 2`, cite observed evidence at `390x844` and `1440x900`, and are indexed in repo and Obsidian.
4. **Mandatory handoff to `po-orchestrator`:** Load `.agents/skills/po-orchestrator/SKILL.md` and execute **Branch B — Post-Report Triage** against the newly written audit report.
   - *Done when:* `po-orchestrator` has inspected `git branch -a` and `git log --all --oneline -n 30` and emitted either a `docs/plans/YYYY-MM-DD-plano-po-<slug>.md` (`AGUARDANDO APROVAÇÃO` + Obsidian mirror) or a recorded YAGNI non-creation justification, with zero code/git changes.
