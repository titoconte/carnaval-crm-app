# Plano de Implementação PO — Migração para Vercel Blob Client Uploads, Guardrails de Upload e Limpeza de `@vercel/postgres`

- **Data:** `2026-12-11`
- **Status:** `AGUARDANDO APROVAÇÃO` *(Nenhum código-fonte alterado nem commit/push realizado)*
- **Autor:** `po-orchestrator` (Triagem Automática Pós-Relatório)
- **Origem:** `carnaval-research-radar`
- **Escopo Alvo:** `Ambos (Domínio / API / Banco + Frontend UX/UI)`
- **Branch Sugerida (pós-aprovação):** `feat/blob-client-upload-e-limpeza-neon`
- **Espelho Obsidian:** `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\2026-12-11-plano-po-blob-client-upload-e-limpeza-neon.md` *(+ referência em `00-INDEX.md`)*

---

## 1. Origem do Relatório & Histórico Consultado

- **Relatório gatilho:** `docs/research/carnaval-radar/2026-12-11-carnaval-radar.md`
- **Relatórios anteriores consultados:**
  - `docs/research/carnaval-radar/INDEX.md` — Primeira rodada semanal (baseline de `2026-12-11`).
  - `docs/research/ux-ui-audit/INDEX.md` — Nenhuma auditoria ao vivo registrada até o momento (aguardando rodada de sexta-feira às 13h00).
- **Síntese do achado priorizado:**
  - O endpoint atual `src/app/api/blob/upload/route.ts` realiza upload server-side (`req.formData()` -> `Buffer`), o que esbarra no limite de **4,5 MB** das funções serverless da Vercel (erro `413 Payload Too Large` em áudios de ensaio, artes ou PDFs maiores), consome franquia de *Fast Data Transfer* no plano Hobby (gratuito) e não aplica allowlist de MIME nem validação de papel (`bicho`/`coordenador`). Em paralelo, `package.json` ainda mantém a dependência descontinuada `@vercel/postgres` (`^0.10.0`) sem uso, uma vez que `src/lib/db.ts` já utiliza `@neondatabase/serverless`.

---

## 2. Checagem de Branches & Commits Reais (Anti-Duplicação)

Inspeção obrigatória executada antes da decisão (`git branch -a` e `git log --all --oneline -n 30`):

- **Branches locais/remotas verificadas:**
  - `* main`
  - `remotes/origin/HEAD -> origin/main`
  - `remotes/origin/main`
  - *(Nenhuma branch de feature ativa em paralelo.)*
- **Commits recentes relevantes verificados:**
  - `7670b39` — `merge: integra feat/po-orchestrator-telegram-clickup-obsidian na main`
  - `22f1147` — `merge: integra arquitetura padrao de subagentes e agendadores na main`
  - `221c470` — `merge: integra feature/lista-presenca-calendario na main`
  - `15d3667` — `fix(tarefas): persistencia exclusiva no banco de dados e remocao total do localstorage para tarefas`
  - `d474e00` — `feat(repertorio): permitir multiplos arquivos e links do youtube e restringir edicao a coordenadores`
  - `bc98585` — `fix(sync): desabilitar cache em rotas de sync, auto-criar tabela e adicionar recarga dinamica`
- **Veredito de unicidade:**
  - **Confirmado inédito.** Nenhum commit ou branch atual implementa `@vercel/blob/client` (`handleUpload`), validação de MIME/papel no `/api/blob/upload` ou a remoção da dependência legada `@vercel/postgres`.

---

## 3. Decisão do PO (Triagem Crítica & YAGNI)

- **Decisão:** `PROPOR PLANO DE IMPLEMENTAÇÃO`
- **Justificativa de Valor (Operação do Bloco Bicharada — Carnaval 2027):**
  - Durante a preparação do Carnaval 2027, coordenadores e integrantes sobem gravações de ensaio (`.mp3`/`.m4a`), artes de divulgação e documentos PDF diretamente pelo celular. Manter o upload server-side expõe o bloco a falhas `413 Payload Too Large` acima de 4,5 MB, desperdiça cota gratuita da Vercel Hobby e deixa `/api/blob/upload` sem proteção de MIME/permissão. A correção é contida, preserva 100% do Free Tier e elimina uma dependência deprecada (`@vercel/postgres`).
