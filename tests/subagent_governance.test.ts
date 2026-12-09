import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Resolve um caminho relativo à raiz do repositório carnaval-crm-app.
 */
function resolveRepoPath(...segments: string[]): string {
  return path.join(process.cwd(), ...segments);
}

/**
 * Lê um arquivo UTF-8 do repositório e garante que ele existe antes da leitura.
 */
function readRepoFile(...segments: string[]): string {
  const fullPath = resolveRepoPath(...segments);
  assert.ok(fs.existsSync(fullPath), `Arquivo obrigatório não encontrado: ${fullPath}`);
  return fs.readFileSync(fullPath, 'utf-8');
}

describe('Governança da Arquitetura Padrão de Subagentes (Bloco Bicharada)', () => {
  it('deve possuir a regra de orquestração e todos os subagentes obrigatórios configurados', () => {
    const requiredFiles = [
      ['.agents', 'rules', 'subagent_orchestration.md'],
      ['.agents', 'skills', 'po-orchestrator', 'SKILL.md'],
      ['.agents', 'skills', 'fullstack-nextjs-engineer', 'SKILL.md'],
      ['.agents', 'skills', 'carnaval-research-radar', 'SKILL.md'],
      ['.agents', 'skills', 'carnaval-research-radar', 'weekly_prompt.md'],
      ['.agents', 'skills', 'ux-ui-auditor', 'SKILL.md'],
      ['.agents', 'skills', 'ux-ui-auditor', 'weekly_prompt.md'],
      ['.agents', 'skills', 'qa-guardian', 'SKILL.md'],
      ['.agents', 'templates', 'po_implementation_plan_template.md'],
      ['.agents', 'templates', 'carnaval_research_report_template.md'],
      ['.agents', 'templates', 'ux_ui_audit_report_template.md'],
      ['docs', 'research', 'carnaval-radar', 'INDEX.md'],
      ['docs', 'research', 'ux-ui-audit', 'INDEX.md'],
    ];

    for (const segments of requiredFiles) {
      const content = readRepoFile(...segments);
      assert.ok(content.trim().length > 0, `Arquivo não pode estar vazio: ${segments.join('/')}`);
    }
  });

  it('deve garantir o handoff obrigatório pós-pesquisa e pós-auditoria UX/UI para o po-orchestrator sem alterar código ou Git', () => {
    const rule = readRepoFile('.agents', 'rules', 'subagent_orchestration.md');
    const poSkill = readRepoFile('.agents', 'skills', 'po-orchestrator', 'SKILL.md');
    const radarSkill = readRepoFile('.agents', 'skills', 'carnaval-research-radar', 'SKILL.md');
    const uxSkill = readRepoFile('.agents', 'skills', 'ux-ui-auditor', 'SKILL.md');

    assert.match(rule, /AGUARDANDO APROVAÇÃO/);
    assert.match(rule, /git branch -a/);
    assert.match(poSkill, /Never modify application source code/);
    assert.match(radarSkill, /po-orchestrator/);
    assert.match(uxSkill, /po-orchestrator/);
    assert.match(uxSkill, /UX\/UI exclusively/);
  });

  it('deve possuir os templates com estrutura híbrida em 2 camadas e espelho Obsidian Bicharada', () => {
    const radarTemplate = readRepoFile('.agents', 'templates', 'carnaval_research_report_template.md');
    const uxTemplate = readRepoFile('.agents', 'templates', 'ux_ui_audit_report_template.md');
    const poTemplate = readRepoFile('.agents', 'templates', 'po_implementation_plan_template.md');

    assert.match(radarTemplate, /## Camada 1/);
    assert.match(radarTemplate, /## Camada 2/);
    assert.match(radarTemplate, /obsidian\\Bicharada\\02-Pesquisas/);

    assert.match(uxTemplate, /## Camada 1/);
    assert.match(uxTemplate, /## Camada 2/);
    assert.match(uxTemplate, /obsidian\\Bicharada\\03-Auditorias-UX-UI/);

    assert.match(poTemplate, /AGUARDANDO APROVAÇÃO/);
    assert.match(poTemplate, /obsidian\\Bicharada\\04-Planos-PO/);
  });

  it('deve possuir os scripts PowerShell de execução e agendamento semanal apontando para agy.exe e URL de produção', () => {
    const radarRunner = readRepoFile('scripts', 'run_carnaval_research_agent.ps1');
    const radarInstaller = readRepoFile('scripts', 'install_carnaval_research_schedule.ps1');
    const uxRunner = readRepoFile('scripts', 'run_ux_ui_auditor.ps1');
    const uxInstaller = readRepoFile('scripts', 'install_ux_ui_auditor_schedule.ps1');

    assert.match(radarRunner, /agy\.exe/);
    assert.match(radarRunner, /--print/);
    assert.match(radarInstaller, /Bicharada-Carnaval-Research-Radar/);

    assert.match(uxRunner, /https:\/\/carnaval-crm-app\.vercel\.app/);
    assert.match(uxRunner, /--print/);
    assert.match(uxInstaller, /Bicharada-UX-UI-Auditor/);
  });

  it('deve conectar o po-orchestrator ao Obsidian (Read & Write), lista ClickUp da Bicharada e Telegram Dual Mode', () => {
    const poSkill = readRepoFile('.agents', 'skills', 'po-orchestrator', 'SKILL.md');

    assert.match(poSkill, /Obsidian mirror \(Read & Write\)/);
    assert.match(poSkill, /obsidian\\Bicharada\\00-INDEX\.md/);
    assert.match(poSkill, /obsidian\\Bicharada\\04-Planos-PO\\/);
    assert.match(poSkill, /ClickUp Connected List/);
    assert.match(poSkill, /1700900000000536/);
    assert.match(poSkill, /Telegram Dual Mode/);
  });
});
