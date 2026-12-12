# Auditoria de UX/UI ao Vivo — Bloco Bicharada — 2026-12-11

- **Subagente:** `ux-ui-auditor` *(Foco exclusivo: UX/UI — sem alterações de código)*
- **Ambiente Auditado:** `https://carnaval-crm-app.vercel.app` (e fluxo de convite `https://carnaval-crm-app.vercel.app/?convite=bicho`)
- **Viewports Avaliados:** `390x844` (mobile-first — uso em ensaios/rua) e `1440x900` (desktop da coordenação)
- **Agendamento:** Toda sexta-feira às 13h00 (`0 13 * * 5` — Windows Task Scheduler + `agy.exe`)
- **Espelho Obsidian:** `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\03-Auditorias-UX-UI\2026-12-11-ux-ui-audit.md`

---

## Camada 1 — Resumo Executivo de UX/UI (Usabilidade & Experiência dos Bichos)

A primeira auditoria semanal ao vivo em `https://carnaval-crm-app.vercel.app` confirmou que a aplicação está **100% no ar (`HTTP 200 OK`, 0 erros de console, 0 erros de página e 0 falhas de rede)** e **sem overflow horizontal** em todas as telas públicas avaliadas (`scrollWidth === innerWidth` tanto em `390x844` quanto em `1440x900`). A identidade neo-brutalista vintage fanzine/lambe-lambe é marcante, coerente e diferenciada, e a separação de acesso público em exatamente **3 abas** (`1. Ficha de Inscrição`, `2. Rifas 🎟️`, `3. Repertório`) está funcionando corretamente em produção.

Entretanto, a inspeção tela a tela no viewport principal de ensaio (`390x844`) revelou **fricções concretas de ergonomia mobile, acessibilidade WCAG AA e microcopy** que afetam diretamente foliões novos e integrantes não técnicos:

- **Ergonomia de toque comprometida no mobile:** o botão `ENTRAR` no cabeçalho mobile mede apenas **`59x21px`** (`font-size: 10px`), menos da metade do mínimo recomendado (`44x44px`). Todos os campos de formulário (`JoinForm` e `LoginModal`) têm **`36px` de altura e `font-size: 12px`**, o que dispara **zoom automático indesejado no iOS Safari** durante o preenchimento na rua.
- **Navegação inferior mobile desalinhada e sobrepondo o rodapé:** no modo público (3 abas), a barra fixa inferior alinha os 4 botões à esquerda (`272px` de largura em `390px`), deixando `118px` de espaço vazio à direita, truncando `FICHA DE INS...` e exibindo um botão redundante `GRADE (3 abas)`. Além disso, o `<footer>` não possui espaçamento inferior compensatório, sendo parcialmente encoberto pela barra fixa no mobile.
- **Contraste WCAG AA, carimbo sem estilo e higiene de microcopy:** a classe `.stamp-urgent` (`#E6007E` sobre `#FDF2F8`) atinge **4,12:1** (abaixo do mínimo AA de `4,5:1` para texto normal de `10px–12px`). No fluxo `?convite=bicho`, o carimbo `CONVITE EXCLUSIVO` usa `.stamp-gold`, classe inexistente no CSS, renderizando sem cor/estilo. O `LoginModal` expõe uma dica de conta administrativa no placeholder (`"Ex: mariasilva ou adminbixarada"` — com grafia antiga `bixarada`), e a aba **Rifas** vazia apresenta apenas texto solto sem card nem orientação.

> **Nota de transparência de escopo:** Esta auditoria percorreu ao vivo todas as rotas públicas (`Ficha de Inscrição`, `Rifas 🎟️`, `Repertório`, modal `Entrar` e fluxo `?convite=bicho`) sem submeter dados de teste ao banco de produção. As abas restritas autenticadas (`Mural de Tarefas`, `Calendário/Presença`, `Tarefas em Andamento`, `Elenco & Naipes`, `Bar`, `Enquetes`, `Mídia` e `Documentos`) não foram logadas com credenciais nesta rodada; oportunidades futuras de interação para essas telas estão sinalizadas explicitamente como **Visão UX**.

### Top 3 Oportunidades de Experiência
1. **Conforto Mobile-First nos Ensaios (`390x844`):** elevar o botão `Entrar` e campos/botões críticos para alvos `>= 44x44px` com `font-size: 16px` no mobile (eliminando zoom automático no iOS), distribuir as 3 abas públicas em largura total (`grid-cols-3`) ocultando o botão redundante `Grade`, e adicionar `padding-bottom` no `<footer>`.
2. **Contraste WCAG AA & Higiene do Acesso/Convite:** ajustar `.stamp-urgent` para `#C2006A` (`>= 5,4:1`), estilizar `.stamp-gold` no fluxo `?convite=bicho`, remover o placeholder com dica de conta admin no `LoginModal`, incluir alternador "mostrar/ocultar senha" e semântica acessível (`role="dialog"`, `aria-label`, tecla `Escape`).
3. **Resgate de Estados Vazios e Leitura do Repertório no Mobile:** transformar o estado vazio de **Rifas** em um card fanzine acolhedor com CTA contextual e corrigir os cards mobile de **Repertório** (quebra de linha com ponto órfão `•`, links do YouTube `38x30px` sem `aria-label` e remoção do jargão técnico `Postgres` para visitantes públicos).

