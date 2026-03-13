/**
 * GAMEFIK — Video Service (Kling 3.0 via Kie.ai)
 *
 * Responsabilidade única: integração técnica com a API do Kie.ai.
 * Não contém lógica de prompt — use cinematic-prompt-engine.js para isso.
 *
 * Fluxo:
 *   createTask(prompt, options) → taskId
 *   checkStatus(taskId)         → { state, resultUrl? }
 *   getResult(taskId)           → videoUrl  (polling automático)
 *   generateKlingVideo(...)     → { filepath, videoUrl, taskId, ... }
 */

import fs from "fs";
import path from "path";

const KIE_BASE_URL   = "https://api.kie.ai/api/v1";
const KLING_MODEL    = "kling-3.0/video";
const POLL_INTERVAL  = 10_000;  // 10s entre cada check
const POLL_MAX       = 72;      // máx 12 minutos

// ── API PÚBLICA ────────────────────────────────────────────────────────────

/**
 * Cria uma task de geração de vídeo no Kling 3.0
 * @returns {string} taskId
 */
export async function createTask(prompt, options = {}) {
  const apiKey = getApiKey();
  const { mode = "std", duration = 10, shots, callBackUrl } = options;

  // Kling 3.0/video usa multi_shots — array de cenas cinematográficas.
  // Cada shot pode ter seu próprio prompt. Por padrão, usamos 1 shot com o prompt recebido.
  const multi_shots = shots ?? [{ prompt }];

  const body = {
    model: KLING_MODEL,
    input: {
      mode,
      duration,          // número: 5 ou 10 segundos
      multi_shots,       // obrigatório para kling-3.0/video
    },
  };

  if (callBackUrl) body.callBackUrl = callBackUrl;

  const res = await kiePost("/jobs/createTask", body, apiKey);
  const taskId = res.data?.taskId;

  if (!taskId) {
    throw new Error(`Kie.ai não retornou taskId. Resposta: ${JSON.stringify(res)}`);
  }

  return taskId;
}

/**
 * Consulta o status atual de uma task
 * @returns {{ state: string, resultUrl: string|null, raw: object }}
 */
export async function checkStatus(taskId) {
  const apiKey = getApiKey();

  const data = await kieGet(`/jobs/recordInfo?taskId=${taskId}`, apiKey);
  const record = data.data || {};

  let resultUrl = null;

  if (record.state === "success" && record.resultJson) {
    try {
      const result = JSON.parse(record.resultJson);
      resultUrl = result.resultUrls?.[0] ?? null;
    } catch {
      // resultJson malformado — não bloqueia
    }
  }

  return {
    state:     record.state,      // "waiting" | "success" | "fail"
    resultUrl,
    costTime:  record.costTime,
    failCode:  record.failCode,
    failMsg:   record.failMsg,
    raw:       record,
  };
}

/**
 * Aguarda a task concluir com polling automático
 * @returns {string} URL do vídeo gerado
 */
export async function getResult(taskId) {
  console.log(`⏳ Aguardando Kling 3.0 (taskId: ${taskId})...`);

  for (let attempt = 1; attempt <= POLL_MAX; attempt++) {
    await delay(POLL_INTERVAL);

    const { state, resultUrl, failCode, failMsg } = await checkStatus(taskId);
    console.log(`   [${attempt}/${POLL_MAX}] state: ${state}`);

    if (state === "success") {
      if (!resultUrl) throw new Error(`Kling success mas URL não encontrada para task ${taskId}`);
      return resultUrl;
    }

    if (state === "fail") {
      throw new Error(`Kling falhou — code: ${failCode}, msg: ${failMsg}`);
    }

    // state === "waiting" → continua polling
  }

  throw new Error(`Timeout: vídeo não gerado em ${(POLL_MAX * POLL_INTERVAL) / 60_000} minutos`);
}

/**
 * Orquestra o fluxo completo: prompt → task → poll → download → salva em disco
 * @returns {{ filepath, filename, taskId, videoUrl, prompt }}
 */
export async function generateKlingVideo(prompt, outputDir, filename, options = {}) {
  // Kie.ai não aceita prompts multi-linha — colapsar \n em espaço
  const flatPrompt = prompt.replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
  // Truncar se ainda muito longo
  const safePrompt = flatPrompt.length > 800 ? flatPrompt.substring(0, 800).trimEnd() + "." : flatPrompt;

  console.log(`🎬 Iniciando Kling 3.0 video generation...`);
  console.log(`   Prompt (${safePrompt.length} chars): ${safePrompt.substring(0, 120)}...`);

  // 1. Criar task (com retry para erros 500 transitórios)
  const maxRetries = 3;
  const retryDelay = 10_000;
  let taskId;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      taskId = await createTask(safePrompt, options);
      break;
    } catch (err) {
      const is500 = err.message.includes("code=500") || err.message.includes("erro 500");
      if (is500 && attempt < maxRetries) {
        console.warn(`⚠️  Kie.ai 500 transitório (tentativa ${attempt}/${maxRetries}). Aguardando ${retryDelay / 1000}s...`);
        await delay(retryDelay);
      } else {
        throw err;
      }
    }
  }

  console.log(`✅ Task criada: ${taskId}`);

  // 2. Polling até success
  const videoUrl = await getResult(taskId);
  console.log(`✅ Vídeo disponível: ${videoUrl}`);

  // 3. Download e salvar em disco
  fs.mkdirSync(outputDir, { recursive: true });
  const filepath = path.join(outputDir, `${filename}.mp4`);
  await downloadVideo(videoUrl, filepath);
  console.log(`✅ Vídeo salvo: ${filepath}`);

  return {
    filepath,
    filename:  `${filename}.mp4`,
    taskId,
    videoUrl,
    prompt,
    model:     KLING_MODEL,
  };
}

// ── HTTP HELPERS ───────────────────────────────────────────────────────────

async function kiePost(endpoint, body, apiKey) {
  const bodyStr = JSON.stringify(body);
  console.log(`📤 Kie.ai POST ${endpoint}`);
  console.log(`   Body: ${bodyStr.substring(0, 500)}`);

  const res = await fetch(`${KIE_BASE_URL}${endpoint}`, {
    method:  "POST",
    headers: {
      Authorization:  `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: bodyStr,
  });

  const text = await res.text();
  console.log(`📥 Kie.ai resposta ${res.status}: ${text.substring(0, 300)}`);

  if (!res.ok) {
    throw new Error(`Kie.ai POST ${endpoint} erro ${res.status}: ${text}`);
  }

  const data = JSON.parse(text);

  if (data.code !== 200) {
    throw new Error(`Kie.ai erro lógico: code=${data.code}, msg=${data.msg}`);
  }

  return data;
}

async function kieGet(endpoint, apiKey) {
  const res = await fetch(`${KIE_BASE_URL}${endpoint}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`Kie.ai GET ${endpoint} erro ${res.status}: ${text}`);
  }

  const data = JSON.parse(text);

  if (data.code !== 200) {
    throw new Error(`Kie.ai erro lógico: code=${data.code}, msg=${data.msg}`);
  }

  return data;
}

async function downloadVideo(url, filepath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download do vídeo falhou: ${res.status}`);

  const buffer = await res.arrayBuffer();
  fs.writeFileSync(filepath, Buffer.from(buffer));
}

function getApiKey() {
  const key = process.env.KIE_API_KEY || process.env.KIE_AI_API_KEY;
  if (!key) throw new Error("KIE_API_KEY não configurada no .env");
  return key;
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}