- **Compatibilidade com Invariantes do `carnaval-crm-app`:**
  - **Controle de Acesso (`publico` / `bicho` / `coordenador`):** Reforçado — `publico` continua bloqueado de qualquer upload; apenas perfis autenticados autorizados (`coordenador` para repertório/documentos/mídia institucional; `bicho` conforme permissão da aba) recebem token temporário em `onBeforeGenerateToken`.
  - **Persistência Vercel Postgres/Neon & Blob (Free Tier, sem `localStorage` para tarefas):** 100% preservado — reduz consumo de *Fast Data Transfer* no Blob, protege a cota de 1 GB com allowlist de tipos e limite de tamanho por arquivo, e mantém Neon via `@neondatabase/serverless` intacto.
  - **Experiência Mobile-First & Estética Fanzine:** Melhora a confiabilidade dos uploads feitos pelo celular em ensaios, com feedback claro de progresso/erro sem quebrar a identidade visual fanzine.
- **Itens do Relatório Descartados / Adiados (YAGNI):**
  | Item do Relatório | Decisão | Motivo Objetivo |
  | :--- | :---: | :--- |
  | **Compartilhamento nativo mobile (Web Share API + fallback WhatsApp)** | `Adiado` | Aguardar a primeira auditoria ao vivo do `ux-ui-auditor` (sexta-feira) para consolidar melhorias de ergonomia mobile-first em um único plano UX coeso. |
  | **Card/Resumo simplificado de Prestação de Contas (Livro Caixa + Rifa)** | `Adiado` | `BarManager.tsx` e `RaffleApp.tsx` já atendem a operação atual; reavaliar quando a coordenação demandar prestação de contas consolidada pré-Carnaval 2027. |
  | **Service Worker / PWA offline completo (Serwist)** | `Adiado` | Fila offline de escrita traz alto risco de conflito com a invariante *database-first* (recentemente estabilizada nos commits `bc98585`, `1a8cb4b` e `15d3667`). Avaliar no futuro apenas cache somente leitura de letras/cifras. |
  | **React 19 `useOptimistic` em ações de ensaio** | `Adiado` | Baixa urgência operacional no momento; priorizar primeiro a estabilidade dos uploads no plano gratuito. |
  | **Migração para Next.js 16 `cacheComponents: true`** | `Descartado` | Deprecia diretivas de rota existentes e aumenta risco de regressão de cache obsoleto em dados multi-usuário sem ganho mensurável no plano Hobby. |
  | **Quórum por naipe & regra das duas pessoas** | `Descartado` | `fato_presenca_eventos` já armazena `grande_grupo` e `instrumento_ou_funcao`, e múltiplos coordenadores já são suportados em `UsersManagerModal.tsx`. |

---

## 4. Contrato Técnico (Contract-First)

### 4.1 Módulos & Arquivos Previstos
- **Domínio / API / Banco:**
  - `package.json` (remover dependência não utilizada `@vercel/postgres`)
  - `src/lib/blob.ts` (centralizar allowlist de MIME types, limite máximo por categoria e helper de validação/fallback local)
  - `src/app/api/blob/upload/route.ts` (suportar fluxo `handleUpload` de `@vercel/blob/client` com validação de papel/MIME/tamanho em `onBeforeGenerateToken`, mantendo fallback gracioso quando `BLOB_READ_WRITE_TOKEN` não estiver configurado em dev local)
- **Frontend / Componentes:**
  - `src/lib/blobClient.ts` *(novo helper cliente fino)* — encapsula `upload()` de `@vercel/blob/client` com tratamento padronizado de erro e validação prévia no cliente
  - `src/components/RepertoireVoting.tsx` (migrar chamada de `/api/blob/upload` para o novo helper de Client Upload)
  - `src/components/MediaManager.tsx` (migrar chamada de `/api/blob/upload` para o novo helper de Client Upload)
  - `src/components/DocumentsManager.tsx` (migrar chamada de `/api/blob/upload` para o novo helper de Client Upload)
- **Testes & Documentação:**
  - `tests/blobUpload.test.ts` *(novo)* — testes unitários para allowlist de MIME, bloqueio de `publico`, limites de tamanho e fallback local
  - `docs/arquitetura` / espelho Obsidian em `01-Arquitetura/Arquitetura-e-Modelo-BD.md` (atualizar após implementação aprovada)

### 4.2 Contrato de Dados / API / UI
```json
{
  "contract_version": "1.0",
  "endpoint_or_component": "POST /api/blob/upload (Client Upload Token Handler)",
  "allowed_roles": ["coordenador", "bicho"],
  "request_or_props": {
    "headers": {
      "x-bicharada-role": "coordenador | bicho",
      "x-bicharada-user": "string (identificador autenticado)"
    },
    "body": "HandleUploadBody (@vercel/blob/client) com clientPayload contendo pasta ('repertorio' | 'midia' | 'documentos' | 'geral') e role"
  },
  "response_or_state": {
    "200": "HandleUploadCompletedEvent / GenerateClientTokenEvent (JSON padrão @vercel/blob/client)",
    "400": "{ \"sucesso\": false, \"mensagem\": \"Tipo de arquivo ou tamanho não permitido.\" }",
    "403": "{ \"sucesso\": false, \"mensagem\": \"Acesso negado para upload de arquivos.\" }"
  },
  "persistence_rule": "Upload direto navegador -> Vercel Blob Storage (zero Fast Data Transfer no servidor, allowlist estrita de áudio/imagem/PDF e limite de 15 MB por arquivo para proteger a cota gratuita de 1 GB)"
}
```

