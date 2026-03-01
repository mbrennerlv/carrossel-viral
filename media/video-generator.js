/**
 * GAMEFIK — Gerador de Vídeos com Kie.ai (Veo 3)
 * API: https://api.kie.ai
 * Documentação: https://docs.kie.ai
 */

import fs from "fs";
import path from "path";

const KIE_API_BASE = "https://api.kie.ai";

/**
 * Gera um vídeo curto para Reels/TikTok via Kie.ai (Veo 3)
 * Processo: submit job → poll status → download
 */
export async function generateVideo(videoPrompt, outputDir, filename, options = {}) {
  const apiKey = process.env.KIE_AI_API_KEY;
  if (!apiKey) throw new Error("KIE_AI_API_KEY não configurada no .env");

  const {
    duration = 6,           // segundos (5-8 para Reels)
    aspectRatio = "9:16",   // vertical para Instagram/TikTok
    model = "veo-3",        // modelo de vídeo
  } = options;

  console.log(`🎬 Enviando job de vídeo para Kie.ai...`);
  console.log(`   Modelo: ${model} | Duração: ${duration}s | Ratio: ${aspectRatio}`);

  // Enriquecer prompt com contexto da Gamefik
  const enrichedPrompt = enrichVideoPrompt(videoPrompt);

  // 1. Submeter job
  const jobId = await submitVideoJob(apiKey, enrichedPrompt, {
    duration,
    aspectRatio,
    model,
  });

  console.log(`✅ Job submetido: ${jobId}`);

  // 2. Aguardar conclusão (polling)
  const videoUrl = await pollVideoStatus(apiKey, jobId);

  console.log(`✅ Vídeo gerado: ${videoUrl}`);

  // 3. Download do vídeo
  fs.mkdirSync(outputDir, { recursive: true });
  const filepath = path.join(outputDir, `${filename}.mp4`);
  await downloadFile(videoUrl, filepath);

  console.log(`✅ Vídeo salvo: ${filepath}`);

  return {
    filepath,
    filename: `${filename}.mp4`,
    jobId,
    videoUrl,
    prompt: enrichedPrompt,
    duration,
    aspectRatio,
  };
}

async function submitVideoJob(apiKey, prompt, options) {
  const body = {
    prompt,
    duration: options.duration,
    aspect_ratio: options.aspectRatio,
    model: options.model,
  };

  const res = await fetch(`${KIE_API_BASE}/v1/video/generate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Kie.ai submit erro ${res.status}: ${err}`);
  }

  const data = await res.json();

  // Kie.ai retorna job_id ou task_id dependendo do endpoint
  const jobId = data.job_id || data.task_id || data.id;
  if (!jobId) throw new Error(`Kie.ai não retornou job_id: ${JSON.stringify(data)}`);

  return jobId;
}

async function pollVideoStatus(apiKey, jobId, maxAttempts = 60, intervalMs = 10000) {
  console.log(`⏳ Aguardando geração do vídeo (pode levar 2-5 min)...`);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await delay(intervalMs);

    const res = await fetch(`${KIE_API_BASE}/v1/video/status/${jobId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!res.ok) {
      console.warn(`⚠️  Status check ${attempt}/${maxAttempts} falhou: ${res.status}`);
      continue;
    }

    const data = await res.json();
    const status = data.status?.toLowerCase();

    console.log(`   [${attempt}/${maxAttempts}] Status: ${status}`);

    if (status === "completed" || status === "succeeded" || status === "success") {
      const videoUrl = data.video_url || data.output?.video_url || data.result?.url;
      if (!videoUrl) throw new Error(`Vídeo concluído mas URL não encontrada: ${JSON.stringify(data)}`);
      return videoUrl;
    }

    if (status === "failed" || status === "error") {
      throw new Error(`Geração de vídeo falhou: ${data.error || data.message || "erro desconhecido"}`);
    }

    // status: pending, processing, running — continua aguardando
  }

  throw new Error(`Timeout: vídeo não gerado após ${maxAttempts * intervalMs / 1000}s`);
}

async function downloadFile(url, filepath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download falhou: ${res.status}`);

  const buffer = await res.arrayBuffer();
  fs.writeFileSync(filepath, Buffer.from(buffer));
}

function enrichVideoPrompt(prompt) {
  return `
${prompt}

Visual style: cinematic, dynamic camera movement, professional quality.
Setting: modern Brazilian private school environment.
Mood: energetic, inspiring, authentic student engagement.
Color grading: dark tones with vibrant accent colors (red and amber highlights).
Avoid: text overlays (added in post), logos, generic stock footage aesthetic.
Quality: 4K, smooth motion, professional grade.
`.trim();
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Alternativa: Gera vídeo a partir de uma imagem (image-to-video)
 * Útil quando já temos uma imagem gerada pelo Imagen 3
 */
export async function generateVideoFromImage(imageUrl, prompt, outputDir, filename, options = {}) {
  const apiKey = process.env.KIE_AI_API_KEY;
  if (!apiKey) throw new Error("KIE_AI_API_KEY não configurada no .env");

  console.log(`🎬 Gerando vídeo a partir de imagem (image-to-video)...`);

  const body = {
    image_url: imageUrl,
    prompt: enrichVideoPrompt(prompt),
    duration: options.duration || 6,
    aspect_ratio: options.aspectRatio || "9:16",
  };

  const res = await fetch(`${KIE_API_BASE}/v1/video/image-to-video`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Kie.ai image-to-video erro ${res.status}: ${err}`);
  }

  const data = await res.json();
  const jobId = data.job_id || data.task_id || data.id;

  const videoUrl = await pollVideoStatus(apiKey, jobId);

  fs.mkdirSync(outputDir, { recursive: true });
  const filepath = path.join(outputDir, `${filename}.mp4`);
  await downloadFile(videoUrl, filepath);

  return { filepath, filename: `${filename}.mp4`, jobId, videoUrl };
}
