#!/usr/bin/env node
/**
 * ╔═══════════════════════════════════════════════════════════╗
 * ║         GAMEFIK — Social Media Content Engine            ║
 * ║         Orquestrador Principal v1.0                      ║
 * ║                                                          ║
 * ║  Fluxo:                                                  ║
 * ║  1. Estratégia semanal (Gemini)                          ║
 * ║  2. Copy por formato/pilar (Gemini)                      ║
 * ║  3. Geração de imagem (Imagen 3) ou vídeo (Kie.ai Veo)  ║
 * ║  4. Upload para hosting público (ImgBB)                  ║
 * ║  5. Publicação (Instagram Graph API + LinkedIn API)       ║
 * ║  6. Tracking de analytics                                ║
 * ╚═══════════════════════════════════════════════════════════╝
 */

import "dotenv/config";
import fs from "fs";
import path from "path";

import { EDITORIAL_CALENDAR } from "./config/gamefik.js";
import {
  generateCarouselCopy,
  generateReelsCopy,
  generatePostCopy,
  generateWeeklyStrategy,
} from "./strategy/copy-generator.js";
import {
  generateImage,
  generateCarouselImages,
  generateReelsThumbnail,
  uploadToImgBB,
  ASPECT_RATIOS,
} from "./media/image-generator.js";
import { generateVideo } from "./media/video-generator.js";
import {
  publishInstagramPost,
  publishInstagramCarousel,
  publishInstagramReels,
} from "./publish/instagram.js";
import { publishLinkedInPost } from "./publish/linkedin.js";
import { trackPost, updateAllMetrics, generateWeeklyReport } from "./analytics/tracker.js";

// ── MODOS DE EXECUÇÃO ──────────────────────────────────────────────────────

const MODE = process.argv[2] || "generate";
// Modos: generate | generate:publish | dry-run | strategy | analytics | report

// ── RUNNER PRINCIPAL ───────────────────────────────────────────────────────

async function main() {
  console.log(`\n🎮 GAMEFIK Content Engine — Modo: ${MODE}\n`);

  switch (MODE) {
    case "dry-run":
      await dryRun();
      break;
    case "strategy":
      await runStrategyOnly();
      break;
    case "generate":
      await runWeek({ publish: false });
      break;
    case "generate:publish":
      await runWeek({ publish: true });
      break;
    case "analytics":
      await updateAllMetrics();
      break;
    case "report":
      const report = generateWeeklyReport();
      console.log(JSON.stringify(report, null, 2));
      break;
    default:
      console.error(`Modo desconhecido: ${MODE}`);
      console.log("Modos disponíveis: dry-run | strategy | generate | generate:publish | analytics | report");
      process.exit(1);
  }
}

// ── DRY RUN — Sem chamar APIs externas ────────────────────────────────────

async function dryRun() {
  console.log("🔍 Dry Run — verificando configuração...\n");

  const checks = {
    "GOOGLE_AI_STUDIO_KEY": !!process.env.GOOGLE_AI_STUDIO_KEY,
    "KIE_AI_API_KEY": !!process.env.KIE_AI_API_KEY,
    "INSTAGRAM_ACCOUNT_ID": !!process.env.INSTAGRAM_ACCOUNT_ID,
    "META_ACCESS_TOKEN": !!process.env.META_ACCESS_TOKEN,
    "LINKEDIN_ACCESS_TOKEN": !!process.env.LINKEDIN_ACCESS_TOKEN,
    "LINKEDIN_AUTHOR_ID": !!process.env.LINKEDIN_AUTHOR_ID,
    "IMGBB_API_KEY": !!process.env.IMGBB_API_KEY,
  };

  console.log("📋 Variáveis de ambiente:");
  for (const [key, ok] of Object.entries(checks)) {
    console.log(`   ${ok ? "✅" : "❌"} ${key}`);
  }

  console.log("\n📅 Calendário editorial configurado:");
  for (const [platform, config] of Object.entries(EDITORIAL_CALENDAR)) {
    console.log(`\n   ${platform.toUpperCase()} (${config.frequency}x/semana):`);
    for (const item of config.schedule) {
      console.log(`     ${item.day}: ${item.type} | pilar: ${item.pillar}`);
    }
  }

  const missingCritical = !checks["GOOGLE_AI_STUDIO_KEY"];
  if (missingCritical) {
    console.log("\n⛔ GOOGLE_AI_STUDIO_KEY é obrigatória para geração de conteúdo.");
  } else {
    console.log("\n✅ Configuração básica OK — pronto para gerar conteúdo.");
  }
}