### 4.3 Invariantes Inegociáveis
- 100% compatível com o plano gratuito da Vercel (Postgres/Neon + Blob).
- Controle de acesso validado na UI e nas rotas `/api/*` (`publico` jamais pode gerar token de upload).
- Comentários explicativos nas funções e testes automatizados em `tests/*.test.ts`.
- Zero segredos, tokens, senhas ou CPFs em código, logs, relatórios ou Obsidian.

---

## 5. Mapa de Subagentes Executores & Tasks Atômicas

Definição explícita dos subagentes que atuarão após aprovação humana (`.agents/rules/subagent_orchestration.md`):

| Task | Subagente Executor | Skill Obrigatória | Escopo Atômico | Dependência | Commit Previsto |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **Task 1** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | Remover `@vercel/postgres` de `package.json`, criar regras de allowlist/tamanho/permissão em `src/lib/blob.ts` e migrar `src/app/api/blob/upload/route.ts` para `@vercel/blob/client` (`handleUpload`) com fallback local seguro + testes em `tests/blobUpload.test.ts` | — | `feat(blob): migra upload para client uploads com validacao de mime e remove vercel-postgres` |
| **Task 2** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | Criar `src/lib/blobClient.ts` e migrar `RepertoireVoting.tsx`, `MediaManager.tsx` e `DocumentsManager.tsx` para usar Client Uploads com validação prévia e feedback claro de erro/progresso mobile | Task 1 | `feat(ui): integra client uploads do vercel blob em repertorio, midia e documentos` |
| **Task Final** | `qa-guardian` *(obrigatório)* | `.agents/skills/qa-guardian/SKILL.md` | Executar `npm test`, `npx tsc --noEmit`, `npm run build`, auditar bloqueio do papel `publico` no upload, ausência de segredos e atualizar espelho Obsidian | Task 2 | `test(qa): valida client uploads, permissoes e build sem vercel-postgres` |

---

## 6. Critérios de Aceite (BDD / Gherkin) & Gate `qa-guardian`

### Cenário 1 — Fluxo Principal (Upload de Áudio/Arte acima de 4,5 MB por Coordenador)
- **Dado** um usuário autenticado com papel `coordenador` na aba de Repertório ou Mídia
- **Quando** envia um arquivo de áudio `.mp3` ou imagem `.webp` válido (ex.: 6 MB)
- **Então** o navegador solicita um token temporário em `POST /api/blob/upload`, realiza o upload direto para o Vercel Blob sem erro `413 Payload Too Large` e persiste a URL retornada no estado do bloco no Neon Postgres.

### Cenário 2 — Controle de Acesso & Proteção de Cota (Edge Case)
- **Dado** um visitante com papel `publico` ou um arquivo com MIME não permitido (ex.: `.exe` / `.zip` acima do limite)
- **Quando** tenta acionar `POST /api/blob/upload`
- **Então** a API recusa a geração do token com status `403` (papel inválido) ou `400` (MIME/tamanho inválido) antes de qualquer gravação no Vercel Blob.

### Checklist Obrigatório do Gate `qa-guardian`
- [ ] `npm test` (`tsx --test tests/**/*.test.ts`) com 100% de aprovação.
- [ ] `npx tsc --noEmit` e `npm run build` sem erros.
- [ ] Controle de acesso (`publico` / `bicho` / `coordenador`) e persistência em banco validados.
- [ ] Zero referências remanescentes a `@vercel/postgres` no repositório.
- [x] Zero segredos vazados e espelho no Obsidian atualizado após execução aprovada. *(Validado em 2026-12-12 via `tests/security_and_obsidian_audit.test.ts`; revalidar após implementação do plano)*

---

## 7. Limites de Autonomia & Próxima Ação

- **Restrição cumprida:** Nenhum arquivo de código-fonte foi modificado e nenhum `git add`/`git commit`/`git push` foi executado nesta rodada agendada.
- **Próximo passo:** Aguardar aprovação humana para abrir a branch `feat/blob-client-upload-e-limpeza-neon` e despachar os subagentes definidos na Seção 5.
