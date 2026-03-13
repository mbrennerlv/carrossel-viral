/**
 * agents/agent1_research.mjs
 * Agente 1 — Research Agent
 * Gamefik Content Engine
 *
 * Roda diariamente às 08:00
 * Pesquisa tendências, gera 3 ideias de carrossel e salva no Sheets
 *
 * Execução manual: node agents/agent1_research.mjs
 */

import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import * as sheets from '../lib/sheets.mjs';
import * as score  from '../lib/viral_score.mjs';
import * as dedup  from '../lib/dedup.mjs';

// Configure proxy for sandboxed environments (must be before any API calls)
const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY;
if (proxyUrl) {
  const { ProxyAgent, setGlobalDispatcher } = await import('undici');
  setGlobalDispatcher(new ProxyAgent(proxyUrl));
  // Accept proxy's TLS interception certificate
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const dotenvResult = dotenv.config();

// Workaround: sandbox may clear certain keys from process.env,
// so read directly from the parsed dotenv result
const anthropicKey = dotenvResult.parsed?.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;
const claude = new Anthropic({ apiKey: anthropicKey });

// ─── FONTES DE PESQUISA ──────────────────────────────────────────────────────

const QUERIES_PESQUISA = [
  'tendências educação escolar Brasil 2026',
  'desengajamento alunos ensino fundamental médio pesquisa',
  'burnout professores Brasil 2026',
  'gamificação educação resultados comprovados',
  'tecnologia sala de aula escolas privadas',
  'inteligência artificial educação básica',
  'motivação alunos geração Z escola',
  'gestão escolar engajamento inovação',
];

// ─── GERADOR DE ID ────────────────────────────────────────────────────────────

// Contador em memória para evitar IDs duplicados em execuções rápidas
let _nextId = null;

async function gerarProximoID() {
  if (_nextId === null) {
    const todos = await sheets.getAll(sheets.SHEETS.CARROSSEIS);
    const numeros = todos
      .map(r => {
        // Formato: GAM-2026-005 → extrai apenas o número sequencial (3ª parte)
        const parts = (r.id || '').split('-');
        return parseInt(parts[2]);
      })
      .filter(n => !isNaN(n));
    _nextId = numeros.length > 0 ? Math.max(...numeros) + 1 : 1;
  }
  const id = `GAM-${new Date().getFullYear()}-${String(_nextId).padStart(3, '0')}`;
  _nextId++;
  return id;
}

// ─── RETRY HELPER ───────────────────────────────────────────────────────────

async function withRetry(fn, { maxRetries = 3, label = 'API call' } = {}) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const isRateLimit = err.status === 429 || err.message?.includes('rate_limit');
      if (isRateLimit && attempt < maxRetries) {
        // Extract retry-after header or use exponential backoff
        const waitSec = Math.min(60 * attempt, 180);
        console.log(`[agent1] ⏳ Rate limit no "${label}" (tentativa ${attempt}/${maxRetries}). Aguardando ${waitSec}s...`);
        await new Promise(r => setTimeout(r, waitSec * 1000));
      } else {
        throw err;
      }
    }
  }
}

// ─── PESQUISA DE TENDÊNCIAS ──────────────────────────────────────────────────

async function pesquisarTendencias() {
  console.log('[agent1] Pesquisando tendências educacionais...');

  // Usa Claude com WebSearch para buscar tendências reais
  const prompt = `Você é um pesquisador especializado em educação brasileira.

Pesquise as TENDÊNCIAS MAIS RELEVANTES e RECENTES sobre:
1. Desafios de engajamento escolar no Brasil (2025-2026)
2. Burnout de professores e soluções inovadoras
3. Impacto de tecnologia e redes sociais no aprendizado
4. Resultados de gamificação em escolas
5. Pesquisas sobre motivação de alunos da geração Z

Para cada tendência encontrada, extraia:
- O insight principal em uma frase
- Um dado ou estatística marcante (se houver)
- A fonte

Retorne um resumo estruturado das 5 tendências mais relevantes para criar conteúdo viral para educadores brasileiros.`;

  const response = await withRetry(() => claude.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1500,
    tools: [{
      type: 'web_search_20250305',
      name: 'web_search',
    }],
    messages: [{ role: 'user', content: prompt }],
  }), { label: 'pesquisarTendencias' });

  // Extrai texto da resposta
  const texto = response.content
    .filter(b => b.type === 'text')
    .map(b => b.text)
    .join('\n');

  console.log('[agent1] Tendências coletadas.');
  return texto;
}

