# Plano de Implementação PO — Melhorias UX/UI Mobile-First, Contraste WCAG AA e Acesso Público

- **Data:** `2026-12-11`
- **Status:** `AGUARDANDO APROVAÇÃO` *(Nenhum código-fonte alterado nem commit/push realizado)*
- **Autor:** `po-orchestrator` (Triagem Automática Pós-Relatório)
- **Origem:** `ux-ui-auditor`
- **Escopo Alvo:** `Frontend UX/UI` *(sem alterações de banco de dados ou API)*
- **Branch Sugerida (pós-aprovação):** `feat/ux-mobile-wcag-acesso-publico`
- **Espelho Obsidian:** `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\2026-12-11-plano-po-ux-mobile-wcag-e-acesso-publico.md` *(+ referência em `00-INDEX.md`)*

---

## 1. Origem do Relatório & Histórico Consultado

- **Relatório gatilho:** `docs/research/ux-ui-audit/2026-12-11-ux-ui-audit.md`
- **Relatórios anteriores consultados:**
  - `docs/research/carnaval-radar/INDEX.md` — `2026-12-11-carnaval-radar.md` (já triado em `docs/plans/2026-12-11-plano-po-blob-client-upload-e-limpeza-neon.md`, escopo backend/Blob/Neon — zero sobreposição com este plano UX/UI).
  - `docs/research/ux-ui-audit/INDEX.md` — Primeira rodada agendada executada em `2026-12-11`.
- **Síntese do achado priorizado:**
  - A auditoria ao vivo em `https://carnaval-crm-app.vercel.app` (`390x844` e `1440x900`) confirmou estabilidade funcional (`HTTP 200`, zero erros de console e zero overflow horizontal), mas identificou fricções objetivas de alto impacto no celular durante ensaios: botão `Entrar` mobile minúsculo (`59x21px`), inputs mobile com `12px`/`36px` (disparando auto-zoom no iOS Safari), barra inferior mobile desalinhada no perfil público (com botão `Grade` redundante e truncamento de rótulos), rodapé parcialmente encoberto pela barra fixa, contraste WCAG AA insuficiente em `.stamp-urgent` (`4,12:1`), classe `.stamp-gold` ausente no fluxo `?convite=bicho`, placeholder do `LoginModal` expondo dica de conta admin (`adminbixarada`) e cards mobile de `Repertório` com links YouTube `38x30px` sem `aria-label` + ponto `•` órfão.

---

## 2. Checagem de Branches & Commits Reais (Anti-Duplicação)

Inspeção obrigatória executada antes da decisão (`git branch -a` e `git log --all --oneline -n 30`):

- **Branches locais/remotas verificadas:**
  - `* main`
  - `remotes/origin/HEAD -> origin/main`
  - `remotes/origin/main` *(nenhuma branch paralela de UX/UI aberta)*
- **Commits recentes relevantes verificados:**
  - `7670b39` — `merge: integra feat/po-orchestrator-telegram-clickup-obsidian na main`
  - `22f1147` — `merge: integra arquitetura padrao de subagentes e agendadores na main`
  - `221c470` — `merge: integra feature/lista-presenca-calendario na main`
  - `8c20926` — `fix(acesso): repassa modoConvite e persistencia imediata de autocadastro no LoginModal`
  - `cefa415` — `feat(publico): limitar acesso a 3 abas apenas visualizacao e corrigir titulo para Bloco Bicharada`
- **Veredito de unicidade:**
  - **Confirmado inédito:** Nenhum commit ou branch ativa endereça ergonomia de toque `>= 44x44px`, prevenção de zoom iOS (`>= 16px`), correção WCAG AA em `.stamp-urgent`, definição de `.stamp-gold`, refino da barra inferior mobile para 3 abas públicas, higienização do placeholder do `LoginModal`, estado vazio estilizado em `Rifas` ou correção de acessibilidade/quebra nos cards mobile do `Repertório`. Também não há sobreposição com o plano pendente de `2026-12-11` (`blob-client-upload-e-limpeza-neon`).

---

## 3. Decisão do PO (Triagem Crítica & YAGNI)

