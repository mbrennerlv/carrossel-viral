/**
 * agents/agent1_dry_run.mjs
 * Dry run do Agente 1 — sem Google Sheets
 * Testa o pipeline completo de IA (pesquisa + geração de ideias)
 * Salva resultado em output/agent1_dry_run_YYYY-MM-DD.json
 */

import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as score from '../lib/viral_score.mjs';
import * as dedup from '../lib/dedup.mjs';
import nodeFetch from '../node_modules/node-fetch/src/index.js';
import { HttpsProxyAgent } from '../node_modules/https-proxy-agent/dist/index.js';

dotenv.config({ path: new URL('../.env', import.meta.url).pathname });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '..', 'output');

// ─── PROXY COM CA CERT DO COWORK ─────────────────────────────────────────────
// O sandbox do Cowork usa um proxy MITM com cert próprio.
// NODE_EXTRA_CA_CERTS adiciona o cert ao trust store do Node.
const PROXY_CA = '/usr/local/share/ca-certificates/mitm-proxy-ca.crt';
if (fs.existsSync(PROXY_CA) && !process.env.NODE_EXTRA_CA_CERTS) {
  process.env.NODE_EXTRA_CA_CERTS = PROXY_CA;
}

const PROXY_URL  = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || null;
const proxyAgent = PROXY_URL ? new HttpsProxyAgent(PROXY_URL) : undefined;

// fetch customizado que usa node-fetch + proxy (quando disponível)
const proxiedFetch = (url, opts = {}) =>
  nodeFetch(url, { ...opts, ...(proxyAgent ? { agent: proxyAgent } : {}) });

const claude = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  fetch: proxiedFetch,
});

// ─── MOCKS DO GOOGLE SHEETS ──────────────────────────────────────────────────
// Substitui a leitura/escrita do Sheets por dados locais vazios

const sheetsMock = {
  SHEETS: {
    CARROSSEIS: 'carrosseis',
    BLACKLIST: 'temas_blacklist',
    CONFIG: 'config',
    LOGS: 'logs',
  },
  getAll: async () => [],                          // histórico vazio
  getBlacklist: async () => [],                    // sem blacklist
  getRecentHashes: async () => [],                 // sem hashes anteriores
  getConfig: async () => ({                        // config padrão
    MAX_IDEAS_GENERATED: '3',
    DAILY_CAROUSELS: '3',
    MIN_INTERVAL_DAYS: '7',
    MAX_DEDUP_SIMILARITY: '0.75',
  }),
  append: async (sheet, linha) => {               // salva localmente
    console.log(`[dry-run] Sheets.append simulado → ID: ${linha.id}`);
    return { success: true };
  },
  log: async (tipo, status, msg, duracao) => {    // log local
    console.log(`[dry-run] Sheets.log: [${status}] ${msg} (${Math.round(duracao/1000)}s)`);
  },
};

// ─── GERADOR DE ID LOCAL ─────────────────────────────────────────────────────

let _nextId = 1;
async function gerarProximoID() {
  const id = `GAM-${new Date().getFullYear()}-${String(_nextId).padStart(3, '0')}`;
  _nextId++;
  return id;
}

// ─── PESQUISA DE TENDÊNCIAS ──────────────────────────────────────────────────

async function pesquisarTendencias() {
  console.log('[agent1] Pesquisando tendências educacionais via web_search...');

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

  const response = await claude.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1500,
    tools: [{
      type: 'web_search_20250305',
      name: 'web_search',
    }],
    messages: [{ role: 'user', content: prompt }],
  });

  const texto = response.content
    .filter(b => b.type === 'text')
    .map(b => b.text)
    .join('\n');

  console.log('[agent1] Tendências coletadas.');
  return texto;
}

// ─── GERAÇÃO DE IDEIAS ───────────────────────────────────────────────────────

