/**
 * GAMEFIK — Gerador de Copy com Gemini API (Google AI Studio)
 * Usa gemini-2.0-flash para geração de copies estratégicas
 */

import { BRAND, CONTENT_PILLARS, VISUAL_GUIDELINES, HASHTAGS } from "../config/gamefik.js";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGemini(prompt, systemContext = "") {
  const apiKey = process.env.GOOGLE_AI_STUDIO_KEY;
  if (!apiKey) throw new Error("GOOGLE_AI_STUDIO_KEY não configurada no .env");

  const body = {
    system_instruction: {
      parts: [{ text: systemContext || buildSystemPrompt() }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.85,
      topP: 0.95,
      maxOutputTokens: 8192,
    },
  };

  const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API erro ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

function buildSystemPrompt() {
  return `
Você é o estrategista de conteúdo e copywriter da ${BRAND.name}.

SOBRE A EMPRESA:
${BRAND.mission}

POSICIONAMENTO:
"${BRAND.positioning}"

DIFERENCIAIS:
${BRAND.differentials.map((d) => `- ${d}`).join("\n")}

PÚBLICO-ALVO:
${BRAND.audiences.primary.join(", ")} — gestores de escolas privadas brasileiras K-12.

VOZ E TOM:
Personalidade: ${BRAND.tone.personality.join(", ")}
EVITAR: ${BRAND.tone.avoid.join(", ")}

BONS EXEMPLOS DE COPY:
${BRAND.tone.examples.good.map((e) => `"${e}"`).join("\n")}

REGRAS DE COPY:
1. Seja direto e provocativo — gestores escolares são ocupados e céticos
2. Use dados sempre que possível (pode ser hipotético mas realista para o contexto)
3. Nunca use clichês educacionais genéricos
4. O CTA deve ser específico e orientado a ação concreta
5. Adapte o registro para cada plataforma (LinkedIn = mais formal, Instagram = mais dinâmico)
6. Português brasileiro — sem formalismos excessivos
7. Máximo de emojis estratégicos — nunca decorativos
`.trim();
}

// ── GERADORES ESPECÍFICOS POR FORMATO ─────────────────────────────────────

export async function generateCarouselCopy(pillar, context = {}) {
  const pillarConfig = CONTENT_PILLARS.find((p) => p.id === pillar);
  const hook = pillarConfig?.hooks[Math.floor(Math.random() * pillarConfig.hooks.length)];

  const prompt = `
Crie o texto completo para um CARROSSEL do Instagram da Gamefik.

PILAR: ${pillarConfig?.name || pillar}
DESCRIÇÃO DO PILAR: ${pillarConfig?.description || ""}
TEMA/HOOK SUGERIDO: "${hook}"
CONTEXTO ADICIONAL: ${context.theme || "Geral"}

ESTRUTURA OBRIGATÓRIA (retorne em JSON):
{
  "slide1": {
    "headline": "Frase de gancho impactante (máx 7 palavras)",
    "subheadline": "Complemento que amplifica a curiosidade (máx 15 palavras)"
  },
  "slides": [
    {
      "numero": 2,
      "titulo": "Título do slide",
      "corpo": "Texto principal (2-3 frases concisas)",
      "destaque": "Dado ou frase destacada visualmente (opcional)"
    }
  ],
  "slide_final": {
    "cta": "Call-to-action direto",
    "instrucao": "O que o gestor deve fazer agora"
  },
  "caption": {
    "texto": "Caption completa para Instagram (max 150 palavras, sem hashtags)",
    "hashtags": ["lista de 10-15 hashtags relevantes incluindo as da marca"]
  },
  "imagePrompt": "Prompt detalhado em inglês para geração da imagem do slide 1 com Imagen 3"
}

Retorne APENAS o JSON, sem texto adicional.
`.trim();

  const raw = await callGemini(prompt);
  return parseJSON(raw);
}

export async function generateReelsCopy(pillar, platform = "instagram", context = {}) {
  const pillarConfig = CONTENT_PILLARS.find((p) => p.id === pillar);

  const prompt = `
Crie o roteiro completo para um REELS de 15-30 segundos da Gamefik para ${platform}.

PILAR: ${pillarConfig?.name || pillar}
TEMA: ${context.theme || pillarConfig?.hooks[0]}

ESTRUTURA OBRIGATÓRIA (retorne em JSON):
{
  "hook": "Primeira frase nos primeiros 2 segundos — deve prender imediatamente",
  "roteiro": [
    {
      "segundo": "0-3s",
      "visual": "O que aparece na tela",
      "naracao": "O que é dito ou aparece em legenda",
      "transicao": "Tipo de transição para o próximo"
    }
  ],
  "cta_final": "CTA nos últimos 3 segundos",
  "legendas": "Texto completo para legenda do reels (max 80 palavras)",
  "hashtags": ["10 hashtags"],
  "videoPrompt": "Prompt detalhado em inglês para geração de vídeo via Kie.ai (descreva: cena, atmosfera, movimento de câmera, paleta de cores, estilo)",
  "audioSugestao": "Tipo de trilha/áudio sugerido"
}

Retorne APENAS o JSON, sem texto adicional.
`.trim();

  const raw = await callGemini(prompt);
  return parseJSON(raw);
}

export async function generatePostCopy(pillar, platform = "instagram", context = {}) {
  const pillarConfig = CONTENT_PILLARS.find((p) => p.id === pillar);
  const isLinkedIn = platform === "linkedin";

  const prompt = `
Crie um POST ${isLinkedIn ? "longo para LinkedIn" : "para Instagram feed"} da Gamefik.

PILAR: ${pillarConfig?.name || pillar}
TEMA: ${context.theme || pillarConfig?.hooks[0]}
${isLinkedIn ? "LinkedIn: mais narrativo, profissional, pode usar quebras de linha e bullets. Máx 700 palavras." : "Instagram: dinâmico, direto, máx 150 palavras na caption."}

ESTRUTURA OBRIGATÓRIA (retorne em JSON):
{
  "headline": "Primeira linha — deve parar o scroll",
  "corpo": "Texto principal completo",
  "cta": "Call-to-action final",
  "hashtags": ["lista de hashtags"],
  "imagePrompt": "Prompt detalhado em inglês para Imagen 3 — descreva a imagem ideal para acompanhar esse post"
}

Retorne APENAS o JSON, sem texto adicional.
`.trim();

  const raw = await callGemini(prompt);
  return parseJSON(raw);
}

export async function generateWeeklyStrategy(weekContext = {}) {
  const prompt = `
Você é o estrategista de conteúdo da Gamefik.

Crie uma ESTRATÉGIA SEMANAL DE CONTEÚDO completa para as plataformas Instagram e LinkedIn.

CONTEXTO DA SEMANA: ${weekContext.theme || "Semana padrão — foco em geração de leads B2B"}
OBJETIVO PRINCIPAL: ${weekContext.objective || "Awareness entre diretores de escola + geração de demos"}

Para cada dia da semana (seg-sex), defina:
- Plataforma e formato
- Pilar de conteúdo
- Tema específico do post
- Ângulo narrativo único

Retorne em JSON:
{
  "semana": "descrição do tema da semana",
  "objetivo": "objetivo principal em 1 frase",
  "posts": [
    {
      "dia": "segunda",
      "plataforma": "instagram",
      "formato": "carrossel",
      "pilar": "resultado",
      "tema": "Tema específico",
      "angulo": "Ângulo narrativo único para esse post",
      "contexto": "Detalhes adicionais para o gerador"
    }
  ]
}

Retorne APENAS o JSON.
`.trim();

  const raw = await callGemini(prompt);
  return parseJSON(raw);
}

export async function generateImagePrompt(postType, pillar, theme) {
  const prompt = `
Crie um prompt detalhado em inglês para gerar uma imagem no Imagen 3 da Google para a Gamefik.

TIPO DE POST: ${postType}
PILAR: ${pillar}
TEMA: ${theme}

Diretrizes visuais da Gamefik:
- Estilo: ${VISUAL_GUIDELINES.imageStyle}
- Paleta: dark blue (#1A1A2E), vibrant red (#E94560), amber (#F5A623)
- NÃO usar: stock photos genéricos, rostos cortados, imagens muito "corporativas"

Retorne APENAS o prompt em inglês, nada mais. Seja específico sobre: composição, iluminação, paleta, elementos visuais, atmosfera, estilo fotográfico ou de ilustração.
`.trim();

  return await callGemini(prompt);
}

// ── HELPERS ────────────────────────────────────────────────────────────────

function parseJSON(text) {
  try {
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Erro ao parsear JSON do Gemini:", e.message);
    console.error("Raw text:", text);
    return { error: "Falha ao parsear resposta", raw: text };
  }
}

export async function generateHashtags(pillar, platform) {
  const branded = HASHTAGS.brand;
  const segment = HASHTAGS.segment.slice(0, 5);
  const broad = HASHTAGS.broad.slice(0, 3);
  return [...branded, ...segment, ...broad];
}
