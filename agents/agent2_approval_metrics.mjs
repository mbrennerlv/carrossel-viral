/**
 * agents/agent2_approval_metrics.mjs
 * Agente 2 — Approval & Metrics Agent
 * Gamefik Content Engine
 *
 * Roda a cada 3 horas
 * 1) Envia carrosseis pendentes para aprovação via Telegram
 * 2) Processa comandos /aprovar e /reprovar do Marcelo
 * 3) Atualiza métricas dos posts publicados via Meta Graph API
 *
 * Execução manual: node agents/agent2_approval_metrics.mjs
 */

import dotenv from 'dotenv';
import * as sheets   from '../lib/sheets.mjs';
import * as notifier from '../lib/notifier.mjs';
import * as scoreLib from '../lib/viral_score.mjs';

dotenv.config();

const META_TOKEN        = process.env.META_ACCESS_TOKEN;
const META_INSTAGRAM_ID = process.env.META_INSTAGRAM_ID;

// ─── MÓDULO 1: APROVAÇÃO ─────────────────────────────────────────────────────

// Tempo máximo esperando respostas após enviar notificações (3 minutos)
const POLLING_TIMEOUT_MS  = 3 * 60 * 1000;
const POLLING_INTERVAL_MS = 15 * 1000; // checa a cada 15 segundos

async function processarAprovacoes() {
  console.log('[agent2] Verificando carrosseis aguardando aprovação...');

  // 1. Processar comandos já enviados antes de qualquer coisa
  //    (captura clicks de botão de execuções anteriores)
  const resultadosIniciais = await notifier.processCommands();
  const processadosIniciais = resultadosIniciais.filter(r => r?.ok).length;
  if (processadosIniciais > 0) {
    console.log(`[agent2] ${processadosIniciais} aprovação(ões) pendente(s) processada(s).`);
  }

  // 2. Buscar pendentes após processar comandos anteriores
  const pendentes = await sheets.filter(
    sheets.SHEETS.CARROSSEIS,
    { status: 'AGUARDANDO_APROVACAO' }
  );

  if (pendentes.length === 0) {
    console.log('[agent2] Nenhum carrossel aguardando aprovação.');
    return 0;
  }

  console.log(`[agent2] ${pendentes.length} carrossel(is) pendente(s).`);

  // 3. Enviar notificações para pendentes recentes (últimos 2 dias)
  let enviados = 0;
  for (const carrossel of pendentes) {
    const criacao  = carrossel.created_at?.slice(0, 10);
    const diasAtras = Math.floor((Date.now() - new Date(criacao)) / (1000 * 60 * 60 * 24));
    if (diasAtras <= 2) {
      await notifier.sendApprovalRequest(carrossel);
      enviados++;
      await new Promise(r => setTimeout(r, 1500));
    }
  }

  if (enviados > 0) {
    console.log(`[agent2] ${enviados} notificação(ões) enviada(s). Aguardando respostas por ${POLLING_TIMEOUT_MS / 60000} minutos...`);
  }

  // 4. Loop de polling — aguarda respostas por até POLLING_TIMEOUT_MS
  const deadline   = Date.now() + POLLING_TIMEOUT_MS;
  let totalRespondidos = 0;

  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, POLLING_INTERVAL_MS));

    const resultados  = await notifier.processCommands();
    const respondidos = resultados.filter(r => r?.ok).length;
    totalRespondidos += respondidos;

    if (respondidos > 0) {
      console.log(`[agent2] ${respondidos} resposta(s) processada(s). Total: ${totalRespondidos}`);
    }

    // Verifica quantos ainda estão pendentes
    const aindaPendentes = await sheets.filter(
      sheets.SHEETS.CARROSSEIS,
      { status: 'AGUARDANDO_APROVACAO' }
    );

    if (aindaPendentes.length === 0) {
      console.log('[agent2] ✅ Todos os carrosseis foram respondidos.');
      return 0;
    }

    const segundosRestantes = Math.round((deadline - Date.now()) / 1000);
    console.log(`[agent2] ${aindaPendentes.length} pendente(s). Verificando novamente em ${POLLING_INTERVAL_MS / 1000}s... (${segundosRestantes}s restantes)`);
  }

  // 5. Timeout — avisa no Telegram que ainda há pendentes
  const aindaPendentes = await sheets.filter(
    sheets.SHEETS.CARROSSEIS,
    { status: 'AGUARDANDO_APROVACAO' }
  );

  if (aindaPendentes.length > 0) {
    console.log(`[agent2] ⏳ Timeout. ${aindaPendentes.length} carrossel(is) ainda pendente(s).`);
    await notifier.send(
      `⏳ *${aindaPendentes.length} carrossel(is) ainda aguardam aprovação.*\n\n` +
      `Seus clicks nos botões ficam salvos — basta rodar o agente novamente para processar.\n\n` +
      `_O sistema verificará automaticamente no próximo ciclo._`
    );
  }

  return aindaPendentes.length;
}

