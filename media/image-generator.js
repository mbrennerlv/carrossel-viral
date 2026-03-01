/**
 * GAMEFIK — Gerador de Imagens com Imagen 3 (Google AI Studio)
 * Endpoint: generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001
 */

import fs from "fs";
import path from "path";
import { VISUAL_GUIDELINES } from "../config/gamefik.js";

const IMAGEN_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict";

// Aspect ratios por tipo de conteúdo
export const ASPECT_RATIOS = {
  instagram_feed: "1:1",
  instagram_story: "9:16",
  instagram_reels: "9:16",
  linkedin_post: "1.91:1",
  carousel_slide: "1:1",
};

/**
 * Gera uma imagem via Imagen 3 e salva localmente
 * @param {string} prompt - Prompt em inglês para geração
 * @param {string} outputDir - Diretório de saída
 * @param {string} filename - Nome do arquivo (sem extensão)
 * @param {object} options - Opções adicionais
 */
export async function generateImage(prompt, outputDir, filename, options = {}) {
  const apiKey = process.env.GOOGLE_AI_STUDIO_KEY;
  if (!apiKey) throw new Error("GOOGLE_AI_STUDIO_KEY não configurada no .env");

  const aspectRatio = options.aspectRatio || ASPECT_RATIOS.instagram_feed;
  const numberOfImages = options.numberOfImages || 1;

  // Enriquecer prompt com diretrizes visuais da Gamefik
  const enrichedPrompt = enrichPromptWithBrandGuidelines(prompt, options.postType);

  console.log(`🎨 Gerando imagem: ${filename}`);
  console.log(`   Aspect ratio: ${aspectRatio}`);
  console.log(`   Prompt: ${enrichedPrompt.substring(0, 100)}...`);

  const body = {
    instances: [
      {
        prompt: enrichedPrompt,
      },
    ],
    parameters: {
      sampleCount: numberOfImages,
      aspectRatio: aspectRatio,
      safetyFilterLevel: "block_some",
      personGeneration: "allow_adult",
    },
  };

  const res = await fetch(`${IMAGEN_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Imagen 3 API erro ${res.status}: ${err}`);
  }

  const data = await res.json();
  const predictions = data.predictions || [];

  if (predictions.length === 0) {
    throw new Error("Imagen 3 não retornou imagens");
  }

  // Garantir que o diretório existe
  fs.mkdirSync(outputDir, { recursive: true });

  const savedFiles = [];

  for (let i = 0; i < predictions.length; i++) {
    const prediction = predictions[i];
    const imageData = prediction.bytesBase64Encoded;

    if (!imageData) {
      console.warn(`⚠️  Predição ${i} não contém imagem`);
      continue;
    }

    const suffix = predictions.length > 1 ? `_v${i + 1}` : "";
    const filepath = path.join(outputDir, `${filename}${suffix}.png`);

    const buffer = Buffer.from(imageData, "base64");
    fs.writeFileSync(filepath, buffer);

    console.log(`✅ Imagem salva: ${filepath}`);
    savedFiles.push({
      filepath,
      filename: `${filename}${suffix}.png`,
      mimeType: prediction.mimeType || "image/png",
      prompt: enrichedPrompt,
      aspectRatio,
    });
  }

  return savedFiles;
}

/**
 * Gera múltiplos slides para um carrossel
 */
export async function generateCarouselImages(slides, outputDir) {
  const results = [];

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const filename = `slide_${i + 1}`;

    try {
      const files = await generateImage(
        slide.imagePrompt || buildDefaultPrompt(slide, i),
        outputDir,
        filename,
        {
          aspectRatio: ASPECT_RATIOS.carousel_slide,
          postType: "carousel",
        }
      );
      results.push({ slideIndex: i + 1, files });

      // Delay entre gerações para evitar rate limit
      if (i < slides.length - 1) {
        await delay(2000);
      }
    } catch (err) {
      console.error(`❌ Erro ao gerar slide ${i + 1}:`, err.message);
      results.push({ slideIndex: i + 1, error: err.message });
    }
  }

  return results;
}

/**
 * Gera imagem de capa para Reels (thumbnail)
 */
export async function generateReelsThumbnail(videoPrompt, outputDir) {
  const thumbnailPrompt = `Thumbnail frame for a short video. ${videoPrompt}. Still image, high quality, cinematic composition.`;

  return generateImage(thumbnailPrompt, outputDir, "thumbnail", {
    aspectRatio: ASPECT_RATIOS.instagram_reels,
    postType: "reels",
  });
}

// ── HELPERS ────────────────────────────────────────────────────────────────

function enrichPromptWithBrandGuidelines(prompt, postType = "feed") {
  const brandContext = `
Photography style: documentary, authentic, professional.
Color palette: dark navy blue (#1A1A2E) backgrounds with vibrant red (#E94560) and amber (#F5A623) accent elements.
School setting: modern private school in Brazil, diverse students aged 10-18.
Mood: empowerment, achievement, engagement, positive energy.
Visual elements to include: subtle gamification UI elements (badges, coins, progress bars) integrated naturally.
Quality: ultra-high resolution, professional photography or clean digital illustration.
Avoid: generic stock photo aesthetics, overly staged poses, culturally mismatched settings.
`.trim();

  return `${prompt}. ${brandContext}`;
}

function buildDefaultPrompt(slide, index) {
  if (index === 0) {
    return "Brazilian private school environment, students engaged and motivated, gamification elements visible, professional photography, dark color scheme with vibrant accents";
  }
  return "Educational technology concept, school engagement, modern classroom, Brazilian students, professional photography";
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Upload de imagem para ImgBB (necessário para Instagram Graph API)
 * Instagram Graph API não aceita base64 — precisa de URL pública
 */
export async function uploadToImgBB(filepath) {
  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    console.warn("⚠️  IMGBB_API_KEY não configurada. Usando path local.");
    return { url: null, localPath: filepath };
  }

  const imageData = fs.readFileSync(filepath, { encoding: "base64" });

  const formData = new FormData();
  formData.append("key", apiKey);
  formData.append("image", imageData);

  const res = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ImgBB upload erro: ${err}`);
  }

  const data = await res.json();
  return {
    url: data.data?.url,
    deleteUrl: data.data?.delete_url,
    localPath: filepath,
  };
}
