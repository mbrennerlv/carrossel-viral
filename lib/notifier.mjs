/**
 * lib/notifier.mjs
 * Notificações via Telegram para aprovação de carrosseis
 * Gamefik Content Engine
 *
 * Comandos suportados:
 *   /aprovar GAM-2026-001
 *   /reprovar GAM-2026-001 motivo opcional
 *   /status
 *   /metricas
 */

import dotenv from 'dotenv';
import * as sheets from './sheets.mjs';

dotenv.config();

const TOKEN   = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const BASE    = `https://api.telegram.org/bot${TOKEN}`;

// ─── ENVIO DE MENSAGENS ──────────────────────────────────────────────────────

/**
 * Envia mensagem de texto para o Marcelo
 * @param {string} text - Suporta Markdown simples (*bold*, _italic_)
 */
export async function send(text) {
  const res = await fetch(`${BASE}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id:    CHAT_ID,
      text:       text,
      parse_mode: 'Markdown',
    }),
  });
  const data = await res.json();
  if (!data.ok) console.error('[notifier] Erro ao enviar mensagem:', data);
  return data;
}

/**
 * Envia mensagem sem formatação Markdown.
 * Use para mensagens com caracteres especiais (erros, JSON, URLs com _ etc.)
 */
export async function sendPlain(text) {
  const res = await fetch(`${BASE}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text:    text,
    }),
  });
  const data = await res.json();
  if (!data.ok) console.error('[notifier] Erro ao enviar mensagem plain:', data);
  return data;
}

/**
 * Formata e envia uma ideia de carrossel para aprovação
 * Usa botões inline para que o ID seja enviado automaticamente ao apertar
 * @param {Object} carrossel - Linha do Sheets
 */
export async function sendApprovalRequest(carrossel) {
  const score = carrossel.score_viralidade
    ? `\n📊 *Score estimado:* ${carrossel.score_viralidade}/100`
    : '';

  const msg =
`🎯 *NOVO CARROSSEL — ${carrossel.id}*
━━━━━━━━━━━━━━━━━━━━━
*TEMA:* ${carrossel.tema}
*PÚBLICO:* ${carrossel.publico_alvo} | *OBJETIVO:* ${carrossel.objetivo_conteudo}
*IDEIA:* ${carrossel.ideia_central}

*🪝 HOOK (Slide 1):*
_${carrossel.hook_slide1}_

*📋 SLIDES:*
1️⃣ ${carrossel.slide1_resumo}
2️⃣ ${carrossel.slide2_resumo}
3️⃣ ${carrossel.slide3_resumo}
4️⃣ ${carrossel.slide4_resumo}
5️⃣ ${carrossel.slide5_resumo}
6️⃣ ${carrossel.slide6_resumo}

*CTA:* ${carrossel.cta_final}${score}
━━━━━━━━━━━━━━━━━━━━━`;

  const res = await fetch(`${BASE}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id:    CHAT_ID,
      text:       msg,
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Aprovar', callback_data: `aprovar:${carrossel.id}` },
          { text: '❌ Reprovar', callback_data: `reprovar:${carrossel.id}` },
        ]],
      },
    }),
  });
  const data = await res.json();
  if (!data.ok) console.error('[notifier] Erro ao enviar aprovação:', data);
  return data;
}

/**
 * Envia as 6 imagens geradas ao Telegram como álbum + botões de aprovação visual
 * @param {Object} carrossel - Linha do Sheets
 * @param {string[]} imagePaths - Caminhos locais das imagens
 */
export async function sendImageApprovalRequest(carrossel, imagePaths) {
  console.log('[notifier] Enviando imagens para aprovação visual no Telegram...');

  // Envia as imagens como álbum (sendMediaGroup suporta até 10 arquivos)
  const form = new FormData();
  form.append('chat_id', CHAT_ID);

  const mediaArray = imagePaths.slice(0, 10).map((imgPath, i) => ({
    type:  'photo',
    media: `attach://file${i}`,
    ...(i === 0 ? {
      caption:    `🎨 *${carrossel.id} — ${carrossel.tema}*\n_${imagePaths.length} slides gerados pelo Gemini_`,
      parse_mode: 'Markdown',
    } : {}),
  }));

  form.append('media', JSON.stringify(mediaArray));

  imagePaths.slice(0, 10).forEach((imgPath, i) => {
    const buffer = readFileSync(imgPath);
    const blob   = new Blob([buffer], { type: 'image/png' });
    form.append(`file${i}`, blob, basename(imgPath));
  });

  const mediaRes  = await fetch(`${BASE}/sendMediaGroup`, { method: 'POST', body: form });
  const mediaData = await mediaRes.json();
  if (!mediaData.ok) {
    console.error('[notifier] Erro ao enviar imagens:', JSON.stringify(mediaData));
  }

  // Pausa antes de enviar os botões (Telegram processa o álbum)
  await new Promise(r => setTimeout(r, 1500));

  // Envia mensagem separada com botões de aprovação
  const approvalRes = await fetch(`${BASE}/sendMessage`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id:    CHAT_ID,
      text:       `👆 *Slides prontos para ${carrossel.id}*\n\nAprove para publicar no Instagram ou reprove para ajustar.`,
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[
          { text: '🚀 Publicar no Instagram', callback_data: `publicar:${carrossel.id}` },
          { text: '❌ Reprovar imagens',      callback_data: `reprovar_img:${carrossel.id}` },
        ]],
      },
    }),
  });
  const approvalData = await approvalRes.json();
  if (!approvalData.ok) console.error('[notifier] Erro ao enviar botões:', JSON.stringify(approvalData));

  return { mediaOk: mediaData.ok, approvalOk: approvalData.ok };
}

