Execute a auditoria semanal ao vivo do subagente `ux-ui-auditor` para o app **Bloco Bicharada (`carnaval-crm-app`)** (URL padrão `https://carnaval-crm-app.vercel.app`, ou a URL informada acima), seguindo estritamente `.agents/skills/ux-ui-auditor/SKILL.md` e `.agents/templates/ux_ui_audit_report_template.md`.

### Foco exclusivo (UX/UI)
1. Usabilidade mobile-first (`390x844`) e desktop (`1440x900`), ausência de overflow horizontal e alvos de toque confortáveis para uso durante ensaios.
2. Heurísticas de Nielsen: clareza das 3 abas públicas, fluxo de entrada/primeiro acesso, feedback visual de estados (carregamento, erro, sucesso, vazio).
3. Coerência do Design System vintage fanzine/lambe-lambe, hierarquia tipográfica, contraste WCAG AA e microcopy em PT-BR acessível para integrantes não técnicos.
4. Oportunidades de novas interações UX/UI de alto valor para calendário/presença, mural de tarefas, repertório, elenco e rifa.

### Entregáveis obrigatórios
1. Salvar auditoria híbrida em 2 camadas (PT-BR) em:
   - `docs/research/ux-ui-audit/<DATA>-ux-ui-audit.md`
   - `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\03-Auditorias-UX-UI\<DATA>-ux-ui-audit.md`
2. Atualizar `docs/research/ux-ui-audit/INDEX.md` e `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\00-INDEX.md`.
3. **Handoff obrigatório imediato:** Acionar `.agents/skills/po-orchestrator/SKILL.md` (Branch B — Post-Report Triage), inspecionar `git branch -a` e `git log --all --oneline -n 30`, aplicar filtro YAGNI e, se justificado, gerar `docs/plans/<DATA>-plano-po-<slug>.md` com status `AGUARDANDO APROVAÇÃO` (definindo subagentes executores) + espelho em `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\`.

### Restrições invioláveis
- **NUNCA** alterar código-fonte da aplicação (`src/`, `tests/`, `public/`).
- **NUNCA** executar `git add`, `git commit` ou `git push`.
- **NUNCA** gravar segredos, senhas ou tokens nos relatórios; se a URL alvo estiver indisponível, registrar a indisponibilidade com honestidade sem inventar evidências.
