/**
 * lib/dedup.mjs
 * Sistema anti-repetição de conteúdo — 3 camadas
 * Gamefik Content Engine
 *
 * Camada 1: Bloqueio por tempo (intervalo mínimo por tema_macro)
 * Camada 2: Hash semântico (detecta variações da mesma ideia)
 * Camada 3: Blacklist editorial (temas banidos manualmente ou por performance)
 */

import crypto from 'crypto';

// ─── CAMADA 1 — BLOQUEIO POR TEMPO ───────────────────────────────────────────

/**
 * Verifica se um tema_macro pode ser usado hoje
 * @param {string} tema_macro
 * @param {Object[]} historico - Array de carrosseis do Sheets
 * @param {Object} config - Configurações da planilha
 * @returns {{ permitido: boolean, diasRestantes: number, ultimoUso: string }}
 */
export function verificarIntervaloTempo(tema_macro, historico, config = {}) {
  const intervalos = {
    engajamento:       parseInt(config.INTERVAL_ENGAJAMENTO       || 30),
    'gamificação':     parseInt(config.INTERVAL_GAMIFICACAO       || 45),
    'IA na educação':  parseInt(config.INTERVAL_IA_EDUCACAO       || 21),
    disciplina:        parseInt(config.INTERVAL_DISCIPLINA        || 60),
    motivação:         parseInt(config.INTERVAL_MOTIVACAO         || 30),
    'ed. financeira':  parseInt(config.INTERVAL_ED_FINANCEIRA     || 45),
    protagonismo:      30,
    case:              14,
  };

  const intervaloMinimo = intervalos[tema_macro] || 30;

  // Encontra o uso mais recente desse tema_macro
  const usosMacro = historico
    .filter(r =>
      r.tema_macro === tema_macro &&
      (r.status === 'PUBLICADO' || r.status === 'APROVADO' || r.status === 'AGUARDANDO_APROVACAO')
    )
    .map(r => new Date(r.created_at))
    .filter(d => !isNaN(d))
    .sort((a, b) => b - a);

  if (usosMacro.length === 0) {
    return { permitido: true, diasRestantes: 0, ultimoUso: null };
  }

  const ultimoUso    = usosMacro[0];
  const diasPassados = Math.floor((Date.now() - ultimoUso) / (1000 * 60 * 60 * 24));
  const diasRestantes = Math.max(0, intervaloMinimo - diasPassados);

  return {
    permitido:      diasRestantes === 0,
    diasRestantes,
    ultimoUso:      ultimoUso.toISOString().slice(0, 10),
    intervaloMinimo,
    diasPassados,
  };
}

// ─── CAMADA 2 — HASH SEMÂNTICO ────────────────────────────────────────────────

/**
 * Gera um hash semântico para uma ideia de carrossel
 * Normaliza o texto e cria fingerprint das palavras-chave
 * @param {Object} ideia - { tema, ideia_central, dor_educacional, hook_slide1 }
 * @returns {string} Hash de 16 caracteres
 */
export function gerarHash(ideia) {
  const texto = [
    ideia.tema            || '',
    ideia.ideia_central   || '',
    ideia.dor_educacional || '',
    ideia.hook_slide1     || '',
  ].join(' ');

  const normalizado = normalizarTexto(texto);
  const palavrasChave = extrairPalavrasChave(normalizado);

  return crypto
    .createHash('sha256')
    .update(palavrasChave.join('|'))
    .digest('hex')
    .slice(0, 16);
}

/**
 * Verifica se uma ideia é semanticamente duplicada com as existentes
 * @param {Object} novaIdeia
 * @param {Object[]} hashesExistentes - Array de { id, hash, tema, tema_macro }
 * @param {number} janelasDias - Considerar apenas carrosseis dos últimos N dias
 * @returns {{ duplicata: boolean, idSimilar: string|null, similaridade: number }}
 */
export function verificarDuplicata(novaIdeia, hashesExistentes, janelaDias = 90) {
  const novoHash = gerarHash(novaIdeia);
  const limite   = new Date(Date.now() - janelaDias * 24 * 60 * 60 * 1000);

  // Verifica hash exato primeiro (match perfeito)
  const matchExato = hashesExistentes.find(h => h.hash === novoHash);
  if (matchExato) {
    return { duplicata: true, idSimilar: matchExato.id, similaridade: 1.0, tipo: 'exato' };
  }

  // Verifica similaridade por palavras-chave (match parcial)
  const novasPalavras = extrairPalavrasChave(normalizarTexto(
    [novaIdeia.tema, novaIdeia.ideia_central, novaIdeia.dor_educacional].join(' ')
  ));

  let maiorSimilaridade = 0;
  let idMaisSimilar     = null;

  for (const existente of hashesExistentes) {
    const existentePalavras = extrairPalavrasChave(normalizarTexto(existente.tema || ''));
    const sim = calcularSimilaridade(novasPalavras, existentePalavras);

    if (sim > maiorSimilaridade) {
      maiorSimilaridade = sim;
      idMaisSimilar     = existente.id;
    }
  }

  const THRESHOLD_SIMILARIDADE = 0.75; // 75% de palavras-chave em comum = duplicata

  return {
    duplicata:    maiorSimilaridade >= THRESHOLD_SIMILARIDADE,
    idSimilar:    idMaisSimilar,
    similaridade: maiorSimilaridade,
    tipo:         maiorSimilaridade >= THRESHOLD_SIMILARIDADE ? 'semantico' : 'unico',
  };
}

// ─── CAMADA 3 — BLACKLIST ────────────────────────────────────────────────────