- **Decisão:** `PROPOR PLANO DE IMPLEMENTAÇÃO`
- **Justificativa de Valor (Operação do Bloco Bicharada — Carnaval 2027):**
  - Todos os itens aprovados são **Quick Wins puramente de frontend/CSS**, de baixo risco e alto retorno imediato para foliões novos e integrantes acessando o app pelo celular durante os ensaios de rua em Florianópolis — melhorando acessibilidade real, eliminando o vazamento de dica de login administrativo no placeholder e garantindo leitura confortável sem zoom acidental no iOS.
- **Compatibilidade com Invariantes do `carnaval-crm-app`:**
  - **Controle de Acesso (`publico` / `bicho` / `coordenador`):** 100% preservado. As 3 abas públicas continuam idênticas (`inscricao`, `rifa`, `repertorio`), apenas com ergonomia e semântica aprimoradas; o selo de sincronização do banco fica restrito a usuários logados (`bicho`/`coordenador`).
  - **Persistência Vercel Postgres/Neon & Blob (Free Tier, sem `localStorage` para tarefas):** Impacto zero em banco, rotas `/api/*` ou consumo do Free Tier.
  - **Experiência Mobile-First & Estética Fanzine:** Fortalece diretamente a estética neo-brutalista fanzine (corrigindo `.stamp-gold` faltante e `.stamp-urgent` para WCAG AA usando o próprio token `--color-bicha-pink-dark: #C2006A`).
- **Itens do Relatório Descartados / Adiados (YAGNI):**

  | Item do Relatório | Decisão | Motivo Objetivo |
  | :--- | :---: | :--- |
  | Reestruturação de paleta/gradiente do `.carnival-banner` | `Descartado` | Identidade visual consolidada do bloco; basta adicionar fundo/sombra de contraste no texto do tema no header mobile. |
  | Modo Ensaio (teleprompter tela cheia / cache offline de áudio) | `Adiado` | Complexidade moderada/alta; aguardar fechamento do setlist oficial do Carnaval 2027. |
  | Busca rápida e filtro por ritmo no `Repertório` | `Adiado` | Com 20 faixas no setlist atual, os 4 filtros de status atendem; reavaliar se o repertório passar de 30 músicas. |
  | Sistema global de Toasts fanzine substituindo `alert()`/`confirm()` | `Adiado` | Melhoria válida de médio prazo, mas fora do escopo enxuto deste pacote Quick Wins. |
  | Chamada relâmpago por naipe / Cartão compartilhável da Rifa | `Adiado` | Dependem de auditoria visual autenticada e de haver uma rifa ativa em produção. |

---

## 4. Contrato Técnico (Contract-First)

### 4.1 Módulos & Arquivos Previstos
- **Domínio / API / Banco:** Nenhum arquivo alterado (escopo 100% UI/CSS/Acessibilidade).
- **Frontend / Componentes:**
  - `src/app/globals.css` — ajustar `.stamp-urgent` para `#C2006A` (`>= 5,4:1`) e adicionar `.stamp-gold` (carimbo dourado acessível `#854D0E` sobre `#FEF9C3`).
  - `src/app/page.tsx` — adicionar `pb-24 md:pb-6` no `<footer>` para evitar sobreposição pela barra inferior fixa no mobile.
  - `src/components/Header.tsx` — elevar botão mobile `Entrar` para `min-h-[44px] px-3 text-xs`, ocultar selo `Postgres`/`Vercel Postgres Conectado` quando `!usuarioLogado`, e proteger contraste do subtítulo do tema no mobile (`bg-[#1E1B2E]/70 px-1.5 py-0.5`).
  - `src/components/Navigation.tsx` — converter container da barra inferior mobile de `<div>` para `<nav aria-label="Navegação principal mobile">`; quando `tabs.length <= 4`, renderizar em `grid grid-cols-3 w-full` sem o botão `Grade` redundante e sem truncamento de rótulo.
  - `src/components/LoginModal.tsx` — substituir placeholder `"Ex: mariasilva ou adminbixarada"` por `"Ex: joana.surdo"`, adicionar `role="dialog"`, `aria-modal="true"`, fechamento por tecla `Escape`, `aria-label="Fechar"` com alvo `>= 44x44px`, alternador mostrar/ocultar senha, inputs `min-h-[44px] text-base md:text-xs`, e microcopy amigável explicando como pedir o link de primeiro acesso à coordenação.
  - `src/components/JoinForm.tsx` — elevar `<input>`, `<select>` e botão de envio para `min-h-[44px] text-base md:text-xs` no mobile (eliminando auto-zoom iOS).
  - `src/components/RaffleApp.tsx` — substituir texto solto do estado vazio (`!currentRifa`) por card fanzine estilizado (`.vintage-card`), ícone `Gift`, explicação clara e mensagem acolhedora.
  - `src/components/RepertoireVoting.tsx` — corrigir ponto separador `•` órfão no mobile (`hidden sm:inline`), adicionar `aria-label` descritivo nos links do YouTube e elevar alvos de toque dos links YouTube e botões de filtro para `min-h-[44px]`.
