/**
 * lib/validateEnv.js
 * Valida variáveis de ambiente obrigatórias antes do servidor subir.
 * Falha com exit(1) imediato se alguma obrigatória estiver ausente.
 */

import fs from "fs";

const REQUIRED = [
  // Claude (Agent 1, Agent 3 — direção criativa)
  "ANTHROPIC_API_KEY",
  // Gemini (Agent 3 — geração de imagens)
  "GOOGLE_AI_STUDIO_KEY",
  // Meta / Instagram (Agent 4)
  "META_ACCESS_TOKEN",
  "INSTAGRAM_ACCOUNT_ID",
  // Google Sheets (todos os agentes)
  "GOOGLE_SHEETS_ID",
  // Telegram (Agents 2, 3, 4 — aprovações)
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
];

const OPTIONAL_WITH_DEFAULTS = {
  FACEBOOK_PAGE_ID: "324076098182264",
  GOOGLE_SERVICE_ACCOUNT_KEY_PATH: ".secrets/google-service-account.json",
  PORT: "3000",
};

export function validateEnv() {
  // 1. Verifica variáveis obrigatórias
  const missing = REQUIRED.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("\n❌ ERRO DE CONFIGURAÇÃO — Variáveis de ambiente obrigatórias ausentes:");
    missing.forEach((key) => console.error(`   • ${key}`));
    console.error(
      "\n→ Configure essas variáveis no Railway em Settings → Variables e faça redeploy.\n"
    );
    process.exit(1);
  }

  // 2. Aplica defaults para opcionais não configuradas
  for (const [key, defaultVal] of Object.entries(OPTIONAL_WITH_DEFAULTS)) {
    if (!process.env[key]) {
      process.env[key] = defaultVal;
    }
  }

  // 3. Verifica autenticação Google — aceita JSON inline (Railway) ou arquivo local
  const hasJsonInline = !!process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const saPath = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH || ".secrets/google-service-account.json";
  const hasKeyFile = fs.existsSync(saPath);

  if (!hasJsonInline && !hasKeyFile) {
    console.error(`\n❌ ERRO — Autenticação Google não configurada.`);
    console.error("   Escolha uma das opções:");
    console.error("   • Railway/produção: defina GOOGLE_SERVICE_ACCOUNT_JSON com o conteúdo do JSON da service account");
    console.error(`   • Local: coloque o arquivo em ${saPath}\n`);
    process.exit(1);
  }

  console.log("✅ Variáveis de ambiente validadas.");
}