// ── STRATEGY ONLY — Gera apenas o planejamento da semana ──────────────────

async function runStrategyOnly() {
  console.log("🧠 Gerando estratégia semanal com Gemini...\n");

  const strategy = await generateWeeklyStrategy({
    theme: process.env.WEEK_THEME || "Geração de leads: donos de escola em época de matrículas",
    objective: "Aumentar agendamentos de demo + awareness da metodologia Gamefik",
  });

  console.log("\n📅 ESTRATÉGIA DA SEMANA:");
  console.log(JSON.stringify(strategy, null, 2));

  const strategyPath = `./output/strategy_${today()}.json`;
  fs.mkdirSync("./output", { recursive: true });
  fs.writeFileSync(strategyPath, JSON.stringify(strategy, null, 2));
  console.log(`\n✅ Estratégia salva: ${strategyPath}`);

  return strategy;
}

// ── GERAÇÃO COMPLETA DA SEMANA ─────────────────────────────────────────────

async function runWeek({ publish = false }) {
  console.log(`🚀 Gerando conteúdo semanal... ${publish ? "(+ publicação automática)" : "(apenas geração)"}\n`);

  // 1. Gerar estratégia semanal
  const strategy = await generateWeeklyStrategy({
    theme: process.env.WEEK_THEME,
    objective: process.env.WEEK_OBJECTIVE,
  });

  console.log(`\n📅 Tema da semana: ${strategy.semana}`);
  console.log(`🎯 Objetivo: ${strategy.objetivo}\n`);

  const results = [];

  // 2. Processar cada post da semana
  for (const postPlan of strategy.posts) {
    console.log(`\n${"─".repeat(60)}`);
    console.log(`📌 ${postPlan.dia.toUpperCase()} — ${postPlan.plataforma} — ${postPlan.formato}`);
    console.log(`   Pilar: ${postPlan.pilar} | Tema: ${postPlan.tema}`);

    try {
      const result = await processPost(postPlan, { publish });
      results.push({ ...postPlan, ...result, status: "success" });
    } catch (err) {
      console.error(`❌ Erro ao processar ${postPlan.dia}: ${err.message}`);
      results.push({ ...postPlan, status: "error", error: err.message });
    }

    // Delay entre posts para evitar rate limit
    await delay(3000);
  }

  // 3. Salvar sumário
  const summaryPath = `./output/summary_${today()}.json`;
  fs.writeFileSync(summaryPath, JSON.stringify({ strategy, results }, null, 2));
  console.log(`\n\n✅ Semana concluída! Sumário: ${summaryPath}`);

  // 4. Exibir resumo
  const success = results.filter((r) => r.status === "success").length;
  const errors = results.filter((r) => r.status === "error").length;
  console.log(`\n📊 Resultado: ${success} posts gerados | ${errors} erros`);

  return results;
}

// ── PROCESSAR UM POST ──────────────────────────────────────────────────────