/**
 * Notifica que um carrossel foi publicado
 */
export async function sendPublishedNotification(carrossel, postLink) {
  const msg =
`✅ *Carrossel publicado!*
*ID:* ${carrossel.id}
*Tema:* ${carrossel.tema}
*Link:* ${postLink}`;
  return await send(msg);
}

/**
 * Notifica que imagens precisam ser geradas (passo manual)
 */
export async function sendImageGenRequest(carrossel, scriptPath) {
  const msg =
`🎨 *Carrossel pronto para geração de imagens!*
*ID:* ${carrossel.id}
*Tema:* ${carrossel.tema}

Execute no terminal:
\`cd /Users/marcelobrenner/gamefik-os/product-os/social-engine\`
\`node ${scriptPath}\`

As imagens serão salvas em \`output/carousel-${slugify(carrossel.tema)}/\`
Depois de rodar, o agente publica automaticamente. ✨`;
  return await send(msg);
}

// ─── POLLING DE COMANDOS ─────────────────────────────────────────────────────

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname2 = dirname(fileURLToPath(import.meta.url));
const OFFSET_FILE = resolve(__dirname2, '..', '.telegram_offset');

function loadLastUpdateId() {
  try {
    const data = JSON.parse(readFileSync(OFFSET_FILE, 'utf8'));
    return data.lastUpdateId || 0;
  } catch {
    return 0;
  }
}

function saveLastUpdateId(id) {
  try {
    writeFileSync(OFFSET_FILE, JSON.stringify({ lastUpdateId: id }), 'utf8');
  } catch (e) {
    console.warn('[notifier] Não foi possível salvar offset:', e.message);
  }
}

let _lastUpdateId = loadLastUpdateId();

/**
 * Verifica novos comandos do Marcelo e processa aprovações/reprovações
 * Chame isso periodicamente (ex: a cada 30 segundos no Agente 2)
 */
export async function processCommands() {
  const updates = await getUpdates();
  const results = [];

  for (const update of updates) {

    // ── Botões inline (callback_query) ─────────────────────────────────────
    if (update.callback_query) {
      const query = update.callback_query;
      if (String(query.message?.chat?.id) !== String(CHAT_ID)) continue;

      // Confirma o clique para o Telegram (remove o "carregando" no botão)
      await answerCallbackQuery(query.id);

      const [action, id] = query.data.split(':');
      console.log(`[notifier] Botão pressionado: ${action} → ${id}`);

      if (action === 'aprovar') {
        results.push(await handleAprovar(`/aprovar ${id}`));
      } else if (action === 'reprovar') {
        results.push(await handleReprovar(`/reprovar ${id}`));
      } else if (action === 'publicar') {
        await send(`🚀 Publicando *${id}* no Instagram...`);
        results.push({ ok: true, action: 'publicar', id });
      } else if (action === 'reprovar_img') {
        await send(`❌ Imagens de *${id}* reprovadas. Corrija e rode o agente novamente.`);
        results.push({ ok: true, action: 'reprovar_img', id });
      }
      continue;
    }

    // ── Mensagens de texto (/status, /metricas, comandos manuais) ──────────
    const msg = update.message;
    if (!msg || !msg.text) continue;

    // Só processa mensagens do chat autorizado
    if (String(msg.chat.id) !== String(CHAT_ID)) continue;

    const text = msg.text.trim();
    console.log(`[notifier] Comando recebido: ${text}`);

    if (text.startsWith('/aprovar')) {
      results.push(await handleAprovar(text));
    } else if (text.startsWith('/reprovar')) {
      results.push(await handleReprovar(text));
    } else if (text.startsWith('/status')) {
      results.push(await handleStatus());
    } else if (text.startsWith('/metricas')) {
      results.push(await handleMetricas());
    }
  }

  return results;
}

// ─── HANDLERS DE COMANDO ─────────────────────────────────────────────────────

async function handleAprovar(text) {
  // /aprovar GAM-2026-001
  const parts = text.split(/\s+/);
  const id = parts[1];

  if (!id) {
    await send('❌ Formato: /aprovar GAM-2026-001');
    return { ok: false };
  }

  const ok = await sheets.update(sheets.SHEETS.CARROSSEIS, id, {
    status:      'CONTEUDO APROVADO',
    aprovado_em: new Date().toISOString().replace('T', ' ').slice(0, 19),
  });

  if (ok) {
    await send(`✅ *${id}* aprovado! O Agent 3 vai gerar as imagens no próximo ciclo.`);
    return { ok: true, id, action: 'aprovado' };
  } else {
    await send(`❌ ID *${id}* não encontrado na planilha.`);
    return { ok: false, id };
  }
}

