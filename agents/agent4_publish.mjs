/**
 * agents/agent4_publish.mjs
 * Agente 4 — Instagram Publish Agent
 * Gamefik Content Engine
 *
 * Roda 1x por dia (padrão: 11:00)
 * 1) Busca o carrossel com status CARROSSEL APROVADO mais antigo
 * 2) Lê as imagens salvas pelo Agent 3 (imagens_path no Sheets)
 * 3) Faz upload das imagens para host público (catbox.moe)
 * 4) Publica no Instagram via Meta Graph API (carrossel)
 * 5) Atualiza status para PUBLICADO + salva post_id e post_link
 *
 * Execução manual: node agents/agent4_publish.mjs
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createHash }    from 'crypto';
import * as sheets   from '../lib/sheets.mjs';
import * as notifier from '../lib/notifier.mjs';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT      = path.resolve(__dirname, '..');

const META_TOKEN        = process.env.META_ACCESS_TOKEN;
const META_INSTAGRAM_ID = process.env.INSTAGRAM_ACCOUNT_ID || process.env.META_INSTAGRAM_ID;
const GRAPH_API         = 'https://graph.facebook.com/v21.0';
const FACEBOOK_PAGE_ID  = process.env.FACEBOOK_PAGE_ID || '324076098182264'; // Gamefik Page

// ─── UPLOAD DE IMAGEM PARA FACEBOOK PAGE CDN ──────────────────────────────────
//
// Estratégia: fazer upload da imagem para a Facebook Page como foto não publicada.
// A URL retornada é do CDN da própria Meta (fbcdn.net), que nunca é bloqueado pelo
// crawler do Instagram. Isso substitui o ImgBB, que passou a bloquear os bots da Meta.

let _pageToken = null; // cache do token da Page

async function obterPageToken() {
  if (_pageToken) return _pageToken;

  const res  = await fetch(`${GRAPH_API}/me/accounts?access_token=${META_TOKEN}`);
  const data = await res.json();
  if (data.error) throw new Error(`Erro ao obter page token: ${data.error.message}`);

  const page = (data.data || []).find(p => p.id === FACEBOOK_PAGE_ID);
  if (!page?.access_token) {
    throw new Error(
      `Page ${FACEBOOK_PAGE_ID} não encontrada ou sem token. ` +
      `Verifique FACEBOOK_PAGE_ID no .env.`
    );
  }

  _pageToken = page.access_token;
  return _pageToken;
}

/**
 * Faz upload da imagem para a Facebook Page (não publicado) e retorna URL do CDN da Meta.
 * A URL fbcdn.net é aceita pelo crawler do Instagram sem restrições.
 */