- **Testes & Documentação:**
  - `tests/ux-accessibility-contracts.test.ts` — testes unitários verificando invariantes de microcopy/acessibilidade (ausência de `adminbixarada` no `LoginModal`, presença de `.stamp-gold` e contraste `#C2006A` em `.stamp-urgent`, presença de `<nav>` na barra mobile e ocultação do botão `Grade` para 3 abas públicas).

### 4.2 Contrato de Dados / API / UI
```json
{
  "contract_version": "1.0",
  "endpoint_or_component": "Header | Navigation | LoginModal | JoinForm | RaffleApp | RepertoireVoting | globals.css",
  "allowed_roles": ["coordenador", "bicho", "publico"],
  "request_or_props": {
    "public_tabs_count": 3,
    "show_db_badge_for_public": false,
    "mobile_min_touch_target_px": 44,
    "mobile_min_input_font_px": 16
  },
  "response_or_state": {
    "stamp_urgent_fg": "#C2006A",
    "stamp_gold_defined": true,
    "login_modal_a11y": ["role=dialog", "aria-modal=true", "Escape-to-close", "password-visibility-toggle"],
    "mobile_bottom_nav_landmark": "<nav aria-label='Navegação principal mobile'>",
    "footer_mobile_clearance": "pb-24 md:pb-6"
  },
  "persistence_rule": "Sem alterações de persistência; Vercel Postgres/Neon inalterado e sem localStorage para tarefas"
}
```

### 4.3 Invariantes Inegociáveis
- 100% compatível com o plano gratuito da Vercel (Postgres/Neon + Blob).
- Controle de acesso (`publico` = 3 abas, `bicho` e `coordenador` = 11 abas) rigorosamente preservado na UI e nas rotas `/api/*`.
- Comentários explicativos nas funções criadas/alteradas e testes automatizados em `tests/*.test.ts`.
- Zero segredos, tokens, senhas ou CPFs em código, logs, relatórios ou Obsidian.

---

## 5. Mapa de Subagentes Executores & Tasks Atômicas

Definição explícita dos subagentes que atuarão após aprovação humana (`.agents/rules/subagent_orchestration.md`):

