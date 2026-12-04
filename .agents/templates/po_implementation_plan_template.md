# Plano de Implementação PO — {{TITLE}}

- **Data:** `{{DATE}}`
- **Status:** `AGUARDANDO APROVAÇÃO` *(Nenhum código-fonte alterado nem commit/push realizado)*
- **Autor:** `po-orchestrator` (Triagem Automática Pós-Relatório)
- **Origem:** `{{ORIGIN_AGENT}}` (`carnaval-research-radar` | `ux-ui-auditor`)
- **Escopo Alvo:** `[Domínio / API / Banco | Frontend UX/UI | Ambos]`
- **Branch Sugerida (pós-aprovação):** `feat/{{SLUG}}`
- **Espelho Obsidian:** `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\{{DATE}}-plano-po-{{SLUG}}.md` *(+ referência em `00-INDEX.md`)*

---

## 1. Origem do Relatório & Histórico Consultado

- **Relatório gatilho:** `{{TRIGGER_REPORT_PATH}}`
- **Relatórios anteriores consultados:**
  - `docs/research/carnaval-radar/INDEX.md` — {{PREVIOUS_RADAR_REPORTS}}
  - `docs/research/ux-ui-audit/INDEX.md` — {{PREVIOUS_UX_REPORTS}}
- **Síntese do achado priorizado:**
  - {{FINDING_SUMMARY}}

---

## 2. Checagem de Branches & Commits Reais (Anti-Duplicação)

Inspeção obrigatória executada antes da decisão (`git branch -a` e `git log --all --oneline -n 30`):

- **Branches locais/remotas verificadas:**
  - {{BRANCHES_CHECKED}}
- **Commits recentes relevantes verificados:**
  - {{RECENT_COMMITS_CHECKED}}
- **Veredito de unicidade:**
  - {{DUPLICATION_CHECK_RESULT}} *(Confirmar que o item não existe em `main`/`feature/*` nem está em implementação ativa.)*

---

## 3. Decisão do PO (Triagem Crítica & YAGNI)

- **Decisão:** `[PROPOR PLANO DE IMPLEMENTAÇÃO | SEM IMPLEMENTAÇÃO NESTA RODADA]`
- **Justificativa de Valor (Operação do Bloco Bicharada — Carnaval 2027):**
  - {{VALUE_JUSTIFICATION}}
- **Compatibilidade com Invariantes do `carnaval-crm-app`:**
  - **Controle de Acesso (`publico` / `bicho` / `coordenador`):** {{ACCESS_CONTROL_IMPACT}}
  - **Persistência Vercel Postgres/Neon & Blob (Free Tier, sem `localStorage` para tarefas):** {{PERSISTENCE_IMPACT}}
  - **Experiência Mobile-First & Estética Fanzine:** {{MOBILE_UX_IMPACT}}
- **Itens do Relatório Descartados / Adiados (YAGNI):**
  | Item do Relatório | Decisão | Motivo Objetivo |
  | :--- | :---: | :--- |
  | {{DISCARDED_ITEM_1}} | `Adiado` / `Descartado` | {{DISCARDED_REASON_1}} |

> *Caso a decisão seja `SEM IMPLEMENTAÇÃO NESTA RODADA`, preencha as seções 1 a 3 e marque as seções 4 a 6 como `N/A — Sem implementação proposta nesta rodada`.*

---

## 4. Contrato Técnico (Contract-First)

### 4.1 Módulos & Arquivos Previstos
- **Domínio / API / Banco:** {{BACKEND_FILES}}
- **Frontend / Componentes:** {{FRONTEND_FILES}}
- **Testes & Documentação:** {{TEST_AND_DOC_FILES}}

### 4.2 Contrato de Dados / API / UI
```json
{
  "contract_version": "1.0",
  "endpoint_or_component": "/api/... ou ComponentName",
  "allowed_roles": ["coordenador", "bicho", "publico"],
  "request_or_props": {},
  "response_or_state": {},
  "persistence_rule": "Vercel Postgres/Neon sem fallback destrutivo de localStorage"
}
```

### 4.3 Invariantes Inegociáveis
- 100% compatível com o plano gratuito da Vercel (Postgres/Neon + Blob).
- Controle de acesso validado na UI e nas rotas `/api/*`.
- Comentários explicativos nas funções e testes automatizados em `tests/*.test.ts`.
- Zero segredos, tokens, senhas ou CPFs em código, logs, relatórios ou Obsidian.

---

## 5. Mapa de Subagentes Executores & Tasks Atômicas

Definição explícita dos subagentes que atuarão após aprovação humana (`.agents/rules/subagent_orchestration.md`):

| Task | Subagente Executor | Skill Obrigatória | Escopo Atômico | Dependência | Commit Previsto |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **Task 1** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | {{TASK_1_SCOPE}} | — | `feat(...): ...` |
| **Task 2** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | {{TASK_2_SCOPE}} | Task 1 | `feat(...): ...` |
| **Task Final** | `qa-guardian` *(obrigatório)* | `.agents/skills/qa-guardian/SKILL.md` | `npm test`, `npx tsc --noEmit`, `npm run build`, auditoria de permissões/segredos e espelho Obsidian | Tasks anteriores | `test(qa): ...` |

---

## 6. Critérios de Aceite (BDD / Gherkin) & Gate `qa-guardian`

### Cenário 1 — Fluxo Principal
- **Dado** {{GIVEN_1}}
- **Quando** {{WHEN_1}}
- **Então** {{THEN_1}}

### Cenário 2 — Controle de Acesso ou Edge Case
- **Dado** {{GIVEN_2}}
- **Quando** {{WHEN_2}}
- **Então** {{THEN_2}}

### Checklist Obrigatório do Gate `qa-guardian`
- [ ] `npm test` (`tsx --test tests/**/*.test.ts`) com 100% de aprovação.
- [ ] `npx tsc --noEmit` e `npm run build` sem erros.
- [ ] Controle de acesso (`publico` / `bicho` / `coordenador`) e persistência em banco validados.
- [ ] Zero segredos vazados e espelho no Obsidian atualizado após execução aprovada.

---

## 7. Limites de Autonomia & Próxima Ação

- **Restrição cumprida:** Nenhum arquivo de código-fonte foi modificado e nenhum `git add`/`git commit`/`git push` foi executado nesta rodada agendada.
- **Próximo passo:** Aguardar aprovação humana para abrir a branch `feat/{{SLUG}}` e despachar os subagentes definidos na Seção 5.
