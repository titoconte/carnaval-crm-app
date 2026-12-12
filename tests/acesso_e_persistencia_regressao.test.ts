import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { getVisibleNavigationTabs } from '../src/components/Navigation';
import {
  isChaveRestritaSync,
  sanitizarEstadosSync,
  resetDbPool
} from '../src/lib/db';
import {
  GET as getDbSyncApi,
  POST as postDbSyncApi
} from '../src/app/api/db/sync/route';
import {
  GET as getPresencasApi,
  POST as postPresencasApi
} from '../src/app/api/presencas/route';
import {
  podeEditarIntegranteElenco,
  reordenarRepertorio,
  editarMusicaRepertorio,
  removerMusicaRepertorio,
  editarConvencaoMusical,
  removerConvencaoMusical,
  USUARIOS_INICIAIS,
  autenticarUsuario
} from '../src/data/blocoData';

/**
 * Lê um arquivo do repositório em UTF-8 para auditorias estruturais de regressão.
 *
 * @param segments - Segmentos relativos à raiz do projeto
 * @returns Conteúdo textual do arquivo
 */
function lerArquivoRepo(...segments: string[]): string {
  const fullPath = path.resolve(process.cwd(), ...segments);
  return fs.readFileSync(fullPath, 'utf-8');
}