async function handleReprovar(text) {
  // /reprovar GAM-2026-001 motivo opcional aqui
  const parts = text.split(/\s+/);
  const id     = parts[1];
  const motivo = parts.slice(2).join(' ') || 'Sem motivo informado';

  if (!id) {
    await send('❌ Formato: /reprovar GAM-2026-001 [motivo]');
    return { ok: false };
  }

  const ok = await sheets.update(sheets.SHEETS.CARROSSEIS, id, {
    status:            'REPROVADO',
    reprovado_motivo:  motivo,
  });

  // Conta reprovações do mesmo tema para blacklist automática
  await checkBlacklist(id, motivo);

  if (ok) {
    await send(`❌ *${id}* reprovado.\nMotivo: _${motivo}_`);
    return { ok: true, id, action: 'reprovado' };
  } else {
    await send(`❌ ID *${id}* não encontrado na planilha.`);
    return { ok: false, id };
  }
}

async function handleStatus() {
  const todos              = await sheets.getAll(sheets.SHEETS.CARROSSEIS);
  const aguardando         = todos.filter(r => r.status === 'AGUARDANDO_APROVACAO');
  const conteudoAprovado   = todos.filter(r => r.status === 'CONTEUDO APROVADO');
  const carrosselAprovado  = todos.filter(r => r.status === 'CARROSSEL APROVADO');
  const imagensRejeitadas  = todos.filter(r => r.status === 'IMAGENS REJEITADAS');
  const publicados         = todos.filter(r => r.status === 'PUBLICADO').length;

  const msg =
`📊 *Status do Pipeline*
━━━━━━━━━━━━━━━━━━
⏳ Aguardando aprovação de conteúdo: *${aguardando.length}*
✍️ Conteúdo aprovado (fila Agent 3): *${conteudoAprovado.length}*
🖼 Carrossel aprovado (fila Agent 4): *${carrosselAprovado.length}*
❌ Imagens rejeitadas: *${imagensRejeitadas.length}*
📸 Publicados total: *${publicados}*
${aguardando.length > 0
  ? '\n*Pendentes de aprovação:*\n' + aguardando.map(c => `• ${c.id} — ${c.tema}`).join('\n')
  : ''}`;

  await send(msg);
  return { ok: true };
}

async function handleMetricas() {
  const tops = await sheets.getTopPerformers(60);
  const top3 = tops
    .sort((a, b) => parseFloat(b.score_real) - parseFloat(a.score_real))
    .slice(0, 3);

  if (top3.length === 0) {
    await send('📈 Ainda sem dados de performance suficientes.');
    return { ok: true };
  }

  const msg =
`📈 *Top 3 Carrosseis*
━━━━━━━━━━━━━━
${top3.map((c, i) =>
  `${i + 1}. *${c.tema}*\n   Score: ${c.score_real}/100 | Views: ${c.views} | Saves: ${c.salvamentos}`
).join('\n\n')}`;

  await send(msg);
  return { ok: true };
}

// ─── VERIFICAÇÃO DE BLACKLIST AUTOMÁTICA ─────────────────────────────────────

async function checkBlacklist(id, motivo) {
  const carrossel = await sheets.getById(sheets.SHEETS.CARROSSEIS, id);
  if (!carrossel) return;

  const config = await sheets.getConfig();
  const threshold = parseInt(config.BLACKLIST_THRESHOLD || '2');

  // Conta quantas reprovações esse tema_macro já teve
  const all = await sheets.getAll(sheets.SHEETS.CARROSSEIS);
  const reprovacoesTema = all.filter(
    r => r.tema_macro === carrossel.tema_macro && r.status === 'REPROVADO'
  ).length;

  if (reprovacoesTema >= threshold) {
    // Adiciona na blacklist
    await sheets.append(sheets.SHEETS.BLACKLIST, {
      id_ref:        id,
      tema:          carrossel.tema,
      tema_macro:    carrossel.tema_macro,
      motivo:        `${reprovacoesTema} reprovações. Último motivo: ${motivo}`,
      reprovacoes:   reprovacoesTema,
      score_medio:   '—',
      bloqueado_em:  new Date().toISOString().slice(0, 10),
      revisitar_em:  new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    });

    await send(
      `⚠️ Tema _${carrossel.tema_macro}_ adicionado à blacklist após ${reprovacoesTema} reprovações.`
    );
  }
}

// ─── HELPERS INTERNOS ────────────────────────────────────────────────────────

async function answerCallbackQuery(callbackQueryId) {
  await fetch(`${BASE}/answerCallbackQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ callback_query_id: callbackQueryId }),
  });
}

async function getUpdates() {
  const res = await fetch(
    `${BASE}/getUpdates?offset=${_lastUpdateId + 1}&timeout=5`
  );
  const data = await res.json();
  if (!data.ok || !data.result.length) return [];

  _lastUpdateId = data.result[data.result.length - 1].update_id;
  saveLastUpdateId(_lastUpdateId); // persiste para próxima execução
  return data.result;
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40);
}
