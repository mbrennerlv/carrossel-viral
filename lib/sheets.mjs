/**
 * lib/sheets.mjs
 * Wrapper completo para Google Sheets API v4
 * Gamefik Content Engine
 *
 * Uso:
 *   import * as sheets from './lib/sheets.mjs';
 *   const todos = await sheets.getAll('carrosseis');
 */

import { google } from 'googleapis';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ─── CONFIGURAÇÃO ────────────────────────────────────────────────────────────

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_ID;
// KEY_PATH usado apenas quando não há GOOGLE_SERVICE_ACCOUNT_JSON (ambiente local)
const KEY_PATH = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH
  ? path.resolve(__dirname, '..', process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH)
  : null;

// Nomes das abas
export const SHEETS = {
  CARROSSEIS: 'carrosseis',
  BLACKLIST:  'temas_blacklist',
  TOP:        'top_performers',
  CONFIG:     'config',
  LOGS:       'logs',
};

// Mapeamento de colunas da aba 'carrosseis' (baseado na planilha gerada)
const CARROSSEIS_COLS = [
  'id', 'created_at', 'tema', 'tema_macro', 'ideia_central',
  'dor_educacional', 'publico_alvo', 'objetivo_conteudo',
  'hook_slide1', 'slide1_resumo', 'slide2_resumo', 'slide3_resumo',
  'slide4_resumo', 'slide5_resumo', 'slide6_resumo', 'cta_final',
  'legenda', 'hashtags',
  'status', 'aprovado_em', 'reprovado_motivo', 'publicado_em',
  'post_link', 'post_id', 'imagens_path', 'fonte_pesquisa',
  'views', 'alcance', 'likes', 'comentarios', 'shares', 'salvamentos', 'metricas_em',
  'score_viralidade', 'score_real', 'score_engajamento',
  'embedding_hash', 'similar_ids', 'aprendizados', 'tags_extras',
];

const CONFIG_COLS = ['parametro', 'valor', 'tipo', 'descricao'];

// ─── CLIENTE GOOGLE ──────────────────────────────────────────────────────────

let _auth = null;
let _sheets = null;

async function getClient() {
  if (_sheets) return _sheets;

  // Suporta dois modos:
  // 1. GOOGLE_SERVICE_ACCOUNT_JSON — conteúdo do JSON como env var (Railway/produção)
  // 2. KEY_PATH — caminho para o arquivo .json (local)
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    _auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
  } else if (KEY_PATH) {
    _auth = new google.auth.GoogleAuth({
      keyFile: KEY_PATH,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
  } else {
    throw new Error(
      'Google Auth não configurado. Defina GOOGLE_SERVICE_ACCOUNT_JSON (Railway) ' +
      'ou GOOGLE_SERVICE_ACCOUNT_KEY_PATH (local).'
    );
  }

  _sheets = google.sheets({ version: 'v4', auth: _auth });
  return _sheets;
}

// ─── HELPERS INTERNOS ────────────────────────────────────────────────────────

/**
 * Converte array de valores em objeto usando mapeamento de colunas
 */
function rowToObject(row, cols) {
  const obj = {};
  cols.forEach((col, i) => {
    obj[col] = row[i] !== undefined ? String(row[i]).trim() : '';
  });
  return obj;
}

/**
 * Converte objeto em array de valores na ordem correta das colunas
 */
function objectToRow(obj, cols) {
  return cols.map(col => obj[col] !== undefined ? obj[col] : '');
}

/**
 * Retorna o mapeamento de colunas para uma aba
 */
function getColsForSheet(sheetName) {
  if (sheetName === SHEETS.CARROSSEIS) return CARROSSEIS_COLS;
  if (sheetName === SHEETS.CONFIG)     return CONFIG_COLS;
  return null; // para abas sem mapeamento fixo, retorna raw
}

/**
 * Busca todas as linhas de uma aba (sem cabeçalho)
 */
async function getRawRows(sheetName) {
  const client = await getClient();
  const res = await client.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${sheetName}!A2:AZ1000`, // começa na linha 2 (pula cabeçalho/grupo)
  });
  return res.data.values || [];
}

/**
 * Encontra a linha no Sheets pelo ID (coluna A)
 * Retorna o número da linha no Excel (1-based, incluindo cabeçalho)
 */
async function findRowIndexById(sheetName, id) {
  const client = await getClient();
  const res = await client.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${sheetName}!A:A`,
  });
  const rows = res.data.values || [];

  // Busca em todas as linhas (a partir de 1 para pular o cabeçalho de grupo)
  for (let i = 1; i < rows.length; i++) {
    if (rows[i]?.[0] === id) {
      return i + 1; // +1 porque Sheets é 1-indexed
    }
  }
  return null;
}

// ─── API PÚBLICA ─────────────────────────────────────────────────────────────

/**
 * Retorna todos os registros de uma aba como array de objetos
 * @param {string} sheetName - Nome da aba
 * @returns {Promise<Object[]>}
 */
