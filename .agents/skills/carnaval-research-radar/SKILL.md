---
name: carnaval-research-radar
description: Weekly domain and technical research radar for Bloco Bicharada (carnaval-crm-app). Use on Thursday scheduled runs or when researching community/cultural-collective CRM practices, Next.js 16 / React 19 / Vercel Postgres & Blob free-tier patterns, mobile-first event/rehearsal UX, and carnival block operational workflows.
---

# Carnaval Research Radar — Bloco Bicharada (`carnaval-crm-app`)

> **Scheduled execution:** Read sibling [`weekly_prompt.md`](weekly_prompt.md) when triggered by `scripts/run_carnaval_research_agent.ps1`.
> **Hard stop:** Never edit application source code or run `git add`/`git commit`/`git push`.

## Execution Steps

1. **Load prior baseline:** Read `docs/research/carnaval-radar/INDEX.md` and the latest report (if any) to avoid repeating covered findings.
   - *Done when:* Previously covered topics and URLs are noted so this run surfaces net-new signal.
2. **Research current sources:** Search technical blogs, changelogs, and communities across all 4 focus tracks:
   - **Next.js 16 / React 19 / Vercel Free Tier:** Vercel Postgres/Neon serverless connection patterns, Vercel Blob optimization, multi-user sync without stale cache (`nextjs.org/blog`, `vercel.com/changelog`, `neon.tech/blog`).
   - **Gestão de Blocos, Coletivos Culturais & Bandas Comunitárias:** melhores práticas de controle de presença em ensaios, gestão de elenco/naipes, repertório colaborativo, rifas digitais e transparência financeira (caixa de bar/prestação de contas).
   - **Experiência Mobile-First / PWA em Campo (Rua & Ensaio):** uso offline/baixa conectividade em ensaios, compartilhamento via WhatsApp, links de convite e acessibilidade mobile.
   - **Radar de Fóruns & Comunidades:** `r/nextjs`, `r/reactjs`, `r/webdev`, Hacker News e discussões de Product/UX para comunidades voluntárias.
   - *Done when:* Every track has at least 1 primary source URL verified from web search (zero fabricated links or versions).
3. **Write 2-layer PT-BR report:** Follow `.agents/templates/carnaval_research_report_template.md` (Camada 1 Executiva + Camada 2 Anexo Técnico Acionável) and save to:
   - `docs/research/carnaval-radar/YYYY-MM-DD-carnaval-radar.md`
   - `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\02-Pesquisas\YYYY-MM-DD-carnaval-radar.md`
   Update `docs/research/carnaval-radar/INDEX.md` and `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\00-INDEX.md`.
   - *Done when:* Both files exist, contain `## Camada 1` and `## Camada 2`, cite real URLs, and are indexed in repo and Obsidian.
4. **Mandatory handoff to `po-orchestrator`:** Load `.agents/skills/po-orchestrator/SKILL.md` and execute **Branch B — Post-Report Triage** against the newly written report.
   - *Done when:* `po-orchestrator` has inspected `git branch -a` and `git log --all --oneline -n 30` and emitted either a `docs/plans/YYYY-MM-DD-plano-po-<slug>.md` (`AGUARDANDO APROVAÇÃO` + Obsidian mirror) or a recorded YAGNI non-creation justification, with zero code/git changes.