---

## Camada 2 — Auditoria Tela-a-Tela & Propostas UX/UI

### 1. Mapa de Fricções & Problemas de Usabilidade

| Tela / Aba | Severidade | Critério (Nielsen / WCAG AA / Mobile / Copy) | Evidência Observada (`390x844` / `1440x900`) |
| :--- | :---: | :--- | :--- |
| **Header Mobile** | **Alta** | Mobile (Alvo de toque `< 44px`) | Em `390x844`, o botão `ENTRAR` mede **`59x21px`** (`font-size: 10px`, `y: 17px`), difícil de acertar com uma mão durante ensaios. |
| **Header Público (Mobile & Desktop)** | **Média** | Nielsen #2 (Correspondência com o mundo real) / Copy | Visitantes públicos veem o selo técnico `Postgres` (`390x844`) / `Vercel Postgres Conectado` (`1440x900`), jargão de infraestrutura irrelevante para foliões. |
| **Header & Footer (Tema)** | **Baixa** | Nielsen #1 (Visibilidade de status) / Copy / Contraste | Em produção, o tema atual exibe `"Sem tema"` (`#FBBF24` sobre `#E6007E` no mobile, contraste estimado ~2,76:1) e `"SEM TEMA 2027"` no rodapé. |
| **Bottom Navigation Mobile (`publico`)** | **Alta** | Mobile / Nielsen #8 (Estética e design minimalista) / A11y | Em `390x844`, os 4 botões (`76px + 62px + 62px + 56px`) ocupam `272px` alinhados à esquerda, deixando `118px` vazios à direita; `FICHA DE INS...` trunca; botão `GRADE (3 abas)` é redundante quando já cabem todas as 3 abas; container é `<div>` em vez de `<nav>`. |
| **Footer Mobile (`390x844`)** | **Média** | Mobile (Sobreposição de layout) | A barra inferior fixa (`fixed bottom-0`, ~`60px`) sobrepõe a base do `<footer>` em `Ficha de Inscrição` e `Rifas` por ausência de `pb-24 md:pb-6`. |
| **Ficha de Inscrição (`JoinForm`)** | **Alta** | Mobile (Zoom iOS + Alvo `< 44px`) | Todos os `<input>` e `<select>` medem `314x36px` com `font-size: 12px` em `390x844` (dispara auto-zoom no iOS Safari). O botão `ENVIAR MINHA FICHA!` mede `314x40px`. |
| **Rifas 🎟️ (`RaffleApp`)** | **Média** | Nielsen #1 & #8 (Estado vazio sem orientação) | Sem rifa ativa em produção, exibe apenas texto solto `"Nenhuma rifa disponível no momento."` sobre fundo creme, sem card fanzine, ícone ou próximo passo. |
| **Repertório (`RepertoireVoting`)** | **Alta** | Mobile / A11y / Visual | Em `390x844`, os 20 links do YouTube medem **`38x30px`** e não possuem texto nem `aria-label` (`text: ""`, `ariaLabel: ""`). Filtros (`TODAS`, `CONFIRMADA`, `EM VOTAÇÃO`, `ARQUIVADAS`) medem `32px` de altura. Em todos os 20 cards mobile, há um ponto separador `•` órfão em linha própria entre `"Original: Compositor a confirmar"` e `"Marchinha Tradicional"`. |
| **Repertório (`RepertoireVoting`)** | **Média** | WCAG AA (Contraste `< 4,5:1`) | Selo `.stamp-urgent` (`SETLIST DO DESFILE`) usa `#E6007E` sobre `#FDF2F8`, medindo **4,12:1** (`< 4,5:1`) em `12px`. O mesmo ocorre em `NAVEGAÇÃO OFICIAL` (`10px`) e `ACESSO AO SISTEMA` (`12px`). |
| **Modal Login (`LoginModal`)** | **Alta** | Copy / Segurança UX / A11y / Mobile | Placeholder de usuário exibe `"Ex: mariasilva ou adminbixarada"` (dica de conta admin + grafia antiga `bixarada`). Sem botão mostrar/ocultar senha, sem `role="dialog"`/`aria-modal="true"`, sem fechamento por `Escape`, botão `X` mede `32x32px` sem `aria-label`, e inputs `36px` / `12px`. |
| **Modal Convite (`?convite=bicho`)** | **Média** | Design System / A11y / Mobile | Carimbo `CONVITE EXCLUSIVO` referencia `.stamp-gold`, ausente em `globals.css` (renderiza sem cor). Inputs de usuário/senha medem `310x36px` (`12px`) sem alternador de visibilidade de senha. |

