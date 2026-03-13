/**
 * GAMEFIK Social Engine — Microserviço 24/7
 *
 * Entry point principal para deploy em Railway/Render/Fly.io.
 * Mantém um servidor HTTP vivo (health check) e registra os
 * cron jobs que disparam a geração e publicação de conteúdo.
 */

import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { validateEnv } from "./lib/validateEnv.js";
import { registerCronJobs, getJobStatus, runJob } from "./scheduler/jobs.js";
import { log } from "./lib/logger.js";
import apiRouter from "./routes/api.js";

// Valida env vars antes de qualquer coisa — falha rápido se incompleto
validateEnv();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

// ── Buffer de logs em memória (para o dashboard) ───────────────────────────
// Captura todo output do stdout (pino escreve aqui) e mantém as últimas 500 linhas
const MAX_LOG_LINES = 500;
global.LOG_BUFFER = [];
const _origWrite = process.stdout.write.bind(process.stdout);
process.stdout.write = (chunk, encoding, callback) => {
  const line = (typeof chunk === "string" ? chunk : chunk.toString()).trim();
  if (line) {
    global.LOG_BUFFER.push(line);
    if (global.LOG_BUFFER.length > MAX_LOG_LINES) global.LOG_BUFFER.shift();
  }
  return _origWrite(chunk, encoding, callback);
};

const app = express();

// ── Middlewares ────────────────────────────────────────────────────────────
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// ── API Routes (dashboard) ─────────────────────────────────────────────────
app.use("/api", apiRouter);

// ── Rotas legadas (mantidas para compatibilidade) ──────────────────────────

// GET /health — liveness probe
app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// GET /status — status dos jobs agendados
app.get("/status", (req, res) => {
  const status = getJobStatus();
  res.json(status);
});

// POST /run — disparo manual de um job (útil para testes sem aguardar o cron)
app.post("/run", async (req, res) => {
  try {
    const payload = req.body || {};
    const result = await runJob(payload.job || "daily", payload);
    res.json({ started: true, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start Server ───────────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  log.info(`🚀 Gamefik Social Engine rodando na porta ${PORT}`);
  log.info(`   Health:    http://localhost:${PORT}/health`);
  log.info(`   Status:    http://localhost:${PORT}/status`);
  log.info(`   Run:       POST http://localhost:${PORT}/run`);
  log.info(`   Dashboard: http://localhost:${PORT}/`);
});

// ── Registrar Cron Jobs ────────────────────────────────────────────────────
registerCronJobs();

// ── Graceful Shutdown ──────────────────────────────────────────────────────
process.on("SIGTERM", () => {
  log.info("SIGTERM recebido — encerrando gracefully...");
  server.close(() => process.exit(0));
});

process.on("SIGINT", () => {
  log.info("SIGINT recebido — encerrando...");
  server.close(() => process.exit(0));
});

process.on("uncaughtException", (err) => {
  log.error("uncaughtException:", err);
});

process.on("unhandledRejection", (reason) => {
  log.error("unhandledRejection:", reason);
});