// ─── GERAÇÃO DE IDEIAS ───────────────────────────────────────────────────────

async function gerarIdeias(tendencias, padroes, temasRecentes, blacklist, config) {
  console.log('[agent1] Gerando ideias de carrosséis...');

  const quantidade = parseInt(config.MAX_IDEAS_GENERATED || 3);

  // Formata contexto de temas já feitos (apenas os 5 mais recentes para economizar tokens)
  const temasFeitos = temasRecentes
    .slice(-5)
    .map(t => `- ${t.tema} (${t.tema_macro})`)
    .join('\n') || 'Nenhum ainda.';

  // Formata padrões de performance
  const padroesTexto = padroes.insights
    ? `PADRÕES QUE PERFORMAM MELHOR:\n${padroes.insights}`
    : 'Sem histórico de performance ainda — foque em temas com alto potencial de engajamento.';

  // Formata blacklist
  const blacklistTexto = blacklist.length > 0
    ? blacklist.map(b => `- ${b.tema} (${b.tema_macro}): ${b.motivo}`).join('\n')
    : 'Nenhum tema na blacklist ainda.';

  // Calcula quais tema_macro estão bloqueados por tempo e quais estão disponíveis
  const todasMacros = ['engajamento', 'gamificação', 'IA na educação', 'disciplina', 'motivação', 'ed. financeira', 'protagonismo', 'case'];
  const macrosBloqueadas = [];
  const macrosDisponiveis = [];

  for (const macro of todasMacros) {
    const resultado = dedup.verificarIntervaloTempo(macro, temasRecentes, config);
    if (resultado.permitido) {
      macrosDisponiveis.push(macro);
    } else {
      macrosBloqueadas.push(`${macro} (bloqueado por mais ${resultado.diasRestantes} dias)`);
    }
  }

  console.log(`[agent1] Macros disponíveis: ${macrosDisponiveis.join(', ') || 'NENHUMA'}`);
  console.log(`[agent1] Macros bloqueadas: ${macrosBloqueadas.join(', ') || 'nenhuma'}`);

  // Build the available/blocked macro sections for the prompt
  const macroDisponiveisTexto = macrosDisponiveis.length > 0
    ? macrosDisponiveis.join(', ')
    : 'ATENÇÃO: todas as macros estão temporariamente bloqueadas. Use variações criativas.';
  const macroBloqueadasTexto = macrosBloqueadas.join(', ') || 'nenhuma';

  const prompt = `Você é um especialista em conteúdo viral para educadores brasileiros.
A Gamefik é uma plataforma de gamificação escolar com IA que atende 600 escolas e 100.000 alunos.
Diferenciais: gamificação + IA + gift cards reais (Nike, Netflix, McDonald's, Roblox...).
Público-alvo: professores e gestores de escolas privadas K-12.

TENDÊNCIAS PESQUISADAS HOJE:
${tendencias}

${padroesTexto}

TEMAS JÁ CRIADOS RECENTEMENTE (NÃO REPETIR):
${temasFeitos}

TEMAS BLOQUEADOS (NUNCA SUGERIR):
${blacklistTexto}

⚠️ CATEGORIAS MACRO DISPONÍVEIS (USE SOMENTE ESTAS):
${macroDisponiveisTexto}

❌ CATEGORIAS MACRO TEMPORARIAMENTE BLOQUEADAS (NÃO USE):
${macroBloqueadasTexto}

TAREFA:
Gere ${quantidade} ideias DIFERENTES e ORIGINAIS de carrosseis virais para Instagram/LinkedIn.
Cada carrossel deve seguir o arco: Hook → Problema → Revelação → Dado → Solução Gamefik → CTA.
IMPORTANTE: Use SOMENTE as categorias macro disponíveis listadas acima. Se usar uma categoria bloqueada, a ideia será descartada.

REGRAS:
- Cada ideia deve abordar um ângulo diferente
- O hook deve parar o scroll em 0,3 segundos
- O Slide 5 sempre conecta com a solução Gamefik de forma natural (não forçada)
- Priorize temas que geram salvamentos e comentários
- Varie o público: misture posts para professores e para gestores
- Use dados reais de pesquisas quando possível
- Use SOMENTE tema_macro das categorias DISPONÍVEIS acima

Para cada ideia, retorne EXATAMENTE neste formato JSON:
{
  "tema": "título curto do tema",
  "tema_macro": "engajamento|gamificação|IA na educação|disciplina|motivação|ed. financeira|protagonismo|case",
  "ideia_central": "uma frase que resume o insight principal",
  "dor_educacional": "a dor específica que o educador reconhece em si mesmo",
  "publico_alvo": "professor|gestor|escola",
  "objetivo_conteudo": "awareness|educacional|conversão|engajamento",
  "hook_slide1": "frase exata do título do Slide 1 — deve ser provocadora",
  "slide1_resumo": "resumo do que aparece na capa (hook + dado de impacto)",
  "slide2_resumo": "o problema específico que o educador reconhece",
  "slide3_resumo": "4 insights/revelações que explicam a causa do problema",
  "slide4_resumo": "dado ou pesquisa que ancora a narrativa",
  "slide5_resumo": "como a Gamefik resolve especificamente esse problema",
  "slide6_resumo": "frase para salvar + pergunta de engajamento",
  "cta_final": "call-to-action do carrossel",
  "dor_score": 0-10,
  "hook_score": 0-10,
  "fonte_pesquisa": "fonte do dado principal se houver"
}

Retorne um array JSON com ${quantidade} objetos. Apenas o JSON, sem texto antes ou depois.`;

  const response = await withRetry(() => claude.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 6000,  // aumentado para evitar truncamento do JSON
    messages: [{ role: 'user', content: prompt }],
  }), { label: 'gerarIdeias' });

  // Remove bloco markdown se presente (```json ... ```)
  let texto = response.content[0].text.trim();
  texto = texto.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '');

  // Extrai o JSON da resposta
  const jsonMatch = texto.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Claude não retornou JSON válido: ' + texto.slice(0, 300));
  }

  let ideias;
  try {
    ideias = JSON.parse(jsonMatch[0]);
  } catch (parseErr) {
    throw new Error(`JSON inválido (${parseErr.message}): ${jsonMatch[0].slice(0, 300)}`);
  }
  console.log(`[agent1] ${ideias.length} ideias geradas.`);
  return ideias;
}