### 2. Identidade Visual Fanzine, Contraste WCAG AA & Tipografia

- **Pontos Fortes Preservados:**
  - A estética **neo-brutalista fanzine** (bordas sólidas `#1E1B2E`, sombras deslocadas `box-shadow: 4px 4px 0px #1E1B2E`, papel creme `#FFFDF9` / `#FAF6EC`, carimbos inclinados e paleta rosa/verde/roxo/amarelo) gera identidade imediata e excelente contraste na maioria dos textos principais (`#1E1B2E` sobre `#FFFFFF` = **16,78:1**; `#1E1B2E` sobre `#00D287` = **8,45:1**; `#FBBF24` sobre `#581C87` = **6,51:1**).
  - Nenhum erro de carregamento de fontes ou imagens quebradas em ambos os viewports.
- **Desvios WCAG AA & Design System Medidos:**
  1. **`.stamp-urgent` (`#E6007E` em `#FDF2F8`):** contraste real de **4,12:1** em texto `10px–12px` (reprova WCAG AA `4,5:1`). Trocar o texto/borda para `--color-bicha-pink-dark` (`#C2006A`, já declarado no `@theme` de `globals.css`) eleva o contraste para **~5,4:1** mantendo a estética fanzine idêntica.
  2. **Botões rosa com texto branco (`#FFFFFF` em `#E6007E`):** contraste exatamente **4,50:1** (no limite exato do AA). Para `12px` uppercase, usar `#C2006A` no hover/ativo ou `13px–14px` melhora a legibilidade sob sol forte em ensaios de rua.
  3. **Subtítulo do tema no Header Mobile (`#FBBF24` sobre o lado `#E6007E` do gradiente):** contraste aproximado de **~2,76:1** em `11px` (no desktop, fica centralizado sobre o roxo `#581C87` com `6,51:1`, mas no mobile fica alinhado à esquerda sobre o rosa). Um fundo sutil `bg-[#1E1B2E]/65 px-1.5 py-0.5 rounded-xs` ou sombreamento sólido resolve sem alterar o gradiente oficial.
  4. **`.stamp-gold` indefinida:** usada em `LoginModal.tsx` (`?convite=bicho`), não existe em `globals.css`, quebrando a consistência dos carimbos.
  5. **Hierarquia tipográfica:** em `Ficha de Inscrição` mobile, o `<h1>` (`BICHARADA`, `20px`) é menor que o `<h2>` (`QUERO SAIR NA BICHARADA!`, `24px`) — aceitável no header compacto, mas a falta de `font-size >= 16px` nos inputs degrada a leitura no celular.

### 3. Ergonomia Mobile-First, Navegação por Perfil (Público / Bicho / Coordenação) & Microcopy PT-BR

- **Responsividade (`390x844` vs `1440x900`):**
  - **Zero overflow horizontal** em todas as telas testadas (`390/390` e `1440/1440`).
  - **Alvos de toque (`>= 44x44px`):** em `Ficha de Inscrição` (`390x844`), **8 de 13** controles ficam abaixo de `44px` de altura; em `Repertório` (`390x844`), **27 de 31** controles ficam abaixo de `44px` (principalmente links do YouTube `38x30px` e botões de filtro `32px`).
- **Navegação por Perfil:**
  - O isolamento do perfil `publico` para exatamente **3 abas** (`Ficha de Inscrição`, `Rifas 🎟️`, `Repertório`) está íntegro e consistente entre desktop e mobile.
  - O fluxo `?convite=bicho` abre corretamente o modal de **Primeiro Acesso** diretamente na tela de cadastro de Bicho, com opção de alternar para Login caso já possua conta.
  - Na barra inferior mobile, o botão `GRADE (3 abas)` faz sentido para `bicho`/`coordenador` (11 abas), mas para `publico` (3 abas) cria fricção e desperdício visual — inclusive dentro da própria gaveta `Grade` em `390x844`, os rótulos `FICHA DE ...` e `REPERTÓ...` ainda sofrem truncamento.
- **Microcopy PT-BR para integrantes não técnicos:**
  - `Vercel Postgres Conectado` / `Postgres` no cabeçalho público soa técnico; melhor ocultar para visitantes públicos e exibir um selo mais humano para integrantes logados (ex.: `Sincronizado` / `Modo Offline`).
  - Placeholder `"Ex: mariasilva ou adminbixarada"` deve ser substituído por exemplo neutro sem referência à conta administrativa e com a grafia oficial **Bicharada** (ex.: `"Ex: joana.surdo"`).
  - No modal de Login normal, falta uma linha de orientação amigável para quem ainda não tem acesso (ex.: *"Ainda não tem login? Peça o link de primeiro acesso à coordenação no grupo do WhatsApp."*).