async function gerarIdeias(tendencias, padroes, config) {
  console.log('[agent1] Gerando ideias de carrosseis...');

  const quantidade = parseInt(config.MAX_IDEAS_GENERATED || 3);
  const tendenciasTruncadas = tendencias.slice(0, 2000);

  const prompt = `Você é um especialista em conteúdo viral para educadores brasileiros.
A Gamefik é uma plataforma de gamificação escolar com IA que atende 600 escolas e 100.000 alunos.
Diferenciais: gamificação + IA + gift cards reais (Nike, Netflix, McDonald's, Roblox...).
Público-alvo: professores e gestores de escolas privadas K-12.

TENDÊNCIAS PESQUISADAS HOJE:
${tendenciasTruncadas}

TEMAS JÁ CRIADOS RECENTEMENTE (NÃO REPETIR):
Nenhum ainda.

TEMAS BLOQUEADOS (NUNCA SUGERIR):
Nenhum na blacklist.

TAREFA:
Gere ${quantidade} ideias DIFERENTES e ORIGINAIS de carrosseis virais para Instagram/LinkedIn.
Cada carrossel deve seguir o arco: Hook → Problema → Revelação → Dado → Solução Gamefik → CTA.

REGRAS:
- Cada ideia deve abordar um ângulo diferente
- O hook deve parar o scroll em 0,3 segundos
- O Slide 5 sempre conecta com a solução Gamefik de forma natural (não forçada)
- Priorize temas que geram salvamentos e comentários
- Varie o público: misture posts para professores e para gestores
- Use dados reais de pesquisas quando possível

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

  const response = await claude.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 6000,
    messages: [{ role: 'user', content: prompt }],
  });

  let texto = response.content[0].text.trim();
  texto = texto.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '');

  const jsonMatch = texto.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Claude não retornou JSON válido: ' + texto.slice(0, 300));
  }

  const ideias = JSON.parse(jsonMatch[0]);
  console.log(`[agent1] ${ideias.length} ideias geradas.`);
  return ideias;
}

// ─── EXECUÇÃO PRINCIPAL ──────────────────────────────────────────────────────

async function run() {
  const inicio = Date.now();
  console.log(`\n${'='.repeat(50)}`);
  console.log(`[agent1] DRY RUN — ${new Date().toISOString()}`);
  console.log('[agent1] (Google Sheets substituído por mocks locais)');
  console.log('='.repeat(50));

  try {
    // 1. Carregar contexto mockado
    const [historico, blacklist, hashesExistentes, config] = await Promise.all([
      sheetsMock.getAll(),
      sheetsMock.getBlacklist(),
      sheetsMock.getRecentHashes(90),
      sheetsMock.getConfig(),
    ]);
    console.log(`[agent1] Contexto carregado (mock): ${historico.length} histórico, ${blacklist.length} blacklist`);

    // 2. Padrões de performance
    const padroes = score.analisarPadroes(historico);

    // 3. Pesquisar tendências
    const tendencias = await pesquisarTendencias();

    // 4. Gerar ideias (sem o wait de 65s do rate limit — dry run é rápido)
    const ideiasBrutas = await gerarIdeias(tendencias, padroes, config);

    // 5. Score e dedup
    const ideiasComScore = ideiasBrutas.map(ideia => ({
      ...ideia,
      score_viralidade: score.calcularScoreEstimado(ideia, padroes, config),
      embedding_hash: dedup.gerarHash(ideia),
    }));

    const ideiasValidas = dedup.filtrarIdeias(
      ideiasComScore, historico, hashesExistentes, blacklist, config
    );

    const selecionadas = ideiasValidas
      .sort((a, b) => b.score_viralidade - a.score_viralidade)
      .slice(0, parseInt(config.DAILY_CAROUSELS || 3));

    // 6. Montar linhas completas
    const resultado = [];
    for (const ideia of selecionadas) {
      const id = await gerarProximoID();
      const linha = {
        id,
        created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
        status: 'AGUARDANDO_APROVACAO',
        ...ideia,
      };
      resultado.push(linha);
      console.log(`[agent1] ✅ Ideia: ${id} — "${ideia.tema}" (score: ${ideia.score_viralidade})`);
    }

    // 7. Salvar JSON local
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    const outFile = path.join(OUTPUT_DIR, `agent1_dry_run_${new Date().toISOString().slice(0,10)}.json`);
    fs.writeFileSync(outFile, JSON.stringify({ run_at: new Date().toISOString(), ideias: resultado }, null, 2));

    const duracao = Date.now() - inicio;
    console.log(`\n[agent1] ✅ DRY RUN concluído em ${Math.round(duracao / 1000)}s`);
    console.log(`[agent1] Output salvo em: ${outFile}`);
    console.log('='.repeat(50) + '\n');

    // 8. Exibe resumo no terminal
    console.log('─── RESUMO DAS IDEIAS GERADAS ───────────────────');
    resultado.forEach((r, i) => {
      console.log(`\n[${i+1}] ${r.id} — ${r.tema}`);
      console.log(`     Público: ${r.publico_alvo} | Macro: ${r.tema_macro}`);
      console.log(`     Hook: "${r.hook_slide1}"`);
      console.log(`     Score: ${r.score_viralidade} | Dor: ${r.dor_score}/10 | Hook: ${r.hook_score}/10`);
    });
    console.log('\n' + '─'.repeat(50));

  } catch (err) {
    console.error('[agent1] ❌ Erro:', err.message);
    if (err.stack) console.error(err.stack);
    process.exit(1);
  }
}

run();