/**
 * Verifica se um tema está na blacklist editorial
 * @param {Object} ideia
 * @param {Object[]} blacklist - Array de { tema, tema_macro }
 * @returns {{ bloqueado: boolean, motivo: string }}
 */
export function verificarBlacklist(ideia, blacklist) {
  const texto = normalizarTexto((ideia.tema || '') + ' ' + (ideia.tema_macro || ''));

  for (const item of blacklist) {
    const itemTexto = normalizarTexto((item.tema || '') + ' ' + (item.tema_macro || ''));

    // Match de tema_macro exato
    if (item.tema_macro && item.tema_macro === ideia.tema_macro) {
      // Verifica se o tema específico também é similar
      const sim = calcularSimilaridade(
        extrairPalavrasChave(texto),
        extrairPalavrasChave(itemTexto)
      );
      if (sim > 0.6) {
        return {
          bloqueado: true,
          motivo: `Tema similar a "${item.tema}" na blacklist. Motivo: ${item.motivo || 'sem motivo'}`,
        };
      }
    }
  }

  return { bloqueado: false, motivo: null };
}

// ─── VALIDAÇÃO COMPLETA ──────────────────────────────────────────────────────

/**
 * Valida uma ideia contra todas as 3 camadas de proteção
 * @param {Object} ideia
 * @param {Object[]} historico
 * @param {Object[]} hashesExistentes
 * @param {Object[]} blacklist
 * @param {Object} config
 * @returns {{ valida: boolean, motivo: string|null, camada: string|null }}
 */
export function validarIdeia(ideia, historico, hashesExistentes, blacklist, config = {}) {
  // Camada 3: Blacklist (mais rápido, verificar primeiro)
  const resultBlacklist = verificarBlacklist(ideia, blacklist);
  if (resultBlacklist.bloqueado) {
    return { valida: false, motivo: resultBlacklist.motivo, camada: 'blacklist' };
  }

  // Camada 1: Intervalo de tempo
  const resultTempo = verificarIntervaloTempo(ideia.tema_macro, historico, config);
  if (!resultTempo.permitido) {
    return {
      valida:  false,
      motivo:  `Tema macro "${ideia.tema_macro}" usado recentemente. Aguardar ${resultTempo.diasRestantes} dias.`,
      camada:  'tempo',
    };
  }

  // Camada 2: Hash semântico
  const janelaDias = parseInt(config.DEDUP_WINDOW_DAYS || 90);
  const resultHash = verificarDuplicata(ideia, hashesExistentes, janelaDias);
  if (resultHash.duplicata) {
    return {
      valida:  false,
      motivo:  `Conteúdo similar ao ${resultHash.idSimilar} (${Math.round(resultHash.similaridade * 100)}% de similaridade).`,
      camada:  'hash',
    };
  }

  return { valida: true, motivo: null, camada: null };
}

/**
 * Filtra um array de ideias, retornando apenas as válidas (sem duplicatas)
 * @param {Object[]} ideias
 * @param {Object[]} historico
 * @param {Object[]} hashesExistentes
 * @param {Object[]} blacklist
 * @param {Object} config
 * @returns {Object[]} Ideias válidas com hash adicionado
 */
export function filtrarIdeias(ideias, historico, hashesExistentes, blacklist, config = {}) {
  const validas     = [];
  const hashesVisto = [...hashesExistentes]; // para detectar duplicatas entre as próprias ideias novas

  for (const ideia of ideias) {
    const resultado = validarIdeia(ideia, historico, hashesVisto, blacklist, config);

    if (resultado.valida) {
      const hash = gerarHash(ideia);
      validas.push({ ...ideia, embedding_hash: hash });
      hashesVisto.push({ id: 'new', hash, tema: ideia.tema, tema_macro: ideia.tema_macro });
    } else {
      console.log(`[dedup] Ideia bloqueada (${resultado.camada}): "${ideia.tema}" — ${resultado.motivo}`);
    }
  }

  return validas;
}

// ─── HELPERS INTERNOS ────────────────────────────────────────────────────────

/**
 * Normaliza texto: remove acentos, lowercase, remove pontuação
 */
function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')  // remove diacríticos
    .replace(/[^a-z0-9\s]/g, ' ')    // remove pontuação
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extrai palavras-chave relevantes (remove stop words)
 */
function extrairPalavrasChave(texto) {
  const stopWords = new Set([
    'a', 'o', 'e', 'de', 'da', 'do', 'em', 'no', 'na', 'para', 'por',
    'com', 'que', 'se', 'um', 'uma', 'os', 'as', 'dos', 'das', 'nos',
    'nas', 'ao', 'aos', 'as', 'mais', 'mas', 'ou', 'nem', 'como',
    'ate', 'ate', 'so', 'ja', 'nao', 'sim', 'isso', 'esse', 'esta',
    'este', 'seu', 'sua', 'seus', 'suas', 'ser', 'ter', 'tem',
  ]);

  return texto
    .split(/\s+/)
    .filter(w => w.length >= 4 && !stopWords.has(w))
    .sort();
}

/**
 * Coeficiente de Jaccard entre dois arrays de palavras
 * 0 = sem similaridade, 1 = idêntico
 */
function calcularSimilaridade(palavras1, palavras2) {
  if (!palavras1.length || !palavras2.length) return 0;

  const set1 = new Set(palavras1);
  const set2 = new Set(palavras2);

  const intersecao = [...set1].filter(w => set2.has(w)).length;
  const uniao      = new Set([...set1, ...set2]).size;

  return uniao === 0 ? 0 : intersecao / uniao;
}
