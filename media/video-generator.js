/**
 * GAMEFIK — Gerador de Vídeos com Veo 3 Fast (Google AI Studio)
 * Modelo: veo-3.0-fast-generate-001
 * Endpoint: predictLongRunning → poll operation → download
 */

import fs from "fs";
import path from "path";

const VEO_MODEL = process.env.VEO_MODEL || "veo-3.0-fast-generate-001";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Gera um vídeo curto para Reels via Veo 3 Fast (Google AI Studio)
 * Processo: submit → poll operation → download
 */
export async function generateVideo(videoPrompt, outputDir, filename, options = {}) {
  const apiKey = process.env.GOOGLE_AI_STUDIO_KEY;
  if (!apiKey) throw new Error("GOOGLE_AI_STUDIO_KEY não configurada no .env");

  const {
    duration = 8,          // segundos (max 8 no Veo Fast)
    aspectRatio = "9:16",  // vertical para Instagram Reels
  } = options;

  console.log(`🎬 Enviando job de vídeo para Veo 3 Fast (Google AI Studio)...`);
  console.log(`   Modelo: ${VEO_MODEL} | Duração: ${duration}s | Ratio: ${aspectRatio}`);

  const enrichedPrompt = enrichVideoPrompt(videoPrompt);

  // 1. Submeter job (long-running operation)
  const operationName = await submitVeoJob(apiKey, enrichedPrompt, { duration, aspectRatio });
  console.log(`✅ Operação iniciada: ${operationName}`);

  // 2. Polling até concluir — retorna { type: "uri", uri, apiKey }
  const result = await pollOperation(apiKey, operationName);
  console.log(`✅ Vídeo gerado: ${result.uri}`);

  // 3. Download do vídeo via URI (autenticado com API key)
  fs.mkdirSync(outputDir, { recursive: true });
  const filepath = path.join(outputDir, `${filename}.mp4`);
  await downloadVideoFromUri(result.uri, result.apiKey, filepath);
  console.log(`✅ Vídeo salvo: ${filepath}`);

  return {
    filepath,
    filename: `${filename}.mp4`,
    operationName,
    prompt: enrichedPrompt,
    duration,
    aspectRatio,
    model: VEO_MODEL,
  };
}

async function submitVeoJob(apiKey, prompt, options) {
  const url = `${GEMINI_API_BASE}/models/${VEO_MODEL}:predictLongRunning?key=${apiKey}`;

  const body = {
    instances: [{ prompt }],
    parameters: {
      aspectRatio: options.aspectRatio,
      durationSeconds: options.duration,
      sampleCount: 1,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const rawText = await res.text();
  console.log(`📦 Veo submit status: ${res.status}`);
  console.log(`📦 Veo submit resposta: ${rawText.substring(0, 300)}`);

  if (!res.ok) {
    throw new Error(`Veo submit erro ${res.status}: ${rawText}`);
  }

  const data = JSON.parse(rawText);
  const operationName = data.name;
  if (!operationName) {
    throw new Error(`Veo não retornou operation name: ${rawText}`);
  }

  return operationName;
}

async function pollOperation(apiKey, operationName, maxAttempts = 60, intervalMs = 10000) {
  console.log(`⏳ Aguardando geração do vídeo (pode levar 2-5 min)...`);

  // Usar o endpoint de operations do Google
  const url = `${GEMINI_API_BASE}/${operationName}?key=${apiKey}`;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await delay(intervalMs);

    const res = await fetch(url);

    if (!res.ok) {
      console.warn(`⚠️  Poll ${attempt}/${maxAttempts} falhou: ${res.status}`);
      continue;
    }

    const data = await res.json();
    console.log(`   [${attempt}/${maxAttempts}] done: ${data.done || false}`);

    if (data.error) {
      throw new Error(`Veo falhou: ${JSON.stringify(data.error)}`);
    }

    if (data.done) {
      // Veo retorna URI de download (não base64)
      const samples = data.response?.generateVideoResponse?.generatedSamples || [];
      const videoUri = samples[0]?.video?.uri;

      if (!videoUri) {
        throw new Error(`Vídeo concluído mas URI não encontrada: ${JSON.stringify(data.response).substring(0, 300)}`);
      }

      return { type: "uri", uri: videoUri, apiKey };
    }
  }

  throw new Error(`Timeout: vídeo não gerado após ${(maxAttempts * intervalMs) / 1000}s`);
}

async function downloadVideoFromUri(uri, apiKey, filepath) {
  // A URI do Veo já inclui o endpoint — adicionar apenas a API key
  const downloadUrl = uri.includes("?") ? `${uri}&key=${apiKey}` : `${uri}?key=${apiKey}`;

  const res = await fetch(downloadUrl);
  if (!res.ok) throw new Error(`Download do vídeo falhou: ${res.status} ${await res.text()}`);

  const buffer = await res.arrayBuffer();
  fs.writeFileSync(filepath, Buffer.from(buffer));
}

function enrichVideoPrompt(prompt) {
  return `${prompt}. Visual style: cinematic, dynamic camera movement, professional quality. Setting: modern Brazilian private school. Mood: energetic, inspiring, authentic student engagement. Color palette: dark tones with vibrant red and amber accents. No text overlays, no logos. 4K quality.`;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
