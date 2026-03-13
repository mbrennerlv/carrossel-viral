/**
 * lib/viral_score.mjs
 * Motor de score de viralidade — estimado e real
 * Gamefik Content Engine
 *
 * Score estimado: calculado antes da publicação (0-100)
 * Score real:     calculado com métricas da Meta API (0-100)
 */

// ─── SCORE ESTIMADO ──────────────────────────────────────────────────────────

/**
 * Calcula o score de viralidade estimado de uma ideia
 * @param {Object} ideia - Objeto com campos do carrossel
 * @param {Object} padroes - Padrões extraídos do histórico
 * @param {Object} config  - Configurações da planilha
 * @returns {number} Score de 0 a 100
 */
export function calcularScoreEstimado(ideia, padroes = {}, config = {}) {
  const pesos = {
    hook:          parseFloat(config.WEIGHT_HOOK         || 0.25),
    dor:           parseFloat(config.WEIGHT_DOR          || 0.20),
    salvamento:    parseFloat(config.WEIGHT_SALVAMENTO   || 0.20),
    oportunidade:  parseFloat(config.WEIGHT_OPORTUNIDADE || 0.15),
    alinhamento:   parseFloat(config.WEIGHT_ALINHAMENTO  || 0.10),
    diferenciacao: parseFloat(config.WEIGHT_DIFERENCIACAO|| 0.10),
  };

  const scores = {
    hook:          avaliarHook(ideia.hook_slide1)                     * 100,
    dor:           avaliarDor(ideia.dor_educacional)                  * 100,
    salvamento:    avaliarSalvamento(ideia.slide6_resumo, ideia.cta_final) * 100,
    oportunidade:  avaliarOportunidade(ideia.tema, padroes.temasEmAlta || []) * 100,
    alinhamento:   avaliarAlinhamento(ideia, padroes.topTemas || [])  * 100,
    diferenciacao: avaliarDiferenciacao(ideia, padroes.recentes || []) * 100,
  };

  const total = Object.entries(pesos).reduce((acc, [key, peso]) => {
    return acc + (scores[key] * peso);
  }, 0);

  return Math.round(Math.min(100, Math.max(0, total)));
}

// ─── DIMENSÕES DO SCORE ESTIMADO ─────────────────────────────────────────────

/**
 * D1 — Força do Hook (0 a 1)
 * Avalia se o hook tem elementos que param o scroll
 */
function avaliarHook(hook) {
  if (!hook) return 0.1;

  let score = 0.3; // base

  const texto = hook.toLowerCase();

  // Pergunta direta (+0.2)
  if (texto.includes('?')) score += 0.2;

  // Número/dado no hook (+0.2)
  if (/\d+%|\d+ (alunos|escolas|professores|dias)/.test(texto)) score += 0.2;

  // Palavras de choque/contraste (+0.15)
  const palavrasChoque = [
    'perdendo', 'fracassou', 'erro', 'mito', 'mentira', 'ninguém',
    'proibir', 'piora', 'problema', 'crise', 'alerta', 'urgente',
  ];
  if (palavrasChoque.some(p => texto.includes(p))) score += 0.15;

  // Contra-narrativa (+0.15)
  const contraNarrativa = ['não resolve', 'não funciona', 'ao contrário', 'na verdade', 'mas'];
  if (contraNarrativa.some(p => texto.includes(p))) score += 0.15;

  // Promessa de lista (+0.1)
  if (/^\d+\s/.test(hook) || /\d+ (sinais|erros|razões|dicas|passos)/.test(texto)) score += 0.1;

  return Math.min(1, score);
}

/**
 * D2 — Relevância da Dor (0 a 1)
 * Quanto mais específica e reconhecível, maior o score
 */
function avaliarDor(dor) {
  if (!dor) return 0.1;

  let score = 0.3;
  const texto = dor.toLowerCase();

  // Dor específica (não genérica)
  const doresEspecificas = [
    'desengajamento', 'desmotivação', 'celular', 'tédio', 'burnout',
    'nota', 'falta', 'disciplina', 'aprendizado', 'resultado', 'turma',
    'professor', 'sala', 'tarefa', 'correção', 'avaliação',
  ];
  const matches = doresEspecificas.filter(d => texto.includes(d)).length;
  score += Math.min(0.4, matches * 0.1);

  // Menciona consequência real (+0.15)
  const consequencias = ['ano a ano', 'todo semestre', 'cada vez mais', 'crescendo', 'piora'];
  if (consequencias.some(c => texto.includes(c))) score += 0.15;

  // Tem sujeito claro (professor/gestor/escola) (+0.15)
  if (['professor', 'gestores', 'escola', 'diretor', 'coordenador'].some(s => texto.includes(s))) {
    score += 0.15;
  }

  return Math.min(1, score);
}

