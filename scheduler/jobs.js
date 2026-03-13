/**
 * scheduler/jobs.js
 * GAMEFIK Social Engine — Pipeline de 4 Agentes
 *
 * Agenda e executa os 4 agentes do pipeline de carrosseis:
 *
 *   Agent 1 — 08:00 todo dia   → Pesquisa temas, insere no Sheets
 *   Agent 2 — a cada 30min     → Processa aprovações/reprovações do Telegram
 *   Agent 3 — 11:00 todo dia   → Gera imagens via Gemini, aguarda aprovação visual
 *   Agent 4 — 11:15 todo dia   → Publica carrossel aprovado no Instagram
 *
 * Timezone: America/Sao_Paulo
 */

import cron from "node-cron";
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";
import { log } from "../lib/logger.js";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TZ = "America/Sao_Paulo";

// Estado em memória (exposto via GET /status)
const jobState = {
  lastRuns: {},
  errors: [],
};

// ── REGISTRO DOS CRON JOBS ─────────────────────────────────────────────────

export function registerCronJobs() {
  log.info("📅 Registrando cron jobs do pipeline de 4 agentes...");

  // Agent 1 — pesquisa diária às 08:00
  cron.schedule("0 8 * * *", () => runJob("agent1"), { timezone: TZ });

  // Agent 2 — polling de aprovações a cada 30 minutos
  cron.schedule("*/30 * * * *", () => runJob("agent2"), { timezone: TZ });

  // Agent 3 — produção de imagens às 11:00
  cron.schedule("0 11 * * *", () => runJob("agent3"), { timezone: TZ });

  // Agent 4 — publicação no Instagram às 11:15
  cron.schedule("15 11 * * *", () => runJob("agent4"), { timezone: TZ });

  log.info("✅ Cron jobs registrados", {
    jobs: [
      "agent1: pesquisa (08:00 diário)",
      "agent2: aprovações (a cada 30min)",
      "agent3: produção de imagens (11:00 diário)",
      "agent4: publicação Instagram (11:15 diário)",
    ],
    timezone: TZ,
  });
}

// ── EXECUÇÃO DE JOBS ───────────────────────────────────────────────────────

const AGENT_SCRIPTS = {
  agent1: "agents/agent1_research.mjs",
  agent2: "agents/agent2_approval_metrics.mjs",
  agent3: "agents/agent3_production.mjs",
  agent4: "agents/agent4_publish.mjs",
};

// Timeouts por agente (ms)
const AGENT_TIMEOUTS = {
  agent1:  5 * 60 * 1000,  //  5 min
  agent2:  5 * 60 * 1000,  //  5 min
  agent3: 20 * 60 * 1000,  // 20 min (geração de imagens via Gemini)
  agent4:  5 * 60 * 1000,  //  5 min
};

export async function runJob(jobName, params = {}) {
  const script = AGENT_SCRIPTS[jobName];
  if (!script) {
    throw new Error(
      `Job desconhecido: "${jobName}". Disponíveis: ${Object.keys(AGENT_SCRIPTS).join(", ")}`
    );
  }

  const startedAt = new Date().toISOString();
  log.info(`▶ Iniciando ${jobName}...`, { script });
  jobState.lastRuns[jobName] = { startedAt, status: "running", script };

  try {
    const scriptPath = path.join(ROOT, script);
    const timeout = AGENT_TIMEOUTS[jobName] || 10 * 60 * 1000;

    const { stdout, stderr } = await execFileAsync("node", [scriptPath], {
      cwd: ROOT,
      timeout,
      env: { ...process.env },
      maxBuffer: 10 * 1024 * 1024, // 10 MB buffer para outputs longos
    });

    if (stdout) log.info(`[${jobName}] stdout:`, stdout.slice(-2000));
    if (stderr) log.warn(`[${jobName}] stderr:`, stderr.slice(-1000));

    const finishedAt = new Date().toISOString();
    jobState.lastRuns[jobName] = {
      startedAt,
      finishedAt,
      status: "success",
      duration: elapsed(startedAt),
    };

    log.info(`✅ ${jobName} concluído em ${elapsed(startedAt)}`);
    return { job: jobName, status: "success" };

  } catch (err) {
    const finishedAt = new Date().toISOString();
    const errorMsg = err.stderr || err.message || String(err);

    jobState.lastRuns[jobName] = {
      startedAt,
      finishedAt,
      status: "error",
      error: errorMsg.slice(0, 500),
      duration: elapsed(startedAt),
    };

    jobState.errors.push({ job: jobName, error: errorMsg.slice(0, 300), at: finishedAt });
    if (jobState.errors.length > 20) jobState.errors.shift();

    log.error(`❌ ${jobName} falhou:`, errorMsg.slice(0, 500));
    throw err;
  }
}

// ── STATUS PÚBLICO (exposto via GET /status) ───────────────────────────────

export function getJobStatus() {
  return {
    service: "gamefik-social-engine",
    pipeline: "4-agents",
    uptime: `${Math.floor(process.uptime())}s`,
    timezone: TZ,
    agents: Object.entries(AGENT_SCRIPTS).map(([name, script]) => ({
      name,
      script,
      schedule: { agent1: "08:00 diário", agent2: "a cada 30min", agent3: "11:00 diário", agent4: "11:15 diário" }[name],
      lastRun: jobState.lastRuns[name] || null,
    })),
    recentErrors: jobState.errors.slice(-5),
  };
}

// ── HELPER ─────────────────────────────────────────────────────────────────

function elapsed(since) {
  return `${((Date.now() - new Date(since)) / 1000).toFixed(1)}s`;
}
