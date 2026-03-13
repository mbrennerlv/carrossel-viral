#!/usr/bin/env node
/**
 * GAMEFIK — Post Carousel to Instagram
 * Tema: "Proibiram o celular na escola — e agora?"
 * Lei 15.100/2025 · 1 ano depois
 *
 * Fluxo:
 *   1. Lê imagens de ./output/carousel-lei-celular/
 *   2. Faz upload de cada imagem para ImgBB → obtém URL pública
 *   3. Cria container de item de carrossel via image_url
 *   4. Cria container do carrossel (CAROUSEL) com legenda
 *   5. Aguarda processamento
 *   6. Publica via media_publish
 *
 * Pré-requisitos no .env:
 *   META_ACCESS_TOKEN     → token Meta com permissão instagram_content_publish
 *   INSTAGRAM_ACCOUNT_ID  → ID da conta Instagram Business
 *   IMGBB_API_KEY         → chave gratuita em https://api.imgbb.com
 *
 * Como rodar:
 *   node post_carousel_lei-celular.mjs
 *   node post_carousel_lei-celular.mjs --dry-run
 */

import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const DRY_RUN    = process.argv.includes("--dry-run");
const IMGDIR     = path.resolve(__dirname, "./output/carousel-lei-celular");
const GRAPH_API  = "https://graph.facebook.com/v21.0";

// ── LEGENDA ───────────────────────────────────────────────────────────────────

const CAPTION = `Proibiram o celular na escola. Os alunos continuam desmotivados. E agora? 🤔

A Lei 15.100/2025 completa um ano. E a pergunta que diretores e coordenadores me fazem toda semana é: "Marcelo, fizemos tudo certo — mas o engajamento ainda não veio."

A verdade que ninguém está dizendo: o celular nunca foi o problema. Era o sintoma.

O problema é que o cérebro do aluno de 2026 foi condicionado pela dopamina instantânea. E a aula convencional não consegue competir — com ou sem celular na mão.

A solução? Usar essa mesma lógica A FAVOR do aprendizado.

Missões. Conquistas. Desafios. Recompensas reais (Nike, McDonald's, Roblox). Isso é o que a Gamefik faz — sem aumentar tempo de tela, com resultados que você mede.

O projeto Ismart usou nossa plataforma integrada ao Khan Academy e viu aumento real no tempo de estudo e nas redações produzidas.

Se você dirige ou coordena uma escola privada K-12 e quer ver isso na prática — chama no direct. 📩

💬 Comenta aqui: sua escola já experimentou gamificação?

#gamificacao #educacaoescolar #engajamentoescolar #gamefik #edtech #inovacaoeducacional #gamificacaoeducacional #escolamoderna #professor #diretordeescola #coordenadorpedagogico #educador #ensinofundamental #ensinomedio #pedagogia #educacao #escola #aprendizado #estudantes #brasil #educacaobrasil #tecnologia #inovacao #motivacao #celularnasescolas #lei15100 #educacao2026 #engajamentoeducacional #escolasempcelular`.trim();

// ── HELPERS ───────────────────────────────────────────────────────────────────

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

/**
 * STEP 1 — Upload da imagem para ImgBB
 * Retorna URL pública direta da imagem (ex: https://i.ibb.co/xxx/slide_01.jpg)
 * Retry automático até 3 vezes em falhas de rede ou erros transitórios
 */
async function uploadToImgBB(filePath, apiKey) {
  const imageBuffer = fs.readFileSync(filePath);
  const base64Image = imageBuffer.toString("base64");
  const name        = path.basename(filePath, path.extname(filePath));

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const formData = new FormData();
      formData.append("key",   apiKey);
      formData.append("image", base64Image);
      formData.append("name",  name);

      const res  = await fetch("https://api.imgbb.com/1/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!data.success) {
        throw new Error(`ImgBB upload falhou: ${JSON.stringify(data.error ?? data)}`);
      }

      const imageUrl = data.data.url;
      if (!imageUrl) throw new Error(`ImgBB não retornou URL: ${JSON.stringify(data)}`);

      return imageUrl;

    } catch (err) {
      if (attempt === 3) throw err;
      process.stdout.write(`\r   ⚠️  ImgBB tentativa ${attempt}/3 falhou, aguardando 3s... `);
      await delay(3000);
    }
  }
}

