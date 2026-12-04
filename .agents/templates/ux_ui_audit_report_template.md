# Auditoria de UX/UI ao Vivo — Bloco Bicharada — {{DATE}}

- **Subagente:** `ux-ui-auditor` *(Foco exclusivo: UX/UI — sem alterações de código)*
- **Ambiente Auditado:** {{TARGET_URL}}
- **Viewports Avaliados:** `390x844` (mobile-first — uso em ensaios/rua) e `1440x900` (desktop da coordenação)
- **Agendamento:** Toda sexta-feira às 13h00 (`0 13 * * 5` — Windows Task Scheduler + `agy.exe`)
- **Espelho Obsidian:** `C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada\03-Auditorias-UX-UI\{{DATE}}-ux-ui-audit.md`

---

## Camada 1 — Resumo Executivo de UX/UI (Usabilidade & Experiência dos Bichos)

{{EXECUTIVE_SUMMARY}}

### Top 3 Oportunidades de Experiência
{{TOP_3_OPPORTUNITIES}}

---

## Camada 2 — Auditoria Tela-a-Tela & Propostas UX/UI

### 1. Mapa de Fricções & Problemas de Usabilidade

| Tela / Aba | Severidade | Critério (Nielsen / WCAG AA / Mobile / Copy) | Evidência Observada (`390x844` / `1440x900`) |
| :--- | :---: | :--- | :--- |
{{FRICTIONS_TABLE}}

### 2. Identidade Visual Fanzine, Contraste WCAG AA & Tipografia

{{VISUAL_IDENTITY_AND_WCAG}}

### 3. Ergonomia Mobile-First, Navegação por Perfil (Público / Bicho / Coordenação) & Microcopy PT-BR

{{MOBILE_AND_FLOW_ERGONOMICS}}

### 4. Propostas UX/UI Priorizadas para Triagem do `po-orchestrator`

#### Quick Wins UX/UI (Alto Impacto / Baixo Esforço)
{{QUICK_WINS}}

#### Médio Prazo UX/UI (Alto Impacto / Esforço Moderado)
{{MEDIUM_TERM}}

#### Visão UX (Novas Interações para o Bloco)
{{UX_VISION}}

### 5. Encaminhamento Obrigatório ao `po-orchestrator`

- **Status do handoff:** {{HANDOFF_STATUS}}
- **Plano gerado / Justificativa PO:** {{PO_DECISION_LINK}}