/**
 * D3 — Potencial de Salvamento (0 a 1)
 * Slide 6 com frase memorável e pergunta de engajamento
 */
function avaliarSalvamento(slide6, cta) {
  if (!slide6) return 0.1;

  let score = 0.2;
  const texto = (slide6 + ' ' + (cta || '')).toLowerCase();

  // Pergunta de engajamento (+0.3)
  if (texto.includes('?') && (
    texto.includes('comenta') || texto.includes('você') ||
    texto.includes('sua escola') || texto.includes('quantos')
  )) score += 0.3;

  // Frase para salvar (imperativo ou insight) (+0.25)
  const fraseSalvar = ['salva', 'guarda', 'compartilha', 'manda', 'lembra'];
  if (fraseSalvar.some(f => texto.includes(f))) score += 0.25;

  // CTA claro (+0.25)
  if (cta && cta.length > 20) score += 0.25;

  return Math.min(1, score);
}

/**
 * D4 — Oportunidade Temporal (0 a 1)
 * Tema em alta no momento
 */
function avaliarOportunidade(tema, temasEmAlta) {
  if (!tema) return 0.3;

  const texto = tema.toLowerCase();

  // Temas sempre em alta no contexto educacional brasileiro
  const sempresEmAlta = [
    'ia', 'inteligência artificial', 'chatgpt', 'tiktok', 'celular',
    'matrículas', 'engajamento', 'bncc', 'enem',
  ];

  if (sempresEmAlta.some(t => texto.includes(t))) return 0.9;

  // Verifica se está na lista de temas em alta (vinda da pesquisa)
  if (temasEmAlta.some(t => texto.includes(t.toLowerCase()))) return 0.8;

  // Score base para temas evergreen educacionais
  const evergreen = ['motivação', 'aprendizado', 'professor', 'aluno', 'escola', 'gamificação'];
  if (evergreen.some(t => texto.includes(t))) return 0.6;

  return 0.4;
}

/**
 * D5 — Alinhamento com Top Performers (0 a 1)
 * Quanto esse tema se alinha com o que já performou bem
 */
function avaliarAlinhamento(ideia, topTemas) {
  if (!topTemas.length) return 0.5; // sem histórico, neutro

  const texto = (ideia.tema + ' ' + ideia.tema_macro + ' ' + ideia.publico_alvo).toLowerCase();

  // Verifica similaridade com temas top
  const matches = topTemas.filter(top => {
    const topTexto = (top.tema + ' ' + top.tema_macro).toLowerCase();
    return topTexto.split(' ').some(word => word.length > 4 && texto.includes(word));
  }).length;

  return Math.min(1, 0.3 + (matches / Math.max(topTemas.length, 1)) * 0.7);
}

/**
 * D6 — Diferenciação (0 a 1)
 * Quão diferente dos últimos carrosseis publicados
 */
function avaliarDiferenciacao(ideia, recentes) {
  if (!recentes.length) return 1.0; // sem histórico, máxima diferenciação

  const texto = (ideia.tema + ' ' + ideia.tema_macro).toLowerCase();

  // Conta quantos recentes têm tema_macro igual
  const mesmaMacro = recentes.filter(r => r.tema_macro === ideia.tema_macro).length;
  const proporcao  = mesmaMacro / recentes.length;

  // Quanto mais recentes com a mesma macro, menor a diferenciação
  return Math.max(0.1, 1 - proporcao);
}

// ─── SCORE REAL ──────────────────────────────────────────────────────────────

/**
 * Calcula o score real com base nas métricas da Meta API
 * Calculado 7+ dias após publicação
 * @param {Object} metricas - { impressions, reach, likes, comments, shares, saved }
 * @returns {number} Score de 0 a 100
 */
export function calcularScoreReal(metricas) {
  const { impressions = 0, reach = 0, likes = 0, comments = 0, shares = 0, saved = 0 } = metricas;

  if (reach === 0) return 0;

  // Taxa de engajamento ponderada
  // Saves e shares valem mais — indicam valor real percebido
  const engajamentoPonderado =
    (likes * 1 + comments * 2 + shares * 4 + saved * 3) / reach * 100;

  // Benchmarks de engajamento para carrosseis educacionais no Instagram
  const EXCELENTE = 8;  // > 8%  → 85-100 pts
  const BOM       = 4;  // 4-8%  → 60-84 pts
  const MEDIO     = 2;  // 2-4%  → 35-59 pts
  const FRACO     = 1;  // 1-2%  → 15-34 pts
                        // < 1%  → 0-14 pts

  let score;
  if      (engajamentoPonderado >= EXCELENTE) score = 85 + Math.min(15, (engajamentoPonderado - EXCELENTE) * 2);
  else if (engajamentoPonderado >= BOM)       score = 60 + ((engajamentoPonderado - BOM)    / (EXCELENTE - BOM))    * 25;
  else if (engajamentoPonderado >= MEDIO)     score = 35 + ((engajamentoPonderado - MEDIO)  / (BOM - MEDIO))        * 25;
  else if (engajamentoPonderado >= FRACO)     score = 15 + ((engajamentoPonderado - FRACO)  / (MEDIO - FRACO))      * 20;
  else                                        score = (engajamentoPonderado / FRACO) * 15;

  return Math.round(Math.min(100, Math.max(0, score)));
}

