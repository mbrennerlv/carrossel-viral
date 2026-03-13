/**
 * GAMEFIK Social Engine — Microserviço 24/7
 *
 * Entry point principal para deploy em Railway/Render/Fly.io.
 * Mantém um servidor HTTP vivo (health check) e registra os
 * cron jobs que disparam a geração e publicação de conteúdo.
 */

import "dotenv/config";
import http from "http";
import { validateEnv } from "./lib/validateEnv.js";
import { registerCronJobs, getJobStatus } from "./scheduler/jobs.js";
import { log } from "./lib/logger.js";

// Valida env vars antes de qualquer coisa — falha rápido se incompleto
validateEnv();

const PORT = process.env.PORT || 3000;

// ── HTTP SERVER (health check exigido por Railway/Render) ──────────────────

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // GET /health — liveness probe
  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", uptime: process.uptime() }));
    return;
  }

  // GET /status — status dos jobs agendados
  if (url.pathname === "/status") {
    const status = getJobStatus();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(status, null, 2));
    return;
  }

  // POST /run — disparo manual de um job (útil para testes sem aguardar o cron)
  if (url.pathname === "/run" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const payload = JSON.parse(body || "{}");
        const { runJob } = await import("./scheduler/jobs.js");
        const result = await runJob(payload.job || "daily", payload);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ started: true, result }));
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, () => {
  log.info(`🚀 Gamefik Social Engine rodando na porta ${PORT}`);
  log.info(`   Health: http://localhost:${PORT}/health`);
  log.info(`   Status: http://localhost:${PORT}/status`);
  log.info(`   Run:    POST http://localhost:${PORT}/run`);
});

// ── REGISTRAR CRON JOBS ────────────────────────────────────────────────────

registerCronJobs();

// ── GRACEFUL SHUTDOWN ──────────────────────────────────────────────────────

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
  // Não mata o processo — mantém o serviço vivo
});

process.on("unhandledRejection", (reason) => {
  log.error("unhandledRejection:", reason);
});