// ─── EXECUÇÃO PRINCIPAL ──────────────────────────────────────────────────────

async function run() {
  const inicio = Date.now();
  console.log(`\n${'='.repeat(50)}`);
  console.log(`[agent1] Iniciando — ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    // 1. Carregar contexto do Sheets
    console.log('[agent1] Carregando contexto do Sheets...');
    const [historico, blacklist, hashesExistentes, config] = await Promise.all([
      sheets.getAll(sheets.SHEETS.CARROSSEIS),
      sheets.getBlacklist(),
      sheets.getRecentHashes(90),
      sheets.getConfig(),
    ]);

    const quantidadeDiaria = parseInt(config.DAILY_CAROUSELS || 3);
    console.log(`[agent1] Histórico: ${historico.length} carrosseis | Meta: ${quantidadeDiaria} hoje`);

    // 2. Analisar padrões de performance
    const padroes = score.analisarPadroes(historico);
    if (padroes.insights) {
      console.log(`[agent1] Padrões: ${padroes.insights}`);
    }

    // 3. Pesquisar tendências
    const tendencias = await pesquisarTendencias();
    const tendenciasTruncadas = tendencias.slice(0, 2000);

    // Pausa para reset do rate limit entre as duas chamadas à API
    console.log('[agent1] Aguardando 65s para reset do rate limit...');
    await new Promise(r => setTimeout(r, 65000));

    // 4. Gerar ideias
    const ideiasBrutas = await gerarIdeias(
      tendenciasTruncadas, padroes, historico, blacklist, config
    );

    // Debug: mostra campos da primeira ideia para validar estrutura do JSON
    if (ideiasBrutas.length > 0) {
      const primeira = ideiasBrutas[0];
      console.log(`[agent1] Campos recebidos: ${Object.keys(primeira).join(', ')}`);
      console.log(`[agent1] hook_slide1: "${primeira.hook_slide1?.slice(0, 60)}"`);
    }

    // 5. Calcular score e filtrar duplicatas
    const ideiasComScore = ideiasBrutas.map(ideia => ({
      ...ideia,
      score_viralidade: score.calcularScoreEstimado(ideia, padroes, config),
      embedding_hash:   dedup.gerarHash(ideia),
    }));

    const ideiasValidas = dedup.filtrarIdeias(
      ideiasComScore, historico, hashesExistentes, blacklist, config
    );

    if (ideiasValidas.length === 0) {
      console.warn('[agent1] AVISO: Nenhuma ideia válida após filtragem. Verifique blacklist e intervalos.');
      await sheets.log('research', 'WARN', 'Nenhuma ideia válida após filtragem anti-duplicata', Date.now() - inicio);
      return;
    }

    // 6. Selecionar top N pelo score
    const selecionadas = ideiasValidas
      .sort((a, b) => b.score_viralidade - a.score_viralidade)
      .slice(0, quantidadeDiaria);

    console.log(`[agent1] ${selecionadas.length} ideias selecionadas para salvar.`);

    // 7. Salvar no Sheets
    const idsSalvos = [];
    for (const ideia of selecionadas) {
      const id = await gerarProximoID();
      // Pequena pausa para evitar IDs duplicados em execuções rápidas
      await new Promise(r => setTimeout(r, 500));

      const linha = {
        id,
        created_at:       new Date().toISOString().replace('T', ' ').slice(0, 19),
        tema:             ideia.tema,
        tema_macro:       ideia.tema_macro,
        ideia_central:    ideia.ideia_central,
        dor_educacional:  ideia.dor_educacional,
        publico_alvo:     ideia.publico_alvo,
        objetivo_conteudo: ideia.objetivo_conteudo,
        hook_slide1:      ideia.hook_slide1,
        slide1_resumo:    ideia.slide1_resumo,
        slide2_resumo:    ideia.slide2_resumo,
        slide3_resumo:    ideia.slide3_resumo,
        slide4_resumo:    ideia.slide4_resumo,
        slide5_resumo:    ideia.slide5_resumo,
        slide6_resumo:    ideia.slide6_resumo,
        cta_final:        ideia.cta_final,
        legenda:          '',
        hashtags:         '',
        status:           'AGUARDANDO_APROVACAO',
        aprovado_em:      '',
        reprovado_motivo: '',
        publicado_em:     '',
        post_link:        '',
        post_id:          '',
        imagens_path:     '',
        fonte_pesquisa:   ideia.fonte_pesquisa || '',
        views:            '',
        alcance:          '',
        likes:            '',
        comentarios:      '',
        shares:           '',
        salvamentos:      '',
        metricas_em:      '',
        score_viralidade: ideia.score_viralidade,
        score_real:       '',
        score_engajamento:'',
        embedding_hash:   ideia.embedding_hash,
        similar_ids:      '',
        aprendizados:     '',
        tags_extras:      '',
      };

      await sheets.append(sheets.SHEETS.CARROSSEIS, linha);
      idsSalvos.push(id);

      console.log(`[agent1] ✅ Salvo: ${id} — "${ideia.tema}" (score: ${ideia.score_viralidade})`);
    }

    // 8. Registrar no log
    const duracao = Date.now() - inicio;
    await sheets.log(
      'research',
      'OK',
      `${idsSalvos.length} ideias geradas e salvas`,
      duracao,
      idsSalvos
    );

    console.log(`\n[agent1] ✅ Concluído em ${Math.round(duracao / 1000)}s`);
    console.log(`[agent1] IDs salvos: ${idsSalvos.join(', ')}`);
    console.log('='.repeat(50) + '\n');

  } catch (err) {
    console.error('[agent1] ❌ Erro:', err.message);
    await sheets.log('research', 'ERROR', err.message, Date.now() - inicio);
    process.exit(1);
  }
}

run();
