/**
 * Utilitários de auditoria de segurança (detecção de segredos/PII vazados)
 * e validação de integridade do espelho de documentação no Obsidian.
 */

export interface RegraSegredo {
  id: string;
  descricao: string;
  padrao: RegExp;
}

export interface AchadoSegredo {
  caminhoArquivo: string;
  linha: number;
  regra: string;
  trechoMascarado: string;
}

export interface ResultadoEspelhoObsidian {
  sincronizado: boolean;
  arquivosFaltandoNoEspelho: string[];
  arquivosForaDoIndice: string[];
}

/**
 * Conjunto padrão de regras de detecção de credenciais, tokens, chaves privadas
 * e CPFs formatados que jamais devem ser gravados no repositório ou no Obsidian.
 */
export const REGRAS_SEGREDOS_PADRAO: RegraSegredo[] = [
  {
    id: 'postgres_uri',
    descricao: 'String de conexão PostgreSQL com credenciais',
    padrao: /postgres(?:ql)?:\/\/[^\s"'`]+/gi,
  },
  {
    id: 'vercel_blob_token',
    descricao: 'Token de leitura/escrita do Vercel Blob',
    padrao: /vercel_blob_rw_[A-Za-z0-9_-]+/g,
  },
  {
    id: 'google_api_key',
    descricao: 'Chave de API do Google / Gemini',
    padrao: /AIza[0-9A-Za-z\-_]{35}/g,
  },
  {
    id: 'openai_api_key',
    descricao: 'Chave secreta padrão sk-*',
    padrao: /\bsk-[A-Za-z0-9]{20,}\b/g,
  },
  {
    id: 'github_pat',
    descricao: 'Personal Access Token do GitHub',
    padrao: /\bghp_[A-Za-z0-9]{20,}\b/g,
  },
  {
    id: 'private_key_block',
    descricao: 'Cabeçalho de chave privada PEM/OpenSSH',
    padrao: /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/g,
  },
  {
    id: 'authz_token',
    descricao: 'Atribuição literal de authz_token',
    padrao: /authz_token\s*[:=]\s*['"]?[A-Za-z0-9\-._~+/=]{8,}/gi,
  },
  {
    id: 'cpf_formatado',
    descricao: 'Número de CPF formatado (XXX.XXX.XXX-XX)',
    padrao: /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g,
  },
];

/**
 * Mascara um trecho sensível mantendo apenas um prefixo curto para diagnóstico
 * sem jamais expor o valor completo da credencial ou dado pessoal em logs.
 *
 * @param valor - Trecho originalmente capturado pela regra de segurança
 * @returns Representação mascarada segura para relatórios e mensagens de erro
 */
export function mascararTrechoSensivel(valor: string): string {
  const limpo = valor.trim();
  if (limpo.length <= 6) {
    return '***';
  }
  const prefixo = limpo.slice(0, 4);
  return `${prefixo}***(${limpo.length} chars)`;
}

/**
 * Varre o conteúdo textual de um arquivo linha a linha em busca de segredos,
 * tokens, chaves privadas ou CPFs conforme as regras fornecidas.
 *
 * @param conteudo - Texto completo do arquivo a inspecionar
 * @param caminhoArquivo - Caminho relativo ou identificador do arquivo inspecionado
 * @param regras - Regras de detecção (usa REGRAS_SEGREDOS_PADRAO por padrão)
 * @returns Lista de achados mascarados (vazia quando nenhum segredo é detectado)
 */
export function escanearConteudoPorSegredos(
  conteudo: string,
  caminhoArquivo: string,
  regras: RegraSegredo[] = REGRAS_SEGREDOS_PADRAO
): AchadoSegredo[] {
  const achados: AchadoSegredo[] = [];
  const linhas = conteudo.split(/\r?\n/);

  for (let indice = 0; indice < linhas.length; indice += 1) {
    const textoLinha = linhas[indice];
    for (const regra of regras) {
      const regex = new RegExp(regra.padrao.source, regra.padrao.flags);
      const ocorrencias = textoLinha.match(regex);
      if (!ocorrencias) continue;

      for (const ocorrencia of ocorrencias) {
        achados.push({
          caminhoArquivo,
          linha: indice + 1,
          regra: regra.id,
          trechoMascarado: mascararTrechoSensivel(ocorrencia),
        });
      }
    }
  }

  return achados;
}

/**
 * Normaliza o nome-base (basename) de um arquivo removendo diretórios,
 * permitindo comparar arquivos do repositório com seus espelhos no Obsidian.
 *
 * @param caminho - Caminho completo ou relativo do arquivo
 * @returns Nome do arquivo com extensão em letras minúsculas
 */
export function extrairNomeArquivo(caminho: string): string {
  const partes = caminho.replace(/\\/g, '/').split('/');
  return (partes[partes.length - 1] || '').trim().toLowerCase();
}

/**
 * Verifica se todos os documentos esperados do repositório (planos PO, pesquisas
 * e auditorias UX/UI) possuem espelho correspondente no vault Obsidian e estão
 * referenciados no arquivo 00-INDEX.md do projeto.
 *
 * @param documentosRepositorio - Lista de nomes/caminhos de documentos no repositório
 * @param arquivosObsidian - Lista de nomes/caminhos de arquivos existentes no vault Obsidian
 * @param conteudoIndice - Conteúdo textual do arquivo 00-INDEX.md do vault
 * @returns Diagnóstico detalhando arquivos faltantes no espelho ou fora do índice
 */
export function verificarEspelhoObsidian(
  documentosRepositorio: string[],
  arquivosObsidian: string[],
  conteudoIndice: string
): ResultadoEspelhoObsidian {
  const conjuntoObsidian = new Set(arquivosObsidian.map(extrairNomeArquivo));
  const indiceNormalizado = conteudoIndice.toLowerCase();
  const arquivosFaltandoNoEspelho: string[] = [];
  const arquivosForaDoIndice: string[] = [];

  for (const doc of documentosRepositorio) {
    const nomeArquivo = extrairNomeArquivo(doc);
    if (!nomeArquivo) continue;

    if (!conjuntoObsidian.has(nomeArquivo)) {
      arquivosFaltandoNoEspelho.push(nomeArquivo);
    }

    const semExtensao = nomeArquivo.replace(/\.md$/i, '');
    if (!indiceNormalizado.includes(semExtensao)) {
      arquivosForaDoIndice.push(nomeArquivo);
    }
  }

  return {
    sincronizado: arquivosFaltandoNoEspelho.length === 0 && arquivosForaDoIndice.length === 0,
    arquivosFaltandoNoEspelho,
    arquivosForaDoIndice,
  };
}
