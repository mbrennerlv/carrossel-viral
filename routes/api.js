/**
 * Gamefik CarrosselViral — API Routes
 * Dashboard de controle v1.0
 */

import express from 'express';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const execFileAsync = promisify(execFile);
const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

// ── Auth simples por token ─────────────────────────────────────
const DASHBOARD_TOKEN = process.env.DASHBOARD_TOKEN || 'gamefik2024';

export function authMiddleware(req, res, next) {
  const token =
    req.headers['x-dashboard-token'] ||
    req.query.token ||
    req.cookies?.dashboard_token;
  if (token === DASHBOARD_TOKEN) return next();
  return res.status(401).json({ error: 'Não autorizado' });
}

// ── Helpers Google Sheets ──────────────────────────────────────
async function getSheetsClient() {
  const { getClient } = await import('../lib/sheets.mjs');
  return getClient();
}

async function readSheetRows(sheets, range) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEETS_ID,
    range,
  });
  return res.data.values || [];
}

async function updateCell(sheets, range, value) {
  await sheets.spreadsheets.values.update({
    spreadsheetId: process.env.GOOGLE_SHEETS_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[value]] },
  });
}

// ── GET /api/health ────────────────────────────────────────────
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// ── GET /api/status ────────────────────────────────────────────
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const { getJobStatus } = await import('../scheduler/jobs.js');
    const jobs = getJobStatus();
    res.json({
      ok: true,
      jobs,
      env: {
        timezone: process.env.TZ || 'America/Sao_Paulo',
        sheetsId: process.env.GOOGLE_SHEETS_ID ? '✅ configurado' : '❌ ausente',
        anthropic: process.env.ANTHROPIC_API_KEY ? '✅' : '❌',
        googleAI: process.env.GOOGLE_AI_STUDIO_KEY ? '✅' : '❌',
        meta: process.env.META_ACCESS_TOKEN ? '✅' : '❌',
        telegram: process.env.TELEGRAM_BOT_TOKEN ? '✅' : '❌',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/carousels?status=pendente ─────────────────────────
router.get('/carousels', authMiddleware, async (req, res) => {
  try {
    const sheets = await getSheetsClient();
    const rows = await readSheetRows(sheets, 'Carrosseis!A:Z');

    if (!rows.length) return res.json({ carousels: [] });

    const [header, ...data] = rows;
    const idx = (col) => header.findIndex(h => h?.toLowerCase().includes(col));

    // Mapeamento flexível de colunas
    const colId     = idx('id');
    const colTema   = idx('tema') !== -1 ? idx('tema') : idx('título') !== -1 ? idx('título') : idx('assunto');
    const colStatus = idx('status');
    const colData   = idx('data') !== -1 ? idx('data') : idx('criado');
    const colScore  = idx('score') !== -1 ? idx('score') : idx('viral');
    const colSlides = idx('slides') !== -1 ? idx('slides') : idx('conteúdo');
    const colHook   = idx('hook');
    const colNota   = idx('nota') !== -1 ? idx('nota') : idx('observ');

    const statusFilter = req.query.status; // 'pendente', 'aprovado', 'rejeitado', ou vazio = todos

    const carousels = data
      .map((row, i) => ({
        rowIndex: i + 2, // 1-indexed + header
        id:       row[colId]     || `row-${i + 2}`,
        tema:     row[colTema]   || '(sem tema)',
        status:   row[colStatus] || 'pendente',
        data:     row[colData]   || '',
        score:    row[colScore]  || '',
        slides:   row[colSlides] || '',
        hook:     row[colHook]   || '',
        nota:     row[colNota]   || '',
      }))
      .filter(c => c.id && c.id !== '(sem tema)')
      .filter(c => !statusFilter || c.status?.toLowerCase() === statusFilter.toLowerCase());

    res.json({ carousels, total: carousels.length, header });
  } catch (err) {
    console.error('[api/carousels]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/carousels/:id/approve ───────────────────────────
router.post('/carousels/:id/approve', authMiddleware, async (req, res) => {
  try {
    const sheets = await getSheetsClient();
    const rows = await readSheetRows(sheets, 'Carrosseis!A:Z');

    const [header, ...data] = rows;
    const colId     = header.findIndex(h => h?.toLowerCase().includes('id'));
    const colStatus = header.findIndex(h => h?.toLowerCase().includes('status'));
    const colNota   = header.findIndex(h => h?.toLowerCase().includes('nota') || h?.toLowerCase().includes('observ'));

    const rowIndex = data.findIndex(r => r[colId] === req.params.id);
    if (rowIndex === -1) return res.status(404).json({ error: 'Carrossel não encontrado' });

    const sheetRow = rowIndex + 2;
    const statusCol = String.fromCharCode(65 + colStatus); // A=65
    await updateCell(sheets, `Carrosseis!${statusCol}${sheetRow}`, 'aprovado');

    // Salvar nota se enviada
    if (req.body?.nota && colNota !== -1) {
      const notaCol = String.fromCharCode(65 + colNota);
      await updateCell(sheets, `Carrosseis!${notaCol}${sheetRow}`, req.body.nota);
    }

    res.json({ ok: true, id: req.params.id, status: 'aprovado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/carousels/:id/reject ────────────────────────────
router.post('/carousels/:id/reject', authMiddleware, async (req, res) => {
  try {
    const sheets = await getSheetsClient();
    const rows = await readSheetRows(sheets, 'Carrosseis!A:Z');

    const [header, ...data] = rows;
    const colId     = header.findIndex(h => h?.toLowerCase().includes('id'));
    const colStatus = header.findIndex(h => h?.toLowerCase().includes('status'));
    const colNota   = header.findIndex(h => h?.toLowerCase().includes('nota') || h?.toLowerCase().includes('observ'));

    const rowIndex = data.findIndex(r => r[colId] === req.params.id);
    if (rowIndex === -1) return res.status(404).json({ error: 'Carrossel não encontrado' });

    const sheetRow = rowIndex + 2;
    const statusCol = String.fromCharCode(65 + colStatus);
    await updateCell(sheets, `Carrosseis!${statusCol}${sheetRow}`, 'rejeitado');

    if (req.body?.motivo && colNota !== -1) {
      const notaCol = String.fromCharCode(65 + colNota);
      await updateCell(sheets, `Carrosseis!${notaCol}${sheetRow}`, req.body.motivo);
    }

    res.json({ ok: true, id: req.params.id, status: 'rejeitado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/logs?lines=100 ────────────────────────────────────
// Usa buffer em memória (global.LOG_BUFFER) alimentado pelo server.js
// Fallback: tenta ler arquivo logs/app.log se o buffer não existir
router.get('/logs', authMiddleware, (req, res) => {
  const lines = parseInt(req.query.lines) || 100;

  // Prioridade 1: buffer em memória (Railway - stdout)
  if (global.LOG_BUFFER && global.LOG_BUFFER.length > 0) {
    const all = global.LOG_BUFFER;
    const recent = all.slice(-lines);
    return res.json({ logs: recent, total: all.length, source: 'memory' });
  }

  // Prioridade 2: arquivo de log (local)
  const logFile = path.join(ROOT, 'logs', 'app.log');
  if (fs.existsSync(logFile)) {
    try {
      const content = fs.readFileSync(logFile, 'utf8');
      const allLines = content.split('\n').filter(Boolean);
      const recent = allLines.slice(-lines);
      return res.json({ logs: recent, total: allLines.length, source: 'file' });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.json({ logs: [], total: 0, message: 'Nenhum log ainda. Rode um agente para começar.' });
});

// ── GET /api/crons ─────────────────────────────────────────────
router.get('/crons', authMiddleware, async (req, res) => {
  try {
    const configPath = path.join(ROOT, 'config', 'crons.json');
    const defaults = {
      agent1: { cron: '0 8 * * *',  label: 'Pesquisa',          enabled: true },
      agent2: { cron: '*/30 * * * *', label: 'Aprovações',       enabled: true },
      agent3: { cron: '0 11 * * *', label: 'Produção de imagens', enabled: true },
      agent4: { cron: '15 11 * * *', label: 'Publicação',        enabled: true },
    };
    const config = fs.existsSync(configPath)
      ? JSON.parse(fs.readFileSync(configPath, 'utf8'))
      : defaults;
    res.json({ crons: config });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/crons ─────────────────────────────────────────────
router.put('/crons', authMiddleware, async (req, res) => {
  try {
    const configPath = path.join(ROOT, 'config', 'crons.json');
    fs.mkdirSync(path.join(ROOT, 'config'), { recursive: true });
    fs.writeFileSync(configPath, JSON.stringify(req.body, null, 2));

    // Re-registrar jobs com nova config
    const { registerCronJobs } = await import('../scheduler/jobs.js');
    registerCronJobs(req.body);

    res.json({ ok: true, message: 'Crons atualizados. Novos horários ativos imediatamente.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/run/:agent ───────────────────────────────────────
router.post('/run/:agent', authMiddleware, async (req, res) => {
  const validAgents = ['agent1', 'agent2', 'agent3', 'agent4'];
  const agent = req.params.agent;

  if (!validAgents.includes(agent)) {
    return res.status(400).json({ error: 'Agente inválido. Use: agent1, agent2, agent3, agent4' });
  }

  const scriptMap = {
    agent1: 'agents/agent1_research.mjs',
    agent2: 'agents/agent2_approval_metrics.mjs',
    agent3: 'agents/agent3_production.mjs',
    agent4: 'agents/agent4_publish.mjs',
  };

  try {
    // Responde imediatamente e roda em background
    res.json({ ok: true, message: `▶ ${agent} iniciado`, agent, startedAt: new Date().toISOString() });

    execFileAsync('node', [scriptMap[agent]], {
      cwd: ROOT,
      timeout: 10 * 60 * 1000,
      env: { ...process.env },
    }).then(({ stdout }) => {
      console.log(`[dashboard] ${agent} concluído:`, stdout.slice(-200));
    }).catch((err) => {
      console.error(`[dashboard] ${agent} erro:`, err.message);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/login ────────────────────────────────────────────
router.post('/login', (req, res) => {
  const { token } = req.body;
  if (token === DASHBOARD_TOKEN) {
    res.cookie('dashboard_token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Token inválido' });
});

export default router;