async function processPost(postPlan, options = {}) {
  const { dia, plataforma, formato, pilar, tema, angulo, contexto } = postPlan;
  const { publish = false } = options;

  const outputDir = `./output/${today()}/${dia}_${plataforma}_${formato}`;
  fs.mkdirSync(outputDir, { recursive: true });

  let copyData, mediaResult, publishResult;

  // ── STEP 1: Gerar Copy ─────────────────────────────────────────────────
  console.log(`\n   📝 Gerando copy...`);

  const context = { theme: tema, angulo, contexto };

  if (formato === "carrossel") {
    copyData = await generateCarouselCopy(pilar, context);
  } else if (formato === "reels") {
    copyData = await generateReelsCopy(pilar, plataforma, context);
  } else {
    copyData = await generatePostCopy(pilar, plataforma, context);
  }

  // Salvar copy
  fs.writeFileSync(path.join(outputDir, "copy.json"), JSON.stringify(copyData, null, 2));
  console.log(`   ✅ Copy gerado e salvo`);

  // ── STEP 2: Gerar Mídia ────────────────────────────────────────────────
  console.log(`\n   🎨 Gerando mídia (${formato})...`);

  if (formato === "reels") {
    // Gerar vídeo via Kie.ai
    const videoPrompt = copyData.videoPrompt || `${tema} — escola brasileira, engajamento estudantil`;
    mediaResult = await generateVideo(videoPrompt, outputDir, "video", {
      duration: 15,
      aspectRatio: ASPECT_RATIOS.instagram_reels,
    });

    // Gerar thumbnail via Imagen 3
    const thumbFiles = await generateReelsThumbnail(videoPrompt, outputDir);
    mediaResult.thumbnail = thumbFiles[0];

  } else if (formato === "carrossel") {
    // Gerar múltiplas imagens
    const slidesData = [
      { imagePrompt: copyData.slide1?.imagePrompt || copyData.imagePrompt },
      ...(copyData.slides || []).map((s) => ({ imagePrompt: s.imagePrompt || copyData.imagePrompt })),
    ].slice(0, 7); // Máx 10 slides no Instagram

    mediaResult = await generateCarouselImages(slidesData, outputDir);

  } else {
    // Post único
    const imagePrompt = copyData.imagePrompt || `${tema} — escola privada brasileira, ambiente educacional`;
    const aspectRatio = plataforma === "linkedin"
      ? ASPECT_RATIOS.linkedin_post
      : ASPECT_RATIOS.instagram_feed;

    const files = await generateImage(imagePrompt, outputDir, "image", {
      aspectRatio,
      postType: formato,
    });
    mediaResult = files[0];
  }

  console.log(`   ✅ Mídia gerada`);

  // ── STEP 3: Upload para hosting público (para Instagram) ──────────────
  if (publish && (plataforma === "instagram" || formato !== "reels")) {
    console.log(`\n   ☁️  Fazendo upload para hosting público...`);

    if (formato === "carrossel" && Array.isArray(mediaResult)) {
      for (const slide of mediaResult) {
        if (slide.files?.[0]?.filepath) {
          const uploaded = await uploadToImgBB(slide.files[0].filepath);
          slide.files[0].publicUrl = uploaded.url;
        }
      }
    } else if (mediaResult?.filepath) {
      const uploaded = await uploadToImgBB(mediaResult.filepath);
      mediaResult.publicUrl = uploaded.url;
    }
  }

  // ── STEP 4: Publicar ──────────────────────────────────────────────────
  if (publish) {
    console.log(`\n   📤 Publicando em ${plataforma}...`);

    const caption = buildCaption(copyData, plataforma);

    try {
      if (plataforma === "instagram") {
        if (formato === "reels") {
          publishResult = await publishInstagramReels({
            videoUrl: mediaResult.videoUrl,
            caption,
            thumbnailUrl: mediaResult.thumbnail?.publicUrl,
          });
        } else if (formato === "carrossel") {
          const slides = (mediaResult || [])
            .filter((s) => s.files?.[0]?.publicUrl)
            .map((s) => ({ imageUrl: s.files[0].publicUrl }));

          publishResult = await publishInstagramCarousel({ slides, caption });
        } else {
          publishResult = await publishInstagramPost({
            imageUrl: mediaResult.publicUrl,
            caption,
          });
        }

      } else if (plataforma === "linkedin") {
        publishResult = await publishLinkedInPost({
          text: buildLinkedInText(copyData),
          imageFilePath: mediaResult?.filepath,
        });
      }

      // Tracking
      if (publishResult) {
        trackPost({
          ...publishResult,
          pillar: pilar,
          tema,
          caption: caption.substring(0, 100),
        });
        console.log(`   ✅ Publicado com sucesso!`);
      }

    } catch (err) {
      console.error(`   ❌ Erro na publicação: ${err.message}`);
      publishResult = { error: err.message };
    }
  }

  // Salvar metadata completo do post
  const metadata = {
    postPlan,
    copy: copyData,
    media: mediaResult,
    publish: publishResult,
    generatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(path.join(outputDir, "metadata.json"), JSON.stringify(metadata, null, 2));

  return metadata;
}

// ── HELPERS ────────────────────────────────────────────────────────────────

function buildCaption(copyData, platform) {
  const baseText = copyData.caption?.texto || copyData.headline || copyData.corpo || "";
  const hashtags = (copyData.caption?.hashtags || copyData.hashtags || []).join(" ");

  if (platform === "instagram") {
    return `${baseText}\n\n${hashtags}`.trim();
  }
  return baseText;
}

function buildLinkedInText(copyData) {
  const headline = copyData.headline || "";
  const corpo = copyData.corpo || "";
  const cta = copyData.cta || "";
  const hashtags = (copyData.hashtags || []).slice(0, 5).join(" ");

  return `${headline}\n\n${corpo}\n\n${cta}\n\n${hashtags}`.trim();
}

function today() {
  return new Date().toISOString().split("T")[0];
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── INICIAR ────────────────────────────────────────────────────────────────

main().catch((err) => {
  console.error("\n💥 Erro fatal:", err);
  process.exit(1);
});
