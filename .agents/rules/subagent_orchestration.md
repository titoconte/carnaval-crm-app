# Regra de Orquestração via `po-orchestrator` & Subagentes — Bloco Bicharada (`carnaval-crm-app`)

Esta regra é **obrigatória e inegociável** para todas as tarefas desenvolvidas no repositório **`carnaval-crm-app`** (CRM & Portal do **Bloco Bicharada — Carnaval 2027**, Next.js 16 + React 19 + TypeScript + Vercel Postgres/Neon + Vercel Blob).

---

## 1. Princípio Central

1. **Definição Obrigatória pelo `po-orchestrator`:**
   - Toda nova tarefa (feature, bugfix, evolução de UX/UI, refatoração, pesquisa semanal ou auditoria ao vivo) **começa pela leitura e aplicação de `.agents/skills/po-orchestrator/SKILL.md`**.
   - Cabe ao **`po-orchestrator`** definir escopo, contrato *Contract-First* (tipos em `src/data/blocoData.ts`, rotas `/api/*` e estados de UI), critérios de aceite (*Definition of Done*), branch Git (`feat/...` ou `fix/...`) publicada no GitHub e a quebra em **tasks atômicas por domínio**.

2. **Execução Delegada aos Subagentes Especializados:**
   - Após a definição pelo `po-orchestrator`, cada task é delegada ao subagente especialista correspondente (carregando sua `SKILL.md` em `.agents/skills/<subagente>/SKILL.md`), em paralelo quando as frentes forem independentes.
   - Evitar edição concorrente do mesmo arquivo por dois subagentes; respeitar dependências sequenciais (ex.: contrato de domínio/API → componentes React → gate `qa-guardian`).

3. **Invariantes Inegociáveis do `carnaval-crm-app`:**
   - **Controle de Acesso por Perfil:** `publico` (visualização restrita às 3 abas públicas), `bicho` (membro autenticado, edição colaborativa conforme regras) e `coordenador` (gestão completa, lista de presença `/api/presencas`, calendário, curadoria de repertório, usuários e exclusões sensíveis).
   - **Persistência Confiável & Multi-Usuário:** tarefas e dados críticos persistem no banco (Vercel Postgres/Neon) sem reversão por cache/stale state e **sem `localStorage` para tarefas**.
   - **Zero Segredos & Privacidade:** nunca gravar tokens, senhas reais, CPFs ou `POSTGRES_URL` em código, relatórios ou Obsidian.
   - **Padrões de Desenvolvimento:** branch criada e publicada antes de codar, 1 commit atômico por task, comentários explicativos em funções e testes automatizados (`tsx --test`).

---

## 2. Roteamento Obrigatório de Subagentes

| Domínio da Task | Subagente / Skill Obrigatória | Escopo de Execução |
| :--- | :--- | :--- |
| **Definição, Contrato & Triagem PO** | `po-orchestrator` (`.agents/skills/po-orchestrator/SKILL.md`) | Escopo, contrato *Contract-First*, filtro YAGNI, quebra em tasks, branch Git, triagem pós-pesquisa/UX e espelhamento no Obsidian (`Bicharada`). |
| **Engenharia Full-Stack Next.js / DB / Blob** | `fullstack-nextjs-engineer` (`.agents/skills/fullstack-nextjs-engineer/SKILL.md`) | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS (visual fanzine/lambe-lambe), `src/data/blocoData.ts`, `src/lib/db.ts`, `src/lib/blob.ts`, rotas `src/app/api/*` e testes unitários/integração. |
| **Pesquisa Semanal do Domínio** | `carnaval-research-radar` (`.agents/skills/carnaval-research-radar/SKILL.md`) | Radar semanal (quintas 13h00) sobre gestão de coletivos culturais/blocos, Next.js 16 / React 19 / Vercel Postgres & Blob free-tier, PWA/mobile-first para ensaios e engajamento comunitário. |
| **Auditoria UX/UI ao Vivo** | `ux-ui-auditor` (`.agents/skills/ux-ui-auditor/SKILL.md`) | Auditoria semanal (sextas 13h00) **exclusivamente em UX/UI** no app ao vivo (`https://carnaval-crm-app.vercel.app`): mobile-first (`390x844`) + desktop (`1440x900`), Heurísticas de Nielsen, estética fanzine, WCAG AA e fluxos por perfil. |
| **Homologação, Testes & Segurança** | `qa-guardian` (`.agents/skills/qa-guardian/SKILL.md`) | **Gate final obrigatório** antes de encerrar qualquer tarefa de código: `npm test`, `npx tsc --noEmit`, `npm run build`, regressão de permissões/persistência e varredura de segredos. |

