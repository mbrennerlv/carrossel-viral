/**
 * GAMEFIK — Cinematic Prompt Engine
 *
 * Responsabilidade única: transformar uma copy de redes sociais
 * em um prompt cinematográfico ideal para Kling 3.0/video.
 *
 * Regras absolutas:
 *   - Nunca inclui texto em tela
 *   - Nunca inclui fala ou narração
 *   - Foco em sons, trilha, atmosfera e atuação física
 *   - Sempre descreve câmera, luz e ambientação
 *   - 12 segundos de cena ultra-realista
 */

// ── CONFIGURAÇÕES POR CONTEXTO ─────────────────────────────────────────────

const CAMERA_STYLES = {
  engagement:  "slow push-in on subject's face, shallow depth of field, slight handheld warmth",
  result:      "wide establishing shot transitioning to medium close-up, smooth dolly movement",
  methodology: "overhead to eye-level tilt, revealing environment progressively",
  culture:     "medium shot with subtle rack focus, observational documentary style",
  provocation: "tight close-up, static frame, subject fills screen — confrontational composition",
};

const LIGHT_TEMPERATURES = {
  morning:   "soft warm natural light, 5600K, golden-hour diffusion through windows",
  afternoon: "balanced cool-warm mix, 4200K, clean institutional lighting with natural fill",
  dramatic:  "low-key side lighting, 3200K, strong shadow contrast, cinematic ratio 2.39:1",
  neutral:   "clean soft-box natural light, 5000K, even exposure, documentary realism",
};

const SOUND_TEXTURES = {
  school:     "ambient school hallway: distant voices, subtle footsteps on tile, HVAC hum",
  classroom:  "quiet classroom: pencil on paper, chair shift, muffled outdoor sounds",
  outdoor:    "school courtyard: birds, distant traffic, breeze through leaves, children far away",
  intimate:   "near-silent interior: breath sounds, subtle room tone, emotional stillness",
};

const GAMEFIK_ENVIRONMENTS = [
  "modern private school in São Paulo — clean architecture, warm wood tones, natural light corridors",
  "well-lit Brazilian classroom with colorful educational displays, organized desks, large windows",
  "school common area with students in uniform moving purposefully, motivated energy",
  "school director's office — bookshelves, diplomas, warm desk lamp, professional but human",
];

// ── BUILDER PRINCIPAL ──────────────────────────────────────────────────────

/**
 * Transforma uma copy de redes sociais em prompt cinematográfico para Kling 3.0
 * @param {string} copy - Texto do post/legenda da Gamefik
 * @param {object} options - Opções de customização
 * @returns {string} Prompt otimizado para Kling 3.0/video
 */
export function buildCinematicPrompt(copy, options = {}) {
  const {
    cameraStyle    = CAMERA_STYLES.engagement,
    lightTemp      = LIGHT_TEMPERATURES.afternoon,
    soundTexture   = SOUND_TEXTURES.school,
    environment    = GAMEFIK_ENVIRONMENTS[0],
    emotionalArc   = "subtle shift from neutral focus to quiet satisfaction",
    characterAge   = "student aged 13-16",
    duration       = 12,
  } = options;

  return buildCinematicPromptRaw({
    concept: extractSceneConcept(copy),
    cameraStyle,
    lightTemp,
    soundTexture,
    environment,
    emotionalArc,
    characterAge,
    duration,
  });
}

/**
 * Builder de baixo nível — recebe todos os parâmetros explícitos
 * Útil quando o orquestrador quer controle total sobre o prompt
 */
export function buildCinematicPromptRaw({
  concept,
  cameraStyle,
  lightTemp,
  soundTexture,
  environment,
  emotionalArc,
  characterAge = "student aged 13-16",
  duration = 12,
}) {
  return `
Cinematic ${duration}-second ultra-realistic scene. No text on screen. No subtitles. No spoken dialogue. No narration.

SCENE CONCEPT:
${concept}

ENVIRONMENT:
${environment}

CHARACTER:
${characterAge}, Brazilian, wearing school uniform. Natural behavior — not posed, not acting for camera. Authentic micro-expressions and subtle body language conveying internal emotional state.

CAMERA:
${cameraStyle}. No cuts. Single continuous take.

LIGHTING:
${lightTemp}. No artificial-looking lighting. Motivated by environment sources only.

SOUND DESIGN (no dialogue):
${soundTexture}. Subtle score: minimalist piano or soft strings, low in the mix, emotional but not manipulative. Sound rises gently from 0 to full by second 3.

EMOTIONAL ARC:
${emotionalArc}. The emotion is felt, never stated. Show it only through eyes, posture, hands, breath.

TECHNICAL:
Cinematic aspect ratio 9:16. 4K resolution. Film grain texture, very subtle. Color grade: warm shadows, slightly desaturated highlights. Ultra-realistic skin texture and fabric detail. No CGI aesthetic — pure photoreal documentary quality.

STRICTLY FORBIDDEN:
No text overlays. No speech bubbles. No logos. No brand names visible. No phone screens with text. No subtitles. No narration. No dialogue.
  `.trim();
}

// ── HELPERS ────────────────────────────────────────────────────────────────

/**
 * Extrai o conceito visual principal de uma copy de redes sociais
 * Remove elementos de texto (hashtags, CTAs, URLs) e foca na emoção central
 */
function extractSceneConcept(copy) {
  const cleaned = copy
    .replace(/#\w+/g, "")           // remove hashtags
    .replace(/https?:\/\/\S+/g, "") // remove URLs
    .replace(/\b(clique|acesse|saiba mais|link na bio|agende|fale conosco)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  // Pegar as primeiras 2-3 frases como conceito
  const sentences = cleaned.split(/[.!?]/).filter(s => s.trim().length > 10);
  return sentences.slice(0, 2).join(". ").trim() || cleaned.substring(0, 200);
}

/**
 * Seleciona opções de prompt baseadas no pilar de conteúdo
 */
export function getPromptOptionsForPillar(pillar = "engagement") {
  const map = {
    resultado:    { cameraStyle: CAMERA_STYLES.result,      lightTemp: LIGHT_TEMPERATURES.morning,   soundTexture: SOUND_TEXTURES.classroom },
    metodologia:  { cameraStyle: CAMERA_STYLES.methodology, lightTemp: LIGHT_TEMPERATURES.afternoon, soundTexture: SOUND_TEXTURES.school    },
    cultura:      { cameraStyle: CAMERA_STYLES.culture,     lightTemp: LIGHT_TEMPERATURES.neutral,   soundTexture: SOUND_TEXTURES.outdoor   },
    gestao:       { cameraStyle: CAMERA_STYLES.result,      lightTemp: LIGHT_TEMPERATURES.dramatic,  soundTexture: SOUND_TEXTURES.intimate  },
    provocacao:   { cameraStyle: CAMERA_STYLES.provocation, lightTemp: LIGHT_TEMPERATURES.dramatic,  soundTexture: SOUND_TEXTURES.intimate  },
  };

  return map[pillar] || { cameraStyle: CAMERA_STYLES.engagement, lightTemp: LIGHT_TEMPERATURES.afternoon, soundTexture: SOUND_TEXTURES.school };
}
