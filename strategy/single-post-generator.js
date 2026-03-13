/**
 * GAMEFIK — Gerador de Post Único
 * Gera copy + prompt de mídia para um único post (imagem ou vídeo)
 */

import { BRAND, HASHTAGS } from "../config/gamefik.js";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGemini(prompt) {
  const apiKey = process.env.GOOGLE_AI_STUDIO_KEY;
  if (!apiKey) throw new Error("GOOGLE_AI_STUDIO_KEY não configurada no .env");

  const system = `
Você é o copywriter da ${BRAND.name}, edtech B2B para escolas privadas K-12 no Brasil.
Posicionamento: "${BRAND.positioning}"
Público: donos de escola, diretores e coordenadores pedagógicos.
Tom: direto, provocativo, orientado a resultado. Sem clichês educacionais.
Idioma: português brasileiro.
  `.trim();

  const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.85,
        topP: 0.95,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",  // garante JSON puro, sem markdown
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API erro ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

function parseJSON(text) {
  // Com responseMimeType: "application/json", o Gemini retorna JSON puro.
  // Mantemos o fallback de limpeza de markdown por segurança.
  const clean = text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  try {
    return JSON.parse(clean);
  } catch (e) {
    throw new Error(`Falha ao parsear JSON do Gemini: ${e.message}\n\nResposta: ${text.substring(0, 400)}`);
  }
}

// ── POST COM IMAGEM ────────────────────────────────────────────────────────

export async function generateImagePostCopy(tema, plataforma = "instagram") {
  const isLinkedIn = plataforma === "linkedin";

  const prompt = `
Crie o copy completo para um POST DA GAMEFIK com imagem.

TEMA: ${tema}
PLATAFORMA: ${plataforma}
${isLinkedIn
  ? "LinkedIn: narrativo, profissional, pode ter quebras de linha. Máx 500 palavras."
  : "Instagram: dinâmico, direto, máx 150 palavras na legenda."}

Retorne APENAS este JSON (sem texto extra):
{
  "headline": "Primeira linha que para o scroll (máx 10 palavras)",
  "legenda": "Texto completo da legenda sem hashtags",
  "cta": "Call-to-action final (1 frase)",
  "hashtags": ["entre 8 e 12 hashtags relevantes, incluindo #Gamefik"],
  "imagePrompt": "Prompt detalhado em inglês para Imagen 4. Descreva: cena, composição, iluminação, paleta de cores (dark navy #1A1A2E, red #E94560, amber #F5A623), estilo, elementos específicos. NÃO mencione texto ou logo na imagem."
}
`.trim();

  const raw = await callGemini(prompt);
  return parseJSON(raw);
}

// ── POST COM VÍDEO ─────────────────────────────────────────────────────────

export async function generateVideoPostCopy(tema, plataforma = "instagram") {
  const prompt = `
Crie o copy e roteiro para um REELS/VÍDEO CURTO DA GAMEFIK (15-30 segundos).

TEMA: ${tema}
PLATAFORMA: ${plataforma}

Retorne APENAS este JSON (sem texto extra):
{
  "hook": "Frase de abertura nos primeiros 2s — deve prender imediatamente",
  "roteiro": [
    { "tempo": "0-5s",  "visual": "o que aparece na tela", "audio": "narração ou legenda" },
    { "tempo": "5-12s", "visual": "o que aparece na tela", "audio": "narração ou legenda" },
    { "tempo": "12-20s","visual": "o que aparece na tela", "audio": "narração ou legenda" },
    { "tempo": "20-25s","visual": "CTA visual",            "audio": "CTA falado ou legenda" }
  ],
  "legenda": "Texto completo da legenda para ${plataforma} (sem hashtags)",
  "cta": "Call-to-action final",
  "hashtags": ["entre 8 e 12 hashtags relevantes, incluindo #Gamefik"],
  "videoPrompt": "Prompt detalhado em inglês para gerar o vídeo via IA. Descreva: cena, atmosfera, movimento de câmera, paleta de cores escura com acentos vibrantes, estilo cinemático, contexto escolar brasileiro moderno. NÃO mencione texto ou logo."
}
`.trim();

  const raw = await callGemini(prompt);
  return parseJSON(raw);
}