// ─── MÓDULO 2: MÉTRICAS ──────────────────────────────────────────────────────

async function atualizarMetricas() {
  if (!META_TOKEN || !META_INSTAGRAM_ID) {
    console.log('[agent2] META_ACCESS_TOKEN ou META_INSTAGRAM_ID não configurados. Pulando métricas.');
    return 0;
  }

  console.log('[agent2] Atualizando métricas dos posts publicados...');

  // Buscar posts publicados
  const publicados = await sheets.filter(
    sheets.SHEETS.CARROSSEIS,
    { status: 'PUBLICADO' }
  );

  if (publicados.length === 0) {
    console.log('[agent2] Nenhum post publicado para atualizar.');
    return 0;
  }

  // Filtrar apenas posts dos últimos 30 dias com post_id
  const config = await sheets.getConfig();
  const janela = parseInt(config.METRICS_WINDOW_DAYS || 30);
  const limite = Date.now() - janela * 24 * 60 * 60 * 1000;

  const recentes = publicados.filter(p => {
    if (!p.post_id || !p.publicado_em) return false;
    return new Date(p.publicado_em) > limite;
  });

  console.log(`[agent2] ${recentes.length} post(s) para atualizar métricas.`);

  let atualizados = 0;

  for (const post of recentes) {
    try {
      const metricas = await buscarMetricasMeta(post.post_id);
      if (!metricas) continue;

      const scoreReal       = scoreLib.calcularScoreReal(metricas);
      const scoreEngajamento = scoreLib.calcularEngajamento(metricas);
      const aprendizado      = gerarAprendizado(post, metricas, scoreReal);

      await sheets.update(sheets.SHEETS.CARROSSEIS, post.id, {
        views:             metricas.impressions  || '',
        alcance:           metricas.reach        || '',
        likes:             metricas.likes        || '',
        comentarios:       metricas.comments     || '',
        shares:            metricas.shares       || '',
        salvamentos:       metricas.saved        || '',
        score_real:        scoreReal,
        score_engajamento: scoreEngajamento,
        aprendizados:      aprendizado,
        metricas_em:       new Date().toISOString().replace('T', ' ').slice(0, 19),
      });

      // Adiciona ao top_performers se score alto
      const learnThreshold = parseInt(config.LEARN_THRESHOLD || 70);
      if (scoreReal >= learnThreshold) {
        await garantirTopPerformer(post, metricas, scoreReal);
      }

      atualizados++;
      console.log(`[agent2] ✅ Métricas: ${post.id} | Score real: ${scoreReal} | Eng: ${scoreEngajamento}%`);

    } catch (err) {
      console.warn(`[agent2] Aviso ao buscar métricas de ${post.id}: ${err.message}`);
    }

    // Rate limit gentil
    await new Promise(r => setTimeout(r, 500));
  }

  return atualizados;
}

// ─── META GRAPH API ──────────────────────────────────────────────────────────

async function buscarMetricasMeta(postId) {
  const fields = 'impressions,reach,like_count,comments_count,shares,saved';
  const url = `https://graph.facebook.com/v18.0/${postId}/insights?metric=${fields}&access_token=${META_TOKEN}`;

  const res  = await fetch(url);
  const data = await res.json();

  if (!data.data) {
    // Tenta endpoint alternativo para carrosseis
    return await buscarMetricasAlternativo(postId);
  }

  // Mapeia os dados da API para nosso formato
  const metricas = {};
  data.data.forEach(item => {
    metricas[item.name] = item.values?.[0]?.value || 0;
  });

  return {
    impressions: metricas.impressions       || 0,
    reach:       metricas.reach             || 0,
    likes:       metricas.like_count        || 0,
    comments:    metricas.comments_count    || 0,
    shares:      metricas.shares            || 0,
    saved:       metricas.saved             || 0,
  };
}