/**
 * STEP 2 — Cria container de item de carrossel via image_url pública
 * Retorna o ID do container
 * Retry automático até MAX_RETRIES vezes em erros transitórios (code 2, 4, 17, 32, 341)
 */
const TRANSIENT_CODES = new Set([2, 4, 17, 32, 341, -1, -2]); // erros temporários da API Meta (-1/-2 = timeouts)
const MAX_RETRIES = 4;
const RETRY_BASE_MS = 5000; // 5s, 10s, 20s, 40s

async function createCarouselItem(igAccountId, accessToken, imageUrl) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(`${GRAPH_API}/${igAccountId}/media`, {
      method:  "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        image_url:        imageUrl,
        is_carousel_item: "true",
        access_token:     accessToken,
      }),
    });

    const data = await res.json();

    if (!data.error) {
      if (!data.id) throw new Error(`Container sem ID: ${JSON.stringify(data)}`);
      if (attempt > 1) process.stdout.write(`\n`);
      return data.id;
    }

    const code = data.error.code;
    const msg  = `${data.error.message} (code ${code})`;

    if (!TRANSIENT_CODES.has(code)) {
      // Erro permanente — não adianta tentar de novo
      throw new Error(`Container item erro: ${msg}`);
    }

    lastError = msg;
    const waitMs = RETRY_BASE_MS * attempt;
    process.stdout.write(`\r   ⚠️  Erro transitório (${code}), tentativa ${attempt}/${MAX_RETRIES} — aguardando ${waitMs / 1000}s...`);
    await delay(waitMs);
  }

  throw new Error(`Container item falhou após ${MAX_RETRIES} tentativas: ${lastError}`);
}

/**
 * Aguarda container atingir FINISHED antes de publicar
 */
async function waitForContainer(containerId, accessToken, label = "") {
  for (let i = 0; i < 20; i++) {
    await delay(3000);
    const res = await fetch(
      `${GRAPH_API}/${containerId}?` +
      new URLSearchParams({ fields: "status_code", access_token: accessToken })
    );
    const data   = await res.json();
    const status = data.status_code;
    process.stdout.write(`   ${label}Status: ${status}          \r`);
    if (status === "FINISHED" || status === "READY") {
      console.log(`   ✅ ${label}Pronto (${status})                    `);
      return;
    }
    if (status === "ERROR" || status === "EXPIRED") {
      throw new Error(`Container ${containerId} falhou: ${status}`);
    }
  }
  throw new Error(`Timeout aguardando container ${containerId}`);
}