async function uploadToFacebookCDN(imagemPath) {
  const pageToken = await obterPageToken();
  const buffer    = fs.readFileSync(imagemPath);
  const blob      = new Blob([buffer], { type: 'image/jpeg' });
  const form      = new FormData();
  form.append('source',       blob, path.basename(imagemPath));
  form.append('published',    'false');
  form.append('access_token', pageToken);

  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      // Passo A: criar a foto na Page
      const uploadRes  = await fetch(`${GRAPH_API}/${FACEBOOK_PAGE_ID}/photos`, { method: 'POST', body: form });
      const uploadData = await uploadRes.json();
      if (uploadData.error) throw new Error(`Upload falhou: ${uploadData.error.message} (code ${uploadData.error.code})`);
      if (!uploadData.id)   throw new Error(`Upload sem ID: ${JSON.stringify(uploadData)}`);

      // Passo B: obter URL do CDN a partir do photo ID
      const photoRes  = await fetch(`${GRAPH_API}/${uploadData.id}?fields=images&access_token=${META_TOKEN}`);
      const photoData = await photoRes.json();
      if (photoData.error) throw new Error(`Erro ao buscar foto: ${photoData.error.message}`);
      if (!photoData.images?.length) throw new Error(`Foto sem imagens: ${JSON.stringify(photoData)}`);

      // Usa a maior imagem disponível
      const sorted   = [...photoData.images].sort((a, b) => (b.width || 0) - (a.width || 0));
      const imageUrl = sorted[0].source;

      console.log(`[agent4]   ✅ Facebook CDN: ${imageUrl.substring(0, 80)}...`);
      return imageUrl;

    } catch (err) {
      if (tentativa === 3) throw err;
      console.warn(`[agent4]   ⚠️  Facebook CDN tentativa ${tentativa}/3 falhou, aguardando 3s...`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

// ─── AGUARDAR CONTAINER FINISHED ─────────────────────────────────────────────

async function aguardarContainer(containerId, label = '') {
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 3000));
    const res = await fetch(
      `${GRAPH_API}/${containerId}?` +
      new URLSearchParams({ fields: 'status_code', access_token: META_TOKEN })
    );
    const data   = await res.json();
    const status = data.status_code;
    process.stdout.write(`   ${label}Status: ${status}          \r`);

    if (status === 'FINISHED' || status === 'READY') {
      console.log(`   ✅ ${label}Pronto (${status})                    `);
      return;
    }
    if (status === 'ERROR' || status === 'EXPIRED') {
      throw new Error(`Container ${containerId} falhou: ${status}`);
    }
  }
  throw new Error(`Timeout aguardando container ${containerId}`);
}

// ─── PUBLICAÇÃO NO INSTAGRAM ──────────────────────────────────────────────────

// Erros transitórios da Meta API que permitem retry
const TRANSIENT_CODES = new Set([2, 4, 17, 32, 341, -1, -2]);

async function criarContainerItem(imageUrl) {
  for (let tentativa = 1; tentativa <= 4; tentativa++) {
    const res = await fetch(`${GRAPH_API}/${META_INSTAGRAM_ID}/media`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        image_url:        imageUrl,
        is_carousel_item: 'true',
        access_token:     META_TOKEN,
      }),
    });

    const data = await res.json();

    if (!data.error) {
      if (!data.id) throw new Error(`Container sem ID: ${JSON.stringify(data)}`);
      return data.id;
    }

    const code = data.error.code;
    const msg  = `${data.error.message} (code ${code})`;

    if (!TRANSIENT_CODES.has(code)) {
      throw new Error(`Erro ao criar container: ${msg}`);
    }

    const waitMs = 5000 * tentativa;
    console.warn(`[agent4]   ⚠️  Erro transitório (${code}), tentativa ${tentativa}/4 — aguardando ${waitMs / 1000}s...`);
    await new Promise(r => setTimeout(r, waitMs));
  }
  throw new Error('Container item falhou após 4 tentativas');
}