| Task | Subagente Executor | Skill Obrigatória | Escopo Atômico | Dependência | Commit Previsto |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **Task 1** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | Tokens WCAG AA em `globals.css` (`.stamp-urgent` `#C2006A`, `.stamp-gold`), `Header.tsx` (botão `Entrar` `>= 44px`, ocultar badge `Postgres` no modo público, contraste do tema mobile), `Navigation.tsx` (`<nav>` mobile + layout `grid-cols-3` sem `Grade` para `<= 4` abas) e `page.tsx` (`pb-24 md:pb-6` no footer) | — | `feat(ux): melhora ergonomia mobile, navegacao inferior e contraste wcag aa` |
| **Task 2** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | `LoginModal.tsx` (remover `adminbixarada`, adicionar toggle senha, `role="dialog"`, `Escape`, `aria-label`, inputs `16px`/`44px`, microcopy de convite) + `JoinForm.tsx` (inputs/selects/CTA `>= 44px` e `text-base md:text-xs`) | Task 1 | `feat(ux): acessibilidade e conforto mobile em LoginModal e JoinForm` |
| **Task 3** | `fullstack-nextjs-engineer` | `.agents/skills/fullstack-nextjs-engineer/SKILL.md` | `RaffleApp.tsx` (estado vazio fanzine acolhedor) + `RepertoireVoting.tsx` (corrigir `•` órfão mobile, `aria-label` e alvo `>= 44px` em YouTube/filtros) + testes em `tests/ux-accessibility-contracts.test.ts` | Task 2 | `feat(ux): polimento mobile de Rifas, Repertorio e testes de acessibilidade` |
| **Task Final** | `qa-guardian` *(obrigatório)* | `.agents/skills/qa-guardian/SKILL.md` | `npm test`, `npx tsc --noEmit`, `npm run build`, auditoria de permissões/segredos e espelho Obsidian | Task 3 | `test(qa): valida pacote ux mobile-first, wcag aa e acesso publico` |

---

## 6. Critérios de Aceite (BDD / Gherkin) & Gate `qa-guardian`

### Cenário 1 — Ergonomia Mobile-First & Acesso Público (`390x844`)
- **Dado** um visitante `publico` abrindo o app em um celular `390x844`
- **Quando** ele visualiza o cabeçalho, a barra inferior e o formulário da `Ficha de Inscrição`
- **Então** o botão `Entrar` e os campos de formulário possuem altura `>= 44px`, os inputs têm `font-size >= 16px` (sem zoom iOS), o selo técnico `Postgres` não aparece para visitantes públicos, a barra inferior `<nav>` distribui as 3 abas em largura total sem botão `Grade` redundante e o rodapé fica totalmente visível acima da barra fixa.

### Cenário 2 — Acessibilidade, Contraste WCAG AA & Higiene no Login/Convite
- **Dado** um integrante abrindo o modal `Entrar` ou o link `?convite=bicho`
- **Quando** ele inspeciona os carimbos, digita suas credenciais ou pressiona `Escape`
- **Então** `.stamp-urgent` atinge contraste `>= 4,5:1` (`#C2006A`), `.stamp-gold` renderiza estilizado no modo convite, o placeholder não menciona contas administrativas, o usuário pode alternar a visibilidade da senha e o modal possui `role="dialog"`, `aria-modal="true"` e fecha via `Escape`.

### Cenário 3 — Abas Públicas (`Rifas` Vazia e `Repertório` Mobile)
- **Dado** um visitante navegando em `Rifas 🎟️` (sem rifa ativa) e em `Repertório` no mobile `390x844`
- **Quando** as telas são renderizadas
- **Então** `Rifas` exibe um card fanzine acolhedor explicando o status, e os cards de `Repertório` exibem os metadados sem ponto `•` órfão, com links do YouTube possuindo `aria-label` descritivo e área clicável `>= 44px`.

### Checklist Obrigatório do Gate `qa-guardian`
- [ ] `npm test` (`tsx --test tests/**/*.test.ts`) com 100% de aprovação.
- [ ] `npx tsc --noEmit` e `npm run build` sem erros.
- [ ] Controle de acesso (`publico` / `bicho` / `coordenador`) e persistência em banco validados sem regressões.
- [x] Zero segredos vazados e espelho no Obsidian atualizado após execução aprovada. *(Validado em 2026-12-12 via `tests/security_and_obsidian_audit.test.ts`; revalidar após implementação do plano)*

---

## 7. Limites de Autonomia & Próxima Ação

- **Restrição cumprida:** Nenhum arquivo de código-fonte (`src/`, `tests/`, `public/`) foi modificado e nenhum `git add`/`git commit`/`git push` foi executado nesta rodada agendada.
- **Próximo passo:** Aguardar aprovação humana para abrir a branch `feat/ux-mobile-wcag-acesso-publico` e despachar os subagentes definidos na Seção 5 (`fullstack-nextjs-engineer` + `qa-guardian`).