describe('Regressão Integrada: Controle de Acesso (publico / bicho / coordenador) e Persistência em Banco', () => {
  const envBackup = { ...process.env };

  beforeEach(() => {
    delete process.env.POSTGRES_URL;
    delete process.env.POSTGRES_URL_NON_POOLING;
    delete process.env.DATABASE_URL;
    resetDbPool();
  });

  afterEach(() => {
    process.env = { ...envBackup };
    resetDbPool();
  });

  it('deve manter a matriz de abas por perfil: publico (3), bicho (11) e coordenador (11)', () => {
    const publico = getVisibleNavigationTabs(2, 'publico');
    const bicho = getVisibleNavigationTabs(2, 'bicho');
    const coordenador = getVisibleNavigationTabs(2, 'coordenador');

    assert.deepStrictEqual(
      publico.map(t => t.id),
      ['inscricao', 'rifa', 'repertorio'],
      'Visitante público deve visualizar exclusivamente as 3 abas oficiais'
    );
    assert.strictEqual(bicho.length, 11, 'Perfil bicho deve visualizar todas as 11 abas');
    assert.strictEqual(coordenador.length, 11, 'Perfil coordenador deve visualizar todas as 11 abas');
    assert.deepStrictEqual(
      bicho.map(t => t.id),
      coordenador.map(t => t.id),
      'Bicho e coordenador devem compartilhar a mesma ordem das 11 abas'
    );
  });

  it('deve respeitar a matriz de permissões de domínio entre publico, bicho e coordenador', () => {
    // Elenco: edição aberta para bicho e coordenador, bloqueada para público
    assert.strictEqual(podeEditarIntegranteElenco('publico'), false);
    assert.strictEqual(podeEditarIntegranteElenco('bicho'), true);
    assert.strictEqual(podeEditarIntegranteElenco('coordenador'), true);

    // Repertório e convenções: mutações restritas a coordenador (isAdmin = true)
    const musicas = [
      {
        id: 'm-1',
        titulo: 'Faixa 1',
        artistaOriginal: 'Artista 1',
        ritmo: 'Axé',
        ordemDesfile: 1,
        votosFavoraveis: 5,
        statusCuradoria: 'Confirmada' as const
      },
      {
        id: 'm-2',
        titulo: 'Faixa 2',
        artistaOriginal: 'Artista 2',
        ritmo: 'Frevo',
        ordemDesfile: 2,
        votosFavoraveis: 3,
        statusCuradoria: 'Em Votação' as const
      }
    ];
    assert.strictEqual(reordenarRepertorio(musicas, 0, 1, false)[0].id, 'm-1');
    assert.strictEqual(reordenarRepertorio(musicas, 0, 1, true)[0].id, 'm-2');
    assert.strictEqual(editarMusicaRepertorio(musicas, 'm-1', { titulo: 'Alterada' }, false)[0].titulo, 'Faixa 1');
    assert.strictEqual(removerMusicaRepertorio(musicas, 'm-1', false).length, 2);

    const convencoes = [{ id: 'c-1', titulo: 'Paradinha 1', categoria: 'Bateria' }];
    assert.strictEqual(editarConvencaoMusical(convencoes, 'c-1', { titulo: 'Nova' }, false)[0].titulo, 'Paradinha 1');
    assert.strictEqual(removerConvencaoMusical(convencoes, 'c-1', false).length, 1);

    // Coordenador mestre inicial autentica corretamente
    const coord = autenticarUsuario(USUARIOS_INICIAIS, 'adminbixarada', 'Hluz@1006');
    assert.ok(coord);
    assert.strictEqual(coord?.perfil, 'coordenador');
  });

  it('deve isolar a chave restrita presencas no /api/db/sync e sanitizar leituras de bloco_state', async () => {
    assert.strictEqual(isChaveRestritaSync('presencas'), true);
    assert.strictEqual(isChaveRestritaSync(' PRESENCAS '), true);
    assert.strictEqual(isChaveRestritaSync('tarefas'), false);
    assert.strictEqual(isChaveRestritaSync('convencoes'), false);

    const sanitizado = sanitizarEstadosSync({
      tarefas: [],
      convencoes: [{ id: 'c-1' }],
      presencas: [{ id: 'vazamento' }]
    });
    assert.deepStrictEqual(Object.keys(sanitizado).sort(), ['convencoes', 'tarefas']);
    assert.strictEqual('presencas' in sanitizado, false);

    // POST unitário com key='presencas' deve retornar 403 Forbidden
    const reqUnitario = new NextRequest('http://localhost/api/db/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'presencas', data: [] })
    });
    const resUnitario = await postDbSyncApi(reqUnitario);
    assert.strictEqual(resUnitario.status, 403);
    assert.match(resUnitario.headers.get('cache-control') || '', /no-store/);

    // POST em lote contendo 'presencas' deve retornar 403 Forbidden
    const reqBatch = new NextRequest('http://localhost/api/db/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ batch: { convencoes: [], presencas: [] } })
    });
    const resBatch = await postDbSyncApi(reqBatch);
    assert.strictEqual(resBatch.status, 403);
    assert.match(resBatch.headers.get('cache-control') || '', /no-store/);

    // GET /api/db/sync e POST legítimo em modo fallback mantêm Cache-Control: no-store
    const resGet = await getDbSyncApi();
    assert.strictEqual(resGet.status, 200);
    assert.match(resGet.headers.get('cache-control') || '', /no-store/);

    const reqLegitimo = new NextRequest('http://localhost/api/db/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key: 'convencoes', data: [] })
    });
    const resLegitimo = await postDbSyncApi(reqLegitimo);
    assert.strictEqual(resLegitimo.status, 200);
    assert.match(resLegitimo.headers.get('cache-control') || '', /no-store/);
  });

  it('deve rejeitar acesso não-coordenador em /api/presencas e autorizar coordenador com headers no-store', async () => {
    const resPublico = await getPresencasApi(new NextRequest('http://localhost/api/presencas', { method: 'GET' }));
    assert.strictEqual(resPublico.status, 403);
    assert.match(resPublico.headers.get('cache-control') || '', /no-store/);

    const resBicho = await postPresencasApi(
      new NextRequest('http://localhost/api/presencas', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-coord-user': 'bicho.comum',
          'x-coord-pass': 'senha123'
        },
        body: JSON.stringify({ registro: {} })
      })
    );
    assert.strictEqual(resBicho.status, 403);

    const resCoord = await getPresencasApi(
      new NextRequest('http://localhost/api/presencas', {
        method: 'GET',
        headers: {
          'x-coord-user': 'adminbixarada',
          'x-coord-pass': 'Hluz@1006'
        }
      })
    );
    assert.strictEqual(resCoord.status, 200);
    assert.match(resCoord.headers.get('cache-control') || '', /no-store/);
  });

  it('deve garantir em page.tsx a persistência completa (convencoes, inscritos, tarefas, macrotarefas) e bloqueio de sync em lote para publico', () => {
    const pageSource = lerArquivoRepo('src', 'app', 'page.tsx');

    // Tarefas nunca são gravadas no LocalStorage e chaves legadas são limpas
    assert.strictEqual(
      /localStorage\.setItem\(\s*['"]bicha_tarefas/.test(pageSource),
      false,
      'Tarefas não podem ser gravadas no LocalStorage'
    );
    assert.ok(pageSource.includes("localStorage.removeItem('bicha_tarefas_v4')"));

    // Visitantes públicos não disparam o batch de sobrescrita no banco
    assert.ok(
      pageSource.includes('if (!dbConnected || !dadosCarregadosDoBanco || isPublico) return;'),
      'Sessão pública não deve disparar sync em lote completo no Postgres'
    );

    // Convenções musicais estão incluídas no batch e conectadas ao RepertoireVoting
    const batchMatch = pageSource.match(/batch:\s*\{[\s\S]*?\}/);
    assert.ok(batchMatch, 'Bloco batch de /api/db/sync deve existir');
    assert.ok(batchMatch[0].includes('convencoes'), 'convencoes deve ser persistido no batch do Postgres');
    assert.strictEqual(batchMatch[0].includes('presencas'), false, 'presencas nunca deve entrar no batch genérico');

    const repertoireMatch = pageSource.match(/<RepertoireVoting[\s\S]*?\/>/);
    assert.ok(repertoireMatch, '<RepertoireVoting /> deve existir em page.tsx');
    assert.ok(repertoireMatch[0].includes('convencoes={convencoes}'));
    assert.ok(repertoireMatch[0].includes('setConvencoes={setConvencoes}'));

    // Inscritos e promoção de macrotarefas persistem imediatamente via /api/db/sync
    assert.ok(pageSource.includes("key: 'inscritos'"), 'handleAtualizarInscritos deve persistir inscritos imediatamente');
    assert.ok(pageSource.includes("key: 'macrotarefas'"), 'Promoção para desfile deve persistir macrotarefas imediatamente');
    assert.ok(pageSource.includes('setInscritos={handleAtualizarInscritos}'));

    // Props sensíveis só são repassadas quando isAdmin
    assert.ok(pageSource.includes('setEventos={isAdmin ? setEventos : undefined}'));
    assert.ok(pageSource.includes('usuarios={isAdmin ? usuarios : []}'));
    assert.ok(pageSource.includes('setUsuarios={isAdmin ? setUsuarios : undefined}'));
  });

  it('deve aplicar guards defensivos de perfil nos handlers de CalendarView, RaffleApp, JoinForm, RepertoireVoting e RosterView', () => {
    const calendarSource = lerArquivoRepo('src', 'components', 'CalendarView.tsx');
    const raffleSource = lerArquivoRepo('src', 'components', 'RaffleApp.tsx');
    const joinSource = lerArquivoRepo('src', 'components', 'JoinForm.tsx');
    const repertoireSource = lerArquivoRepo('src', 'components', 'RepertoireVoting.tsx');
    const rosterSource = lerArquivoRepo('src', 'components', 'RosterView.tsx');

    // CalendarView: inclusão, edição e exclusão exigem isAdmin
    assert.match(calendarSource, /const handleAbrirNovo = \(\) => \{\s*if \(!isAdmin\) return;/);
    assert.match(calendarSource, /const handleAbrirEditar = \(ev: EventoCalendario\) => \{\s*if \(!isAdmin\) return;/);
    assert.match(calendarSource, /const handleExcluir = \(ev: EventoCalendario\) => \{\s*if \(!isAdmin \|\| !setEventos\) return;/);
    assert.match(calendarSource, /const handleSalvar = \(e: React\.FormEvent\) => \{\s*e\.preventDefault\(\);\s*if \(!isAdmin \|\| !setEventos\) return;/);

    // RaffleApp: público não seleciona/compra e só admin cria rifa
    assert.match(raffleSource, /const toggleSelectNumber = \(num: number\) => \{\s*if \(isPublico \|\| vendasEncerradas\) return;/);
    assert.match(raffleSource, /const handleAbrirCheckout = \(\) => \{\s*if \(isPublico \|\| selectedNumbers\.length === 0 \|\| vendasEncerradas\) return;/);
    assert.match(raffleSource, /const handleFinalizarReserva = \(e: React\.FormEvent\) => \{\s*e\.preventDefault\(\);\s*if \(isPublico \|\|/);
    assert.match(raffleSource, /const handleCriarNovaRifa = \(e: React\.FormEvent\) => \{\s*e\.preventDefault\(\);\s*if \(!isAdmin \|\|/);

    // JoinForm: decisão exige isAdmin e subTab recua para formulario fora do modo admin
    assert.ok(joinSource.includes("const subTabAtiva: 'formulario' | 'inscritos' = isAdmin ? subTab : 'formulario';"));
    assert.match(joinSource, /const handleDecisao = \(inscrito: InscritoBloco, novoStatus: 'Aprovado' \| 'Recusado'\) => \{\s*if \(!isAdmin\) return;/);

    // RepertoireVoting: público não adiciona músicas nem faz upload
    assert.match(repertoireSource, /const handleAddSong = \(e: React\.FormEvent\) => \{\s*e\.preventDefault\(\);\s*if \(isPublico \|\| !novoTitulo\.trim\(\)\) return;/);
    assert.match(repertoireSource, /const handleUploadArquivos = async \([\s\S]*?\) => \{\s*if \(isPublico\) return;/);

    // RosterView: remoção restrita a isAdmin
    assert.match(rosterSource, /const handleRemoverIntegrante = \(id: string\) => \{\s*if \(!isAdmin\) return;/);
  });
});
