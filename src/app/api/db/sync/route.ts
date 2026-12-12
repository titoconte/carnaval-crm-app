import { NextRequest, NextResponse } from 'next/server';
import {
  isDatabaseConfigured,
  isChaveRestritaSync,
  sanitizarEstadosSync,
  obterTodosEstadosDoBanco,
  salvarEstadoNoBanco
} from '@/lib/db';
import { TAREFAS_POSTIT_INICIAIS } from '@/data/blocoData';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
};

/**
 * Endpoint para leitura de todos os estados sincronizados do banco (GET /api/db/sync).
 * Retorna os estados salvos no Vercel Postgres para carregar no cliente,
 * respeitando edições e deleções feitas pelos coordenadores.
 */
export async function GET() {
  const configured = isDatabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      estados: {
        tarefas: TAREFAS_POSTIT_INICIAIS
      }
    }, {
      headers: NO_STORE_HEADERS
    });
  }

  try {
    const estadosBrutos = await obterTodosEstadosDoBanco();
    const estados = sanitizarEstadosSync(estadosBrutos);

    // Se o banco ainda não possuir tarefas salvas (primeira carga no Postgres),
    // inicializa com as 11 da Ata 7 e grava no banco para que deleções posteriores persistam
    if (estados.tarefas === undefined || estados.tarefas === null) {
      estados.tarefas = TAREFAS_POSTIT_INICIAIS;
      await salvarEstadoNoBanco('tarefas', TAREFAS_POSTIT_INICIAIS);
    }

    return NextResponse.json({
      configured: true,
      estados
    }, {
      headers: NO_STORE_HEADERS
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        configured: true,
        error: error.message,
        estados: {
          tarefas: TAREFAS_POSTIT_INICIAIS
        }
      },
      {
        status: 500,
        headers: NO_STORE_HEADERS
      }
    );
  }
}

/**
 * Endpoint para gravação de estados no Vercel Postgres (POST /api/db/sync).
 * Suporta salvamento unitário { key, data } ou em lote { batch: { key: data, ... } }.
 * Bloqueia explicitamente chaves restritas (como 'presencas') que exigem API dedicada.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (typeof body?.key === 'string' && isChaveRestritaSync(body.key)) {
      return NextResponse.json(
        { error: 'Chave restrita. Utilize o endpoint dedicado protegido para este recurso.' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    if (body?.batch && typeof body.batch === 'object') {
      const chaveRestritaEncontrada = Object.keys(body.batch).find(k => isChaveRestritaSync(k));
      if (chaveRestritaEncontrada) {
        return NextResponse.json(
          { error: 'Lote contém chave restrita. Utilize o endpoint dedicado protegido para este recurso.' },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    const configured = isDatabaseConfigured();
    if (!configured) {
      return NextResponse.json({
        configured: false,
        message: 'Banco não configurado. Dados devem ser mantidos em LocalStorage.'
      }, { headers: NO_STORE_HEADERS });
    }

    if (body.key && body.data !== undefined) {
      const ok = await salvarEstadoNoBanco(body.key, body.data);
      return NextResponse.json({ success: ok, key: body.key }, { headers: NO_STORE_HEADERS });
    }

    if (body.batch && typeof body.batch === 'object') {
      const resultados: Record<string, boolean> = {};
      for (const [key, data] of Object.entries(body.batch)) {
        resultados[key] = await salvarEstadoNoBanco(key, data);
      }
      return NextResponse.json({ success: true, batchResults: resultados }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(
      { error: 'Formato inválido. Envie { key, data } ou { batch }' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