async function publicarCarrossel(imagemPaths, legenda) {
  if (!META_TOKEN || !META_INSTAGRAM_ID) {
    throw new Error('META_ACCESS_TOKEN ou INSTAGRAM_ACCOUNT_ID não configurados no .env');
  }

  console.log('[agent4] Iniciando publicação no Instagram...');

  // ── PASSO 1: Upload de TODAS as imagens para Facebook Page CDN ──────────
  // Imagens hospedadas no fbcdn.net da Meta — nunca bloqueadas pelo crawler do Instagram.
  console.log('\n[agent4] 📤 Enviando imagens para Facebook CDN...');
  const publicUrls = [];

  for (let i = 0; i < imagemPaths.length; i++) {
    const imagemPath = imagemPaths[i];
    const basename   = path.basename(imagemPath);
    process.stdout.write(`   Slide ${i + 1}/${imagemPaths.length}: ${basename} — uploading...`);
    const imageUrl = await uploadToFacebookCDN(imagemPath);
    publicUrls.push(imageUrl);
    console.log(`\r   Slide ${i + 1}/${imagemPaths.length}: ${basename} — ✅ OK`);
    await new Promise(r => setTimeout(r, 500));
  }

  // ── PASSO 2: Criar containers individuais de carrossel ───────────────────
  console.log('\n[agent4] 📦 Criando containers de item de carrossel...');
  const containerIds = [];

  for (let i = 0; i < publicUrls.length; i++) {
    const imageUrl = publicUrls[i];
    process.stdout.write(`   Slide ${i + 1}/${publicUrls.length}: criando container...`);
    const containerId = await criarContainerItem(imageUrl);
    containerIds.push(containerId);
    console.log(`\r   Slide ${i + 1}/${publicUrls.length}: ✅ Container ID: ${containerId}            `);
    await new Promise(r => setTimeout(r, 1000));
  }

  // Passo 2: Criar container de carrossel
  console.log('\n[agent4] Criando container do carrossel...');
  const carouselRes = await fetch(`${GRAPH_API}/${META_INSTAGRAM_ID}/media`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      media_type:   'CAROUSEL',
      children:     containerIds.join(','),
      caption:      legenda,
      access_token: META_TOKEN,
    }),
  });

  const carouselData = await carouselRes.json();
  if (carouselData.error) {
    throw new Error(`Erro ao criar carrossel: ${carouselData.error.message} (code ${carouselData.error.code})`);
  }
  if (!carouselData.id) {
    throw new Error(`Container de carrossel sem ID: ${JSON.stringify(carouselData)}`);
  }

  console.log(`[agent4] Container carrossel: ${carouselData.id}`);

  // Passo 3: Aguardar processamento
  console.log('[agent4] Aguardando processamento...');
  await aguardarContainer(carouselData.id, 'Carrossel ');

  // Passo 4: Publicar
  console.log('[agent4] Publicando...');
  const publishRes = await fetch(`${GRAPH_API}/${META_INSTAGRAM_ID}/media_publish`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      creation_id:  carouselData.id,
      access_token: META_TOKEN,
    }),
  });

  const publishData = await publishRes.json();
  if (publishData.error) {
    throw new Error(`Erro ao publicar: ${publishData.error.message} (code ${publishData.error.code})`);
  }
  if (!publishData.id) {
    throw new Error(`Publicação sem ID: ${JSON.stringify(publishData)}`);
  }

  console.log(`[agent4] ✅ Publicado! Post ID: ${publishData.id}`);
  return publishData.id;
}

// ─── EXECUÇÃO PRINCIPAL ───────────────────────────────────────────────────────