---

## 3. Protocolo Operacional Padrão

1. **Entrada:** Receber a demanda do usuário (via IDE ou Telegram) ou gatilho pós-relatório.
2. **Definição (`po-orchestrator`):**
   - Ler `.agents/skills/po-orchestrator/SKILL.md` e inspecionar `git branch -a` + `git log --all --oneline -n 30`.
   - Definir arquivos impactados, contrato *Contract-First*, branch publicada e plano de delegação.
3. **Execução Delegada:**
   - Despachar frentes para `fullstack-nextjs-engineer`, `carnaval-research-radar` ou `ux-ui-auditor` com contrato fechado e critérios verificáveis.
4. **Gate Final (`qa-guardian`):**
   - Rodar `npm test`, `npx tsc --noEmit`, `npm run build` e auditoria de permissões/segredos/persistência.
5. **Fechamento (`po-orchestrator`):**
   - Confirmar commits atômicos por task, publicação da branch e espelhamento da documentação em `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\`.

---

## 4. Fluxo Encadeado Pós-Pesquisa e Pós-Auditoria UX/UI (Handoff Automático)

```mermaid
flowchart LR
    Radar["carnaval-research-radar<br/>(Quinta 13h00 / sob demanda)"] --> SaveReport["Relatorio em 2 Camadas<br/>(Repo + Obsidian)"]
    UxAudit["ux-ui-auditor<br/>(Sexta 13h00 / sob demanda)"] --> SaveReport
    SaveReport --> POTriage["po-orchestrator<br/>(Relatorios + git branch -a / git log -n 30 + YAGNI)"]
    POTriage -->|Justifica implementacao| Plan["Plano de Implementacao<br/>docs/plans/YYYY-MM-DD-plano-po-slug.md<br/>(AGUARDANDO APROVACAO + Obsidian)"]
    POTriage -->|Nao justifica nesta rodada| NoPlan["Justificativa objetiva de nao criacao"]
    Plan --> HumanApproval["Aprovacao Humana<br/>(So entao abre branch e despacha subagentes)"]
```

- **Entradas obrigatórias do `po-orchestrator` no handoff:** relatório recém-salvo + índices `docs/research/carnaval-radar/INDEX.md` e `docs/research/ux-ui-audit/INDEX.md` + inspeção real do repositório (`git branch -a` e `git log --all --oneline -n 30`).
- **Saída quando aprovado pelo filtro YAGNI:** plano baseado em `.agents/templates/po_implementation_plan_template.md`, salvo em `docs/plans/YYYY-MM-DD-plano-po-<slug>.md` com status `AGUARDANDO APROVAÇÃO` e espelhado em `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\` (referenciado em `00-INDEX.md`), especificando contrato *Contract-First*, critérios de aceite e exatamente quais subagentes atuarão (`fullstack-nextjs-engineer`, `qa-guardian`).
- **Restrição inviolável nas rodadas agendadas:** o handoff encerra na entrega do plano (`AGUARDANDO APROVAÇÃO`) ou na justificativa de não criação — **nunca** altera código-fonte nem executa `git add`, `git commit` ou `git push` automaticamente.

---

## 5. Exceções Permitidas

- Consultas puramente informativas ou leituras sem modificação de arquivos.
- Execução direta solicitada explicitamente pelo usuário naquela mensagem.
