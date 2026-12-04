Execute a rodada semanal do subagente `carnaval-research-radar` para o projeto **Bloco Bicharada (`carnaval-crm-app`)** (`C:\Users\titoc\OneDrive\Documentos\Bixarada\carnaval-crm-app`), seguindo estritamente `.agents/skills/carnaval-research-radar/SKILL.md` e `.agents/templates/carnaval_research_report_template.md`.

### Escopo obrigatório da pesquisa
1. Next.js 16, React 19, Vercel Postgres (Neon) e Vercel Blob no plano gratuito — sincronização multi-usuário sem cache obsoleto e performance serverless.
2. Gestão operacional de coletivos culturais, bandas e blocos de carnaval — controle de frequência em ensaios, curadoria de repertório, divisão por naipes, rifas e livro-caixa transparente.
3. Ergonomia mobile-first/PWA para uso na rua e em ensaios (baixa conectividade, compartilhamento rápido no WhatsApp, links de convite de primeiro acesso).
4. Radar de comunidades técnicas e de produto (`r/nextjs`, `r/webdev`, Hacker News, Vercel/Neon changelogs).

### Entregáveis obrigatórios
1. Salvar relatório híbrido em 2 camadas (PT-BR) em:
   - `docs/research/carnaval-radar/<DATA>-carnaval-radar.md`
   - `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\02-Pesquisas\<DATA>-carnaval-radar.md`
2. Atualizar `docs/research/carnaval-radar/INDEX.md` e `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\00-INDEX.md`.
3. **Handoff obrigatório imediato:** Acionar `.agents/skills/po-orchestrator/SKILL.md` (Branch B — Post-Report Triage), inspecionar `git branch -a` e `git log --all --oneline -n 30`, aplicar filtro YAGNI e, se justificado, gerar `docs/plans/<DATA>-plano-po-<slug>.md` com status `AGUARDANDO APROVAÇÃO` (definindo subagentes executores) + espelho em `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\`.

### Restrições invioláveis
- **NUNCA** alterar código-fonte da aplicação (`src/`, `tests/`, `public/`).
- **NUNCA** executar `git add`, `git commit` ou `git push`.
- **NUNCA** gravar segredos, senhas, tokens ou CPFs nos relatórios.
- Citar apenas URLs e novidades reais verificadas nesta execução.