async function run() {
  const inicio = Date.now();
  console.log(`\n${'='.repeat(50)}`);
  console.log(`[agent4] Iniciando — ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    // 1. Buscar carrossel com status CARROSSEL APROVADO mais antigo
    const aprovados = await sheets.filter(sheets.SHEETS.CARROSSEIS, { status: 'CARROSSEL APROVADO' });

    if (aprovados.length === 0) {
      console.log('[agent4] Nenhum carrossel com status CARROSSEL APROVADO encontrado.');
      await sheets.log('publish', 'SKIP', 'Nenhum carrossel pronto para publicação', Date.now() - inicio);
      return;
    }

    // FIFO: pega o mais antigo aprovado
    const carrossel = aprovados.sort((a, b) =>
      new Date(a.aprovado_em || a.created_at) - new Date(b.aprovado_em || b.created_at)
    )[0];

    console.log(`[agent4] Publicando: ${carrossel.id} — "${carrossel.tema}"`);

    // 2. Resolver caminhos das imagens
    let imagemPaths = [];

    if (carrossel.imagens_path) {
      // Usa paths salvos pelo Agent 3
      imagemPaths = carrossel.imagens_path
        .split(',')
        .map(p => p.trim())
        .filter(Boolean);
    } else {
      // Fallback: deriva o diretório pelo slug do tema (p.ex. status setado manualmente)
      const slug    = slugify(carrossel.tema);
      const outDir  = path.join(ROOT, 'output', `carousel-${slug}`);
      console.log(`[agent4] imagens_path vazio — procurando em ${outDir}`);

      if (!fs.existsSync(outDir)) {
        throw new Error(
          `imagens_path vazio e diretório ${outDir} não encontrado. Rode o Agent 3 para gerar as imagens.`
        );
      }

      imagemPaths = fs.readdirSync(outDir)
        .filter(f => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg'))
        .sort()
        .map(f => path.join(outDir, f));

      if (imagemPaths.length === 0) {
        throw new Error(`Nenhuma imagem encontrada em ${outDir}. Rode o Agent 3 novamente.`);
      }

      console.log(`[agent4] ✅ ${imagemPaths.length} imagens encontradas por slug.`);

      // Salva no Sheets para próximas execuções
      await sheets.update(sheets.SHEETS.CARROSSEIS, carrossel.id, {
        imagens_path: imagemPaths.join(','),
      });
    }

    // Normaliza extensões: se .png não existe, tenta .jpg e .jpeg automaticamente
    // (Gemini salva JPEG como .png; scripts antigos usavam .jpeg)
    imagemPaths = imagemPaths.map(p => {
      if (!fs.existsSync(p)) {
        const base = p.replace(/\.(png|jpg|jpeg)$/, '');
        for (const ext of ['.jpg', '.jpeg', '.png']) {
          const alt = base + ext;
          if (fs.existsSync(alt)) {
            console.log(`[agent4]   📎 ${path.extname(p)} → ${ext}: ${path.basename(alt)}`);
            return alt;
          }
        }
      }
      return p;
    });

    const faltando = imagemPaths.filter(p => !fs.existsSync(p));
    if (faltando.length > 0) {
      throw new Error(
        `Imagens não encontradas: ${faltando.map(p => path.basename(p)).join(', ')}. ` +
        `Rode o Agent 3 novamente para regenerar.`
      );
    }

    console.log(`[agent4] ${imagemPaths.length} imagens prontas para upload.`);

    // 3. Montar legenda completa
    const legenda     = carrossel.legenda  || '';
    const hashtags    = carrossel.hashtags || '';
    const legendaFull = hashtags ? `${legenda}\n\n${hashtags}` : legenda;

    // 4. Publicar no Instagram
    let postId;
    try {
      postId = await publicarCarrossel(imagemPaths, legendaFull);
    } catch (err) {
      console.error('[agent4] Erro na publicação:', err.message);
      await notifier.sendPlain(`❌ Erro ao publicar ${carrossel.id}: ${err.message.slice(0, 300)}`);
      await sheets.log('publish', 'ERROR', `Publicação falhou: ${err.message}`, Date.now() - inicio, [carrossel.id]);
      return;
    }

    // 5. Atualizar Sheets com status PUBLICADO
    const postLink = `https://instagram.com/p/${postId}`;
    await sheets.update(sheets.SHEETS.CARROSSEIS, carrossel.id, {
      status:       'PUBLICADO',
      publicado_em: new Date().toISOString().replace('T', ' ').slice(0, 19),
      post_id:      postId,
      post_link:    postLink,
    });

    // 6. Notificar Marcelo
    await notifier.sendPublishedNotification(carrossel, postLink);

    const duracao = Date.now() - inicio;
    await sheets.log('publish', 'OK', `Publicado: ${postId}`, duracao, [carrossel.id]);

    console.log(`\n[agent4] ✅ Concluído em ${Math.round(duracao / 1000)}s`);
    console.log(`[agent4] Post: ${postLink}`);
    console.log('='.repeat(50) + '\n');

  } catch (err) {
    console.error('[agent4] ❌ Erro:', err.message);
    await notifier.sendPlain(`❌ Agent 4 falhou: ${err.message.slice(0, 300)}`);
    await sheets.log('publish', 'ERROR', err.message, Date.now() - inicio);
    process.exit(1);
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
    .replace(/(^-|-$)/g, '');
}

run();