// ── MAIN ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🎮 GAMEFIK — Instagram Carousel Publisher");
  console.log(`   Tema:   Proibiram o celular — e agora? (Lei 15.100/2025)`);
  console.log(`   Modo:   ${DRY_RUN ? "DRY RUN (sem publicar)" : "PUBLICAÇÃO REAL"}`);
  console.log(`   Upload: ImgBB → image_url → Instagram API\n`);

  // ── Encontrar imagens ──────────────────────────────────────────────────────
  const slides = fs.readdirSync(IMGDIR)
    .filter(f => /^slide_\d+\.(jpeg|jpg|png)$/i.test(f))
    .sort()
    .map(f => path.join(IMGDIR, f));

  if (slides.length === 0) {
    console.error(`❌ Nenhuma imagem em: ${IMGDIR}`);
    console.error(`   Execute: node generate_carousel_lei-celular.mjs`);
    process.exit(1);
  }

  if (slides.length > 10) {
    console.error(`❌ Instagram permite no máximo 10 itens por carrossel (encontrados: ${slides.length})`);
    process.exit(1);
  }

  console.log(`📁 ${slides.length} slides encontrados:`);
  slides.forEach((s, i) => console.log(`   ${i + 1}. ${path.basename(s)}`));

  if (DRY_RUN) {
    console.log("\n🔍 DRY RUN — Legenda:\n" + "─".repeat(60));
    console.log(CAPTION);
    console.log("─".repeat(60));
    console.log("\n✅ Dry run OK. Rode sem --dry-run para publicar.\n");
    return;
  }

  // ── Verificar credenciais ──────────────────────────────────────────────────
  const igAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;
  const imgbbKey    = process.env.IMGBB_API_KEY;

  if (!igAccountId || !accessToken) {
    console.error("❌ INSTAGRAM_ACCOUNT_ID ou META_ACCESS_TOKEN ausentes no .env");
    process.exit(1);
  }
  if (!imgbbKey || imgbbKey === "your_imgbb_key_here") {
    console.error("❌ IMGBB_API_KEY ausente ou não configurada no .env");
    console.error("   Obtenha sua chave gratuita em: https://api.imgbb.com");
    process.exit(1);
  }

  // ── STEP 1: Upload das imagens para ImgBB ─────────────────────────────────
  console.log("\n📤 Enviando imagens para ImgBB...\n");
  const publicUrls = [];

  for (let i = 0; i < slides.length; i++) {
    const basename = path.basename(slides[i]);
    process.stdout.write(`   Slide ${i + 1}/${slides.length}: ${basename} — uploading...`);
    try {
      const url = await uploadToImgBB(slides[i], imgbbKey);
      publicUrls.push(url);
      console.log(`\r   Slide ${i + 1}/${slides.length}: ${basename} — ✅ ${url}`);
    } catch (err) {
      console.error(`\n   ❌ ${err.message}`);
      process.exit(1);
    }
    await delay(500);
  }

  // ── STEP 2: Criar containers de item de carrossel ─────────────────────────
  console.log("\n📦 Criando containers de item de carrossel...\n");
  const childIds = [];

  for (let i = 0; i < publicUrls.length; i++) {
    process.stdout.write(`   Slide ${i + 1}/${publicUrls.length}: criando container...`);
    try {
      const id = await createCarouselItem(igAccountId, accessToken, publicUrls[i]);
      childIds.push(id);
      console.log(`\r   Slide ${i + 1}/${publicUrls.length}: ✅ Container ID: ${id}            `);
    } catch (err) {
      console.error(`\n   ❌ ${err.message}`);
      process.exit(1);
    }
    await delay(1000);
  }

  // ── STEP 3: Criar container do carrossel ──────────────────────────────────
  console.log("\n🗂️  Criando container do carrossel...");
  const carouselRes = await fetch(`${GRAPH_API}/${igAccountId}/media`, {
    method:  "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      media_type:   "CAROUSEL",
      children:     childIds.join(","),
      caption:      CAPTION,
      access_token: accessToken,
    }),
  });

  const carousel = await carouselRes.json();
  if (carousel.error) {
    console.error(`❌ Carousel container erro: ${carousel.error.message} (code ${carousel.error.code})`);
    process.exit(1);
  }
  console.log(`   ✅ Carousel container ID: ${carousel.id}`);

  // ── STEP 4: Aguardar processamento ────────────────────────────────────────
  console.log("⏳ Aguardando processamento...");
  try {
    await waitForContainer(carousel.id, accessToken, "Carousel ");
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }

  // ── STEP 5: Publicar ──────────────────────────────────────────────────────
  console.log("\n🚀 Publicando...");
  const publishRes = await fetch(`${GRAPH_API}/${igAccountId}/media_publish`, {
    method:  "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      creation_id:  carousel.id,
      access_token: accessToken,
    }),
  });

  const published = await publishRes.json();
  if (published.error) {
    console.error(`❌ Publish erro: ${published.error.message} (code ${published.error.code})`);
    process.exit(1);
  }

  // ── Sucesso ───────────────────────────────────────────────────────────────
  console.log("\n" + "═".repeat(60));
  console.log("🎉 CARROSSEL PUBLICADO COM SUCESSO!");
  console.log(`   Post ID: ${published.id}`);
  console.log(`   Perfil:  https://www.instagram.com/gamefik`);
  console.log("═".repeat(60) + "\n");

  const log = {
    tema:        "Proibiram o celular na escola — e agora?",
    publicadoEm: new Date().toISOString(),
    postId:      published.id,
    slides:      slides.map((s, i) => ({
      arquivo: path.basename(s),
      url:     publicUrls[i],
    })),
  };

  fs.writeFileSync(
    path.join(IMGDIR, "publish_log.json"),
    JSON.stringify(log, null, 2)
  );
  console.log("📋 Log salvo em publish_log.json\n");
}

main().catch(err => {
  console.error("\n💥 Erro fatal:", err.message);
  process.exit(1);
});
