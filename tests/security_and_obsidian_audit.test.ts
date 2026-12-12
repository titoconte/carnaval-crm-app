import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  escanearConteudoPorSegredos,
  mascararTrechoSensivel,
  verificarEspelhoObsidian,
} from '../src/lib/securityAudit';

const EXTENSOES_TEXTO_AUDITADAS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.py',
  '.ps1',
  '.md',
  '.json',
  '.css',
]);

const DIRETORIOS_IGNORADOS = new Set([
  'node_modules',
  '.next',
  '.git',
  '__pycache__',
  '.pytest_cache',
  'logs',
  'whatsapp_session',
]);

const OBSIDIAN_BICHARADA_DIR = 'C:\\Users\\titoc\\OneDrive\\Documentos\\obsidian\\Bicharada';

/**
 * Percorre recursivamente um diretório coletando arquivos de texto elegíveis
 * para a auditoria de segredos e espelhamento.
 *
 * @param dirAtual - Diretório raiz ou subdiretório em varredura
 * @param extensoesPermitidas - Conjunto de extensões aceitas
 * @returns Lista de caminhos absolutos encontrados
 */
function coletarArquivosRecursivo(
  dirAtual: string,
  extensoesPermitidas: Set<string> = EXTENSOES_TEXTO_AUDITADAS
): string[] {
  if (!fs.existsSync(dirAtual)) return [];
  const resultados: string[] = [];

  for (const entrada of fs.readdirSync(dirAtual, { withFileTypes: true })) {
    if (DIRETORIOS_IGNORADOS.has(entrada.name)) continue;
    const caminhoCompleto = path.join(dirAtual, entrada.name);

    if (entrada.isDirectory()) {
      resultados.push(...coletarArquivosRecursivo(caminhoCompleto, extensoesPermitidas));
    } else if (entrada.isFile()) {
      const ext = path.extname(entrada.name).toLowerCase();
      if (extensoesPermitidas.has(ext) && entrada.name !== 'package-lock.json') {
        resultados.push(caminhoCompleto);
      }
    }
  }

  return resultados;
}