export async function getAll(sheetName) {
  const rows = await getRawRows(sheetName);
  const cols = getColsForSheet(sheetName);

  if (!cols) return rows; // retorna raw para abas sem mapeamento

  // Para a aba carrosseis, pula linhas de seção (que começam com '—')
  return rows
    .filter(row => row[0] && !String(row[0]).startsWith('—'))
    .map(row => rowToObject(row, cols));
}

/**
 * Filtra registros por critérios
 * @param {string} sheetName
 * @param {Object} criteria - Ex: { status: 'APROVADO' } ou { status: 'APROVADO', publicado_em: '' }
 * @returns {Promise<Object[]>}
 */
export async function filter(sheetName, criteria) {
  const all = await getAll(sheetName);
  return all.filter(row =>
    Object.entries(criteria).every(([key, val]) => {
      if (val === null || val === '') return !row[key] || row[key] === '';
      return row[key] === String(val);
    })
  );
}

/**
 * Adiciona uma nova linha no final da aba
 * @param {string} sheetName
 * @param {Object} data - Objeto com os campos
 * @returns {Promise<void>}
 */
export async function append(sheetName, data) {
  const client = await getClient();
  const cols = getColsForSheet(sheetName);
  const row = cols ? objectToRow(data, cols) : Object.values(data);

  await client.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${sheetName}!A:A`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });
}

/**
 * Atualiza campos de uma linha existente pelo ID
 * @param {string} sheetName
 * @param {string} id - Valor da coluna 'id'
 * @param {Object} updates - Campos a atualizar
 * @returns {Promise<boolean>} true se encontrou e atualizou
 */
export async function update(sheetName, id, updates) {
  const client = await getClient();
  const cols = getColsForSheet(sheetName);
  const rowIndex = await findRowIndexById(sheetName, id);

  if (!rowIndex) {
    console.warn(`[sheets] ID não encontrado para update: ${id}`);
    return false;
  }

  // Atualiza apenas os campos fornecidos (cell by cell para não sobrescrever outros)
  if (cols) {
    const requests = Object.entries(updates).map(([key, val]) => {
      const colIndex = cols.indexOf(key);
      if (colIndex === -1) return null;
      const colLetter = colIndexToLetter(colIndex);
      return client.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${sheetName}!${colLetter}${rowIndex}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [[val]] },
      });
    }).filter(Boolean);

    await Promise.all(requests);
  }

  return true;
}

/**
 * Busca um registro pelo ID
 * @param {string} sheetName
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
export async function getById(sheetName, id) {
  const all = await getAll(sheetName);
  return all.find(row => row.id === id) || null;
}

/**
 * Retorna configurações como objeto chave-valor
 * Ex: { DAILY_CAROUSELS: '3', RESEARCH_CRON: '0 8 * * *', ... }
 * @returns {Promise<Object>}
 */
export async function getConfig() {
  const rows = await getRawRows(SHEETS.CONFIG);
  const config = {};
  rows.forEach(row => {
    if (row[0] && !String(row[0]).startsWith('—')) {
      config[row[0]] = row[1] !== undefined ? String(row[1]) : '';
    }
  });
  return config;
}

/**
 * Adiciona entrada no log de execuções
 * @param {string} agente - 'research' | 'approval' | 'production'
 * @param {string} resultado - 'OK' | 'WARN' | 'ERROR' | 'SKIP'
 * @param {string} detalhes
 * @param {number} duracaoMs - Duração em milissegundos
 * @param {string[]} idsAfetados
 */
export async function log(agente, resultado, detalhes, duracaoMs = 0, idsAfetados = []) {
  const client = await getClient();
  const row = [
    new Date().toISOString().replace('T', ' ').slice(0, 19),
    agente,
    resultado,
    detalhes,
    Math.round(duracaoMs / 1000),
    idsAfetados.join(', ') || '—',
  ];
  await client.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEETS.LOGS}!A:A`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });
}

/**
 * Retorna os top performers (score_real > threshold)
 * @param {number} threshold - Default 70
 */
export async function getTopPerformers(threshold = 70) {
  const all = await getAll(SHEETS.CARROSSEIS);
  return all.filter(r =>
    r.status === 'PUBLICADO' &&
    r.score_real &&
    parseFloat(r.score_real) >= threshold
  );
}

/**
 * Retorna IDs e hashes dos últimos N carrosseis (para anti-repetição)
 * @param {number} limit
 */
export async function getRecentHashes(limit = 90) {
  const all = await getAll(SHEETS.CARROSSEIS);
  return all
    .filter(r => r.embedding_hash)
    .slice(-limit)
    .map(r => ({ id: r.id, hash: r.embedding_hash, tema: r.tema, tema_macro: r.tema_macro }));
}

/**
 * Retorna temas na blacklist
 */
export async function getBlacklist() {
  const rows = await getRawRows(SHEETS.BLACKLIST);
  return rows
    .filter(r => r[1])
    .map(r => ({ id: r[0], tema: r[1], tema_macro: r[2], motivo: r[3] }));
}

// ─── HELPER INTERNO ──────────────────────────────────────────────────────────

function colIndexToLetter(index) {
  let letter = '';
  let n = index;
  while (n >= 0) {
    letter = String.fromCharCode((n % 26) + 65) + letter;
    n = Math.floor(n / 26) - 1;
  }
  return letter;
}