async function buscarMetricasAlternativo(postId) {
  // Endpoint para métricas básicas do media object
  const url = `https://graph.facebook.com/v18.0/${postId}?fields=like_count,comments_count,media_type&access_token=${META_TOKEN}`;

  const res  = await fetch(url);
  const data = await res.json();

  if (data.error) {
    console.warn(`[agent2] Meta API erro: ${data.error.message}`);
    return null;
  }

  return {
    impressions: 0,
    reach:       0,
    likes:       data.like_count     || 0,
    comments:    data.comments_count || 0,
    shares:      0,
    saved:       0,
  };
}

// ─── APRENDIZADO AUTOMÁTICO ──────────────────────────────────────────────────

function gerarAprendizado(post, metricas, scoreReal) {
  const insights = [];

  const engajamento = scoreLib.calcularEngajamento(metricas);

  if (scoreReal >= 80) {
    insights.push(`Post de alto desempenho (score ${scoreReal}). Tema "${post.tema_macro}" para ${post.publico_alvo} — replicar ângulo.`);
  }

  if (metricas.saved > metricas.likes * 0.3) {
    insights.push(`Alto índice de salvamentos (${metricas.saved} saves vs ${metricas.likes} likes) — conteúdo de alto valor percebido.`);
  }

  if (metricas.shares > metricas.likes * 0.2) {
    insights.push(`Alto índice de compartilhamentos — hook "${post.hook_slide1?.slice(0, 50)}" gerou compartilhamento orgânico.`);
  }

  if (metricas.comments > 20) {
    insights.push(`Alta taxa de comentários (${metricas.comments}) — pergunta de engajamento no Slide 6 funcionou bem.`);
  }

  if (engajamento < 2) {
    insights.push(`Baixo engajamento (${engajamento}%). Tema "${post.tema}" pode não ressoar com o público.`);
  }

  return insights.join(' | ') || `Engajamento: ${engajamento}% | Score: ${scoreReal}/100`;
}

async function garantirTopPerformer(post, metricas, scoreReal) {
  // Verifica se já está no top_performers
  const tops = await sheets.getAll(sheets.SHEETS.TOP);
  const jaExiste = tops.some(t => t.id === post.id);

  if (!jaExiste) {
    await sheets.append(sheets.SHEETS.TOP, {
      id:           post.id,
      tema:         post.tema,
      tema_macro:   post.tema_macro,
      publico:      post.publico_alvo,
      hook_slide1:  post.hook_slide1,
      score_real:   scoreReal,
      score_eng:    scoreLib.calcularEngajamento(metricas),
      views:        metricas.impressions,
      salvamentos:  metricas.saved,
      shares:       metricas.shares,
      aprendizados: post.aprendizados || '',
      publicado_em: post.publicado_em,
    });
    console.log(`[agent2] ⭐ ${post.id} adicionado ao top_performers (score ${scoreReal})`);
  }
}

// ─── EXECUÇÃO PRINCIPAL ──────────────────────────────────────────────────────

async function run() {
  const inicio = Date.now();
  console.log(`\n${'='.repeat(50)}`);
  console.log(`[agent2] Iniciando — ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    // Módulo 1: Aprovações
    const pendentes = await processarAprovacoes();

    // Módulo 2: Métricas
    const atualizados = await atualizarMetricas();

    const duracao = Date.now() - inicio;
    const detalhe = `Aprovações pendentes: ${pendentes} | Métricas atualizadas: ${atualizados}`;

    await sheets.log('approval', 'OK', detalhe, duracao);

    console.log(`\n[agent2] ✅ Concluído em ${Math.round(duracao / 1000)}s`);
    console.log(`[agent2] ${detalhe}`);
    console.log('='.repeat(50) + '\n');

  } catch (err) {
    console.error('[agent2] ❌ Erro:', err.message);
    await sheets.log('approval', 'ERROR', err.message, Date.now() - inicio);
    process.exit(1);
  }
}

run();