### 4. Propostas UX/UI Priorizadas para Triagem do `po-orchestrator`

#### Quick Wins UX/UI (Alto Impacto / Baixo Esforço)
1. **Conforto Mobile-First (`>= 44px` & Anti-Zoom iOS) + Footer Livre:**
   - Elevar botão `Entrar` mobile (`min-h-[44px] px-3 text-xs`), inputs/selects de `JoinForm` e `LoginModal` (`min-h-[44px] text-base md:text-xs`), e adicionar `pb-24 md:pb-6` no `<footer>` em `src/app/page.tsx`.
2. **Barra Inferior Mobile Inteligente & Semântica `<nav>`:**
   - Converter a barra inferior mobile de `<div>` para `<nav aria-label="Navegação principal mobile">`.
   - Quando `tabs.length <= 4` (perfil `publico`), distribuir em `grid-cols-3 w-full` com rótulos curtos sem truncamento (`Inscrição`, `Rifas 🎟️`, `Repertório`) e ocultar o botão redundante `Grade`.
3. **Contraste WCAG AA & Consistência dos Carimbos Fanzine:**
   - Atualizar `.stamp-urgent` para `#C2006A` (`>= 5,4:1`), criar `.stamp-gold` em `globals.css` (`#854D0E` sobre `#FEF9C3`, contraste `> 6:1`), e proteger a legibilidade do subtítulo do tema no header mobile.
4. **Higiene & Acessibilidade do `LoginModal` + Ocultar Jargão `Postgres` para Público:**
   - Remover `"adminbixarada"` do placeholder, adicionar toggle mostrar/ocultar senha, `role="dialog"`, `aria-modal="true"`, `aria-label="Fechar"` nos botões `X`, fechamento com `Escape` e microcopy de apoio para primeiro acesso. Ocultar badge `Postgres` quando `!usuarioLogado`.
5. **Polimento das Abas Públicas (`Rifas` e `Repertório`):**
   - Criar estado vazio fanzine em `RaffleApp.tsx` (card ilustrado + explicação + atalho visual).
   - Em `RepertoireVoting.tsx`, remover o ponto `•` órfão no mobile (`hidden sm:inline`), adicionar `aria-label={`Ouvir ${musica.titulo} no YouTube`}` e aumentar os alvos de toque dos botões YouTube e filtros para `min-h-[44px]`.

#### Médio Prazo UX/UI (Alto Impacto / Esforço Moderado)
1. **Auditoria Visual Autenticada (Staging/Local com perfis `bicho` e `coordenador`):** estender a coleta de evidências visuais para as 8 abas internas (`Calendário + Lista de Presença`, `Mural de Tarefas`, `Tarefas em Andamento`, `Elenco & Naipes`, `Bar`, `Enquetes`, `Mídia` e `Documentos`).
2. **Busca Rápida e Filtro por Ritmo no Repertório:** campo de busca instantânea por nome da música/ritmo no topo do `Repertório` para facilitar encontrar uma faixa durante o ensaio de rua.
3. **Feedback de Sincronização Não-Intrusivo (Toast Fanzine):** substituir `alert()` / `confirm()` nativos (ex.: cópia do link de convite no `Header.tsx`) por toasts acessíveis (`aria-live="polite"`) no estilo fanzine.

#### Visão UX (Novas Interações para o Bloco)
1. **Modo Ensaio (Repertório & Letras):** tela de alto contraste com fonte ampliada e botão rápido para ouvir a referência e alternar convenções/letras com uma mão.
2. **Chamada Relâmpago por Naipe no Calendário (Coordenação):** filtros rápidos por naipe + marcação em lote com feedback tátil para acelerar a lista de presença na concentração do ensaio.
3. **Cartão Compartilhável da Rifa para WhatsApp:** quando houver rifa ativa, botão "Compartilhar números disponíveis" gerando resumo pronto para grupos de WhatsApp.

### 5. Encaminhamento Obrigatório ao `po-orchestrator`

- **Status do handoff:** Concluído (`po-orchestrator` — Branch B — Post-Report Triage executado imediatamente após a auditoria, com inspeção de `git branch -a`, `git log --all --oneline -n 30` e filtro YAGNI).
- **Plano gerado / Justificativa PO:** **PROPOR** — [2026-12-11-plano-po-ux-mobile-wcag-e-acesso-publico.md](../../plans/2026-12-11-plano-po-ux-mobile-wcag-e-acesso-publico.md) (`AGUARDANDO APROVAÇÃO`) | Espelho Obsidian: `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\04-Planos-PO\2026-12-11-plano-po-ux-mobile-wcag-e-acesso-publico.md`.