describe('Auditoria de Segredos Vazados e Integridade do Espelho Obsidian', () => {
  it('deve mascarar trechos sensíveis sem expor o valor original', () => {
    assert.strictEqual(mascararTrechoSensivel('abc'), '***');
    const mascarado = mascararTrechoSensivel('valor_secreto_123456');
    assert.ok(mascarado.startsWith('valo***'));
    assert.ok(!mascarado.includes('123456'));
  });

  it('deve detectar URLs Postgres, tokens de API, chaves privadas, authz_token e CPFs mascarando o achado', () => {
    const postgresFicticio = ['postgres://', 'usuario:senha@db.exemplo.local:5432/bicharada'].join('');
    const blobTokenFicticio = ['vercel_blob_rw_', 'exemploTokenFicticio12345'].join('');
    const googleKeyFicticia = ['AIza', 'SyExemploChaveFicticia000000000000000'].join('');
    const chavePrivadaFicticia = ['-----BEGIN ', 'PRIVATE KEY-----'].join('');
    const cpfFicticio = ['123', '456', '789'].join('.') + '-01';
    const authzFicticio = ['authz_token', '=', 'tok_exemplo_999999'].join('');

    const conteudoSimulado = [
      `DB=${postgresFicticio}`,
      `BLOB=${blobTokenFicticio}`,
      `GOOGLE=${googleKeyFicticia}`,
      chavePrivadaFicticia,
      `CPF=${cpfFicticio}`,
      authzFicticio,
    ].join('\n');

    const achados = escanearConteudoPorSegredos(conteudoSimulado, 'arquivo-simulado.md');
    const regrasEncontradas = new Set(achados.map((a) => a.regra));

    assert.ok(regrasEncontradas.has('postgres_uri'));
    assert.ok(regrasEncontradas.has('vercel_blob_token'));
    assert.ok(regrasEncontradas.has('google_api_key'));
    assert.ok(regrasEncontradas.has('private_key_block'));
    assert.ok(regrasEncontradas.has('cpf_formatado'));
    assert.ok(regrasEncontradas.has('authz_token'));

    for (const achado of achados) {
      assert.ok(!achado.trechoMascarado.includes('senha@db.exemplo.local'));
      assert.ok(!achado.trechoMascarado.includes('exemploTokenFicticio12345'));
      assert.ok(!achado.trechoMascarado.includes(cpfFicticio));
    }
  });

  it('deve retornar lista vazia para conteúdo limpo sem credenciais ou PII', () => {
    const textoLimpo = [
      '# Bloco Bicharada — Carnaval 2027',
      'Variáveis configuradas apenas via process.env.POSTGRES_URL e process.env.BLOB_READ_WRITE_TOKEN.',
      'Nenhum dado pessoal ou token literal armazenado.',
    ].join('\n');

    const achados = escanearConteudoPorSegredos(textoLimpo, 'docs/limpo.md');
    assert.deepStrictEqual(achados, []);
  });

  it('deve validar corretamente a paridade entre documentos do repositório e o espelho Obsidian', () => {
    const docsRepo = [
      'docs/plans/2026-12-11-plano-po-blob-client-upload-e-limpeza-neon.md',
      'docs/research/carnaval-radar/2026-12-11-carnaval-radar.md',
    ];
    const arquivosObsidian = [
      '04-Planos-PO/2026-12-11-plano-po-blob-client-upload-e-limpeza-neon.md',
      '02-Pesquisas/2026-12-11-carnaval-radar.md',
    ];
    const indiceOk = [
      '- [[04-Planos-PO/2026-12-11-plano-po-blob-client-upload-e-limpeza-neon|Plano Blob]]',
      '- [[02-Pesquisas/2026-12-11-carnaval-radar|Radar]]',
    ].join('\n');

    const ok = verificarEspelhoObsidian(docsRepo, arquivosObsidian, indiceOk);
    assert.strictEqual(ok.sincronizado, true);
    assert.deepStrictEqual(ok.arquivosFaltandoNoEspelho, []);
    assert.deepStrictEqual(ok.arquivosForaDoIndice, []);

    const desincronizado = verificarEspelhoObsidian(
      [...docsRepo, 'docs/research/ux-ui-audit/2026-12-11-ux-ui-audit.md'],
      arquivosObsidian,
      indiceOk
    );
    assert.strictEqual(desincronizado.sincronizado, false);
    assert.deepStrictEqual(desincronizado.arquivosFaltandoNoEspelho, ['2026-12-11-ux-ui-audit.md']);
    assert.deepStrictEqual(desincronizado.arquivosForaDoIndice, ['2026-12-11-ux-ui-audit.md']);
  });

  it('deve garantir zero segredos ou CPFs vazados nos diretórios auditados do repositório', () => {
    const raiz = process.cwd();
    const diretoriosAlvo = ['src', 'docs', '.agents', 'scripts', 'collector', 'server'];
    const arquivos = diretoriosAlvo.flatMap((dir) => coletarArquivosRecursivo(path.join(raiz, dir)));

    const todosAchados = arquivos.flatMap((arquivo) => {
      const conteudo = fs.readFileSync(arquivo, 'utf-8');
      const relativo = path.relative(raiz, arquivo);
      return escanearConteudoPorSegredos(conteudo, relativo);
    });

    assert.deepStrictEqual(
      todosAchados,
      [],
      `Segredos/PII encontrados no repositório: ${JSON.stringify(todosAchados)}`
    );
  });

  it('deve garantir zero segredos no vault Obsidian Bicharada e espelhamento atualizado dos planos e relatórios', () => {
    if (!fs.existsSync(OBSIDIAN_BICHARADA_DIR)) {
      // Ambiente de CI/Vercel sem acesso ao OneDrive local — validação local concluída fora do CI.
      return;
    }

    const arquivosObsidian = coletarArquivosRecursivo(OBSIDIAN_BICHARADA_DIR, new Set(['.md']));
    assert.ok(arquivosObsidian.length > 0, 'Vault Obsidian Bicharada não pode estar vazio');

    const achadosObsidian = arquivosObsidian.flatMap((arquivo) => {
      const conteudo = fs.readFileSync(arquivo, 'utf-8');
      const relativo = path.relative(OBSIDIAN_BICHARADA_DIR, arquivo);
      return escanearConteudoPorSegredos(conteudo, relativo);
    });

    assert.deepStrictEqual(
      achadosObsidian,
      [],
      `Segredos/PII encontrados no Obsidian Bicharada: ${JSON.stringify(achadosObsidian)}`
    );

    const raiz = process.cwd();
    const planosRepo = coletarArquivosRecursivo(path.join(raiz, 'docs', 'plans'), new Set(['.md']));
    const pesquisasRepo = coletarArquivosRecursivo(path.join(raiz, 'docs', 'research'), new Set(['.md']))
      .filter((arquivo) => path.basename(arquivo).toLowerCase() !== 'index.md');

    const indiceObsidian = fs.readFileSync(path.join(OBSIDIAN_BICHARADA_DIR, '00-INDEX.md'), 'utf-8');
    const resultado = verificarEspelhoObsidian(
      [...planosRepo, ...pesquisasRepo],
      arquivosObsidian,
      indiceObsidian
    );

    assert.strictEqual(
      resultado.sincronizado,
      true,
      `Espelho Obsidian desatualizado: faltando=${JSON.stringify(resultado.arquivosFaltandoNoEspelho)}, foraDoIndice=${JSON.stringify(resultado.arquivosForaDoIndice)}`
    );
  });
});