/**
 * Calcula taxa de engajamento simples (para exibição)
 * @returns {number} Percentual com 2 casas decimais
 */
export function calcularEngajamento(metricas) {
  const { reach = 0, likes = 0, comments = 0, shares = 0, saved = 0 } = metricas;
  if (reach === 0) return 0;
  return parseFloat(((likes + comments + shares + saved) / reach * 100).toFixed(2));
}

// ─── ANÁLISE DE PADRÕES ──────────────────────────────────────────────────────

/**
 * Analisa o histórico de carrosseis e extrai padrões de performance
 * Usado pelo Agente 1 para calibrar as próximas sugestões
 * @param {Object[]} historico - Array de carrosseis do Sheets
 * @returns {Object} padroes
 */
export function analisarPadroes(historico) {
  const publicados = historico.filter(r =>
    r.status === 'PUBLICADO' && r.score_real && parseFloat(r.score_real) > 0
  );

  if (publicados.length === 0) {
    return {
      melhorTema:     null,
      melhorPublico:  null,
      melhorMacro:    null,
      topTemas:       [],
      temasEmAlta:    [],
      recentes:       historico.slice(-10),
      insights:       'Sem histórico suficiente ainda.',
    };
  }

  // Agrupa por tema_macro e calcula média de score_real
  const porMacro = {};
  publicados.forEach(r => {
    if (!porMacro[r.tema_macro]) porMacro[r.tema_macro] = [];
    porMacro[r.tema_macro].push(parseFloat(r.score_real));
  });

  const mediasPorMacro = Object.entries(porMacro).map(([macro, scores]) => ({
    macro,
    media: scores.reduce((a, b) => a + b, 0) / scores.length,
    count: scores.length,
  })).sort((a, b) => b.media - a.media);

  // Top performers (score_real > 70)
  const topPerformers = publicados
    .filter(r => parseFloat(r.score_real) >= 70)
    .sort((a, b) => parseFloat(b.score_real) - parseFloat(a.score_real));

  // Público que mais performa
  const porPublico = {};
  publicados.forEach(r => {
    if (!porPublico[r.publico_alvo]) porPublico[r.publico_alvo] = [];
    porPublico[r.publico_alvo].push(parseFloat(r.score_real));
  });
  const melhorPublico = Object.entries(porPublico)
    .map(([p, s]) => ({ publico: p, media: s.reduce((a, b) => a + b, 0) / s.length }))
    .sort((a, b) => b.media - a.media)[0]?.publico || 'professor';

  // Gera insights em linguagem natural
  const insights = gerarInsights(mediasPorMacro, topPerformers, melhorPublico);

  return {
    melhorMacro:    mediasPorMacro[0]?.macro || null,
    melhorPublico,
    topTemas:       topPerformers.slice(0, 5),
    temasEmAlta:    mediasPorMacro.slice(0, 3).map(m => m.macro),
    recentes:       historico.slice(-10),
    mediasPorMacro,
    insights,
  };
}

function gerarInsights(mediasPorMacro, topPerformers, melhorPublico) {
  const linhas = [];

  if (mediasPorMacro[0]) {
    linhas.push(`Tema macro com melhor performance: "${mediasPorMacro[0].macro}" (média ${mediasPorMacro[0].media.toFixed(0)}/100)`);
  }

  if (melhorPublico) {
    linhas.push(`Público que mais engaja: ${melhorPublico}`);
  }

  if (topPerformers[0]) {
    linhas.push(`Melhor carrossel: "${topPerformers[0].tema}" (score ${topPerformers[0].score_real})`);
  }

  if (topPerformers.length > 0) {
    const hooks = topPerformers.map(t => t.hook_slide1).filter(Boolean);
    const temPergunta = hooks.filter(h => h.includes('?')).length;
    if (temPergunta / hooks.length > 0.6) {
      linhas.push('Padrão: hooks com pergunta performam melhor nessa conta.');
    }
  }

  return linhas.join(' | ');
}
