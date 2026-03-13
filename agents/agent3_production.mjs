/**
 * agents/agent3_production.mjs
 * Agente 3 — Carousel Production Agent
 * Gamefik Content Engine
 *
 * Roda 1x por dia (padrão: 11:00)
 * 1) Seleciona o carrossel com status CONTEUDO APROVADO mais antigo
 * 2) Gera conteúdo completo dos 6 slides + legenda + hashtags
 * 3) Gera script .mjs para o Gemini e roda automaticamente
 * 4) Envia as 6 imagens ao Telegram para aprovação visual
 * 5) Na aprovação: atualiza status para CARROSSEL APROVADO + salva paths das imagens
 * 6) Na reprovação: atualiza status para IMAGENS REJEITADAS
 *
 * Publicação no Instagram é responsabilidade do Agent 4.
 *
 * Execução manual: node agents/agent3_production.mjs
 */

import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import * as sheets   from '../lib/sheets.mjs';
import * as notifier from '../lib/notifier.mjs';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT      = path.resolve(__dirname, '..');

const claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── GERAÇÃO DE CONTEÚDO COMPLETO ────────────────────────────────────────────

async function gerarConteudoCompleto(carrossel) {
  console.log('[agent3] Gerando conteúdo completo dos slides...');

  const prompt = `Você é Ogilvy, especialista em carrosseis virais para Instagram no segmento educacional brasileiro.

CARROSSEL A PRODUZIR:
- Tema: ${carrossel.tema}
- Ideia central: ${carrossel.ideia_central}
- Dor educacional: ${carrossel.dor_educacional}
- Público: ${carrossel.publico_alvo}
- Hook: ${carrossel.hook_slide1}

RESUMO DOS SLIDES:
1. ${carrossel.slide1_resumo}
2. ${carrossel.slide2_resumo}
3. ${carrossel.slide3_resumo}
4. ${carrossel.slide4_resumo}
5. ${carrossel.slide5_resumo}
6. ${carrossel.slide6_resumo}

CTA: ${carrossel.cta_final}

TAREFA: Expanda cada slide em conteúdo visual completo e otimizado.
O arco narrativo é: Hook → Problema → Revelação → Dado → Solução → Fechamento

Para cada slide, forneça:
- titulo: texto principal (máx 8 palavras, impactante)
- subtitulo: texto secundário (máx 15 palavras)
- corpo: bullet points ou texto do slide (máx 3 itens)
- destaque: número ou frase que se destaca visualmente (opcional)
- instrucao_visual: o que deve aparecer na ilustração

IMPORTANTE:
- Todo texto em português do Brasil com acentuação correta
- Slide 5 conecta naturalmente com a Gamefik — não forçado
- Slide 6 termina com pergunta para comentários
- Ritmo crescente de tensão do Slide 1 ao 4, resolução no 5 e 6
- Sem travessões (—), use vírgulas

Retorne JSON:
{
  "slides": [
    {
      "numero": 1,
      "titulo": "...",
      "subtitulo": "...",
      "corpo": ["item 1", "item 2"],
      "destaque": "...",
      "instrucao_visual": "..."
    }
  ],
  "legenda": "legenda completa para o Instagram (3-4 parágrafos, tom pessoal do Marcelo, termina com pergunta)",
  "hashtags": ["#educacao", "#gamificacao", ...],
  "alt_text": "descrição acessível do carrossel para Meta API"
}

Apenas o JSON, sem texto antes ou depois.`;

  const response = await claude.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4000,
    messages: [{ role: 'user', content: prompt }],
  });

  const texto = response.content[0].text.trim();
  const jsonMatch = texto.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Claude não retornou JSON válido');

  return JSON.parse(jsonMatch[0]);
}

// ─── LOGO GAMEFIK ─────────────────────────────────────────────────────────────
// A logo é enviada diretamente ao Gemini como inlineData em cada slide.
// Coloque o arquivo em: social-engine/assets/logo-gamefik.png

// ─── DIREÇÃO CRIATIVA: GERAÇÃO DE PROMPTS VISUAIS ────────────────────────────

/**
 * Usa o Claude como diretor criativo para arquitetar um conjunto de prompts
 * visuais únicos e coerentes para o carrossel. Cada carrossel recebe uma
 * identidade própria — nenhum template fixo por posição de slide.
 */
async function gerarPromptsVisuais(carrossel, conteudo, logoInstrucao) {
  console.log('[agent3] 🎨 Arquitetando identidade visual do carrossel...');

  const slidesResumo = conteudo.slides.map((s, i) => `
Slide ${i + 1} (${['CAPA','PROBLEMA','CONTEXTO','DADO DE IMPACTO','SOLUÇÃO','FECHAMENTO'][i]}):
  titulo: "${s.titulo}"
  subtitulo: "${s.subtitulo}"
  corpo: ${JSON.stringify(s.corpo || [])}
  destaque: "${s.destaque || ''}"
  instrucao_visual: "${s.instrucao_visual || ''}"
`).join('');

  const prompt = `Você é um diretor criativo sênior de Instagram, especialista em conteúdo B2B educacional brasileiro. Você combina o rigor visual de agências top com a linguagem direta e provocativa que gera engajamento em gestores escolares.

CARROSSEL A PRODUZIR:
Tema: ${carrossel.tema}
Ideia central: ${carrossel.ideia_central}
Dor educacional: ${carrossel.dor_educacional}
Público: ${carrossel.publico_alvo}

CONTEÚDO DOS SLIDES:
${slidesResumo}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IDENTIDADE VISUAL GAMEFIK — NÃO NEGOCIÁVEL:
• Formato obrigatório: imagem quadrada 1:1
• Estilo: minimalista premium, editorial, B2B educacional brasileiro
• Tipografia: Poppins — ExtraBold 800 para títulos, SemiBold 600 subtítulos, Regular 400 corpo
• Paleta: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• Ilustrações: flat vector 2D, personagens estilizados com traços limpos, sem fotorrealismo
• Espaço em branco generoso nas bordas, máximo 3 elementos visuais principais por slide
• Logo no rodapé de TODOS os slides: ${logoInstrucao}
• PROIBIDO: degradê escuro, fundo pesado, texto ilegível, elementos decorativos excessivos

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VOCABULÁRIO VISUAL QUE FUNCIONA (use como inspiração, não como template):
• Capa: split vertical (painel lilás com personagem flat vector + painel branco com texto), chip/hashtag discreto no topo, badge com dado numérico em aquamarine, muito espaço em branco. LIGHT e convidativa.
• Comparação: dois cards lado a lado ("ANTES / DEPOIS", dois cenários), bordas arredondadas, label bold no topo de cada card
• Metáfora visual: iceberg (visível / submerso), escada, funil, termômetro — o conceito precisa ser óbvio sem legenda
• Dados visuais: barras de progresso horizontais comparando X vs Y vs Z, ícone à esquerda de cada linha, dado numérico bold à direita
• Lista com ícones: emoji ou ícone flat vector à esquerda, texto bold + descrição menor, separadores finos entre itens
• Card de destaque: retângulo arredondado roxo #4B3786 com título branco + dado aquamarine + subtítulo branco, posicionado em 60% inferior ou lateral
• Pílula/badge: fundo aquamarine ou amarelo, texto bold dark, bordas totalmente arredondadas — para destacar números ou frases-chave
• Case/prova social: card roxo #4B3786 com estrela amarela no topo, nome do projeto bold branco, resultados em aquamarine

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUA TAREFA:

1. CONCEITO DO CARROSSEL: Defina UMA metáfora visual ou conceito temático que vai amarrar este carrossel (ex: "progresso vs estagnação", "problema oculto", "comparação de velocidade", etc.)

2. PROMPTS DOS 6 SLIDES: Para cada slide, crie um prompt detalhado e específico para geração de imagem por IA. Cada slide deve ter:
   - Layout próprio e criativo, adequado ao seu objetivo narrativo
   - Conceito visual único (não repita o mesmo layout em slides diferentes)
   - Todos os textos do slide explicitamente descritos e posicionados no layout
   - Instrução de ilustração específica e detalhada (o que aparece, onde, estilo exato)
   - Contexto narrativo completo — o slide deve ser compreensível sozinho, sem depender da legenda

REGRAS CRÍTICAS dos prompts:
   - Slide 1 (CAPA): OBRIGATORIAMENTE leve, convidativa, não sobrecarregada. Máximo um personagem flat vector + título + um dado de destaque. Fundo predominantemente branco ou lilás suave.
   - Slides 2-4: Use layouts variados — nunca a mesma estrutura em dois slides seguidos
   - Slide 5 (SOLUÇÃO): Deve mencionar ou sugerir visualmente a Gamefik/plataforma educacional
   - Slide 6 (FECHAMENTO): Termina com pergunta visual, CTA suave, sensação de abertura
   - TODOS: texto do slide integrado ao layout (não flutuante), rodapé com logo gamefik
   - Prompts em português, específicos o suficiente para o Gemini renderizar corretamente

PROIBIÇÕES ABSOLUTAS nos prompts (causam bugs visuais graves):
   - NUNCA mencione valores em pixels, pontos ou unidades de medida (ex: '48px', '24pt', '600px') — o modelo de imagem os renderiza como texto visível na imagem
   - NUNCA deixe um número ou dado solto sem seu contexto explicativo — 'Escolas com gamificação: -55% de ocorrências' é correto; '55%' sozinho não conta a história
   - NUNCA omita partes do texto do slide — se o slide tem título, subtítulo, corpo e destaque, todos devem aparecer no prompt com instrução de onde posicioná-los

Retorne SOMENTE este JSON (sem texto antes ou depois).
ATENÇÃO JSON: dentro dos valores de string, use APENAS aspas simples (') — nunca aspas duplas ("). Não use caracteres de controle nem quebras de linha dentro das strings. Cada prompt deve ser uma string contínua em uma única linha.

{
  "conceito": "descrição do conceito visual/metáfora do carrossel em 1-2 frases",
  "prompts": [
    "prompt completo e detalhado do slide 1 em uma única linha sem quebras",
    "prompt completo e detalhado do slide 2 em uma única linha sem quebras",
    "prompt completo e detalhado do slide 3 em uma única linha sem quebras",
    "prompt completo e detalhado do slide 4 em uma única linha sem quebras",
    "prompt completo e detalhado do slide 5 em uma única linha sem quebras",
    "prompt completo e detalhado do slide 6 em uma única linha sem quebras"
  ]
}`;

  const response = await claude.messages.create({
    model:      'claude-opus-4-6',
    max_tokens: 6000,
    messages:   [{ role: 'user', content: prompt }],
  });

  const texto     = response.content[0].text.trim();
  const jsonMatch = texto.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Claude não retornou JSON válido para prompts visuais');

  let resultado;
  try {
    resultado = JSON.parse(jsonMatch[0]);
  } catch (parseErr) {
    // Tentativa de recuperação: extrai conceito e prompts manualmente
    console.warn('[agent3] JSON malformado, tentando extração alternativa...');
    const conceitoMatch = jsonMatch[0].match(/"conceito"\s*:\s*"([^"]+)"/);
    const conceito = conceitoMatch ? conceitoMatch[1] : 'Identidade visual do carrossel';

    // Extrai o array de prompts via regex mais tolerante
    const promptsMatch = jsonMatch[0].match(/"prompts"\s*:\s*\[([\s\S]*)\]/);
    if (!promptsMatch) throw new Error(`Não foi possível recuperar prompts do JSON: ${parseErr.message}`);

    // Divide por elemento de array, tolerando quebras de linha e aspas
    const promptsRaw = promptsMatch[1];
    const prompts = [];
    let depth = 0, current = '', inStr = false, escape = false;
    for (const ch of promptsRaw) {
      if (escape) { current += ch; escape = false; continue; }
      if (ch === '\\') { current += ch; escape = true; continue; }
      if (ch === '"' && depth === 0) {
        if (inStr) { prompts.push(current); current = ''; inStr = false; }
        else { inStr = true; }
        continue;
      }
      if (inStr) current += ch;
    }

    resultado = { conceito, prompts };
    console.warn(`[agent3] Recuperados ${prompts.length} prompts por extração alternativa.`);
  }

  console.log(`[agent3] ✅ Conceito visual: "${resultado.conceito}"`);
  return resultado.prompts;
}

// ─── GERAÇÃO DO SCRIPT .MJS PARA GEMINI ──────────────────────────────────────

async function gerarScriptCarrossel(carrossel, conteudo) {
  console.log('[agent3] Gerando script .mjs para geração de imagens...');

  const slug    = slugify(carrossel.tema);
  const outDir  = `./output/carousel-${slug}`;
  const nomeArq = `generate_carousel_${slug}.mjs`;
  const caminho = path.join(ROOT, nomeArq);

  // Verifica se a logo existe localmente para enviar ao Gemini
  const logoPath  = path.join(ROOT, 'assets', 'logo-gamefik.png');
  const temLogo   = fs.existsSync(logoPath);

  const logoInstrucao = temLogo
    ? `use EXATAMENTE a logo fornecida na imagem anexa — não redesenhe nem recrie, posicione o logotipo original centralizado no rodapé`
    : `escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda, posicionado centralizado no rodapé`;

  // ── DIREÇÃO CRIATIVA: Claude arquiteta os prompts para este carrossel ──────
  const promptsVisuais = await gerarPromptsVisuais(carrossel, conteudo, logoInstrucao);

  // ── MONTA OS SLIDES COM PROMPTS GERADOS DINAMICAMENTE ─────────────────────
  const slidePrompts = conteudo.slides.map((slide, i) => {
    const promptBruto = promptsVisuais[i] || `Crie slide Instagram 1080x1080px. Título: "${slide.titulo}". Subtítulo: "${slide.subtitulo}". Estilo minimalista flat vector, paleta Gamefik roxo #4B3786 + aquamarine #55FCB9. Rodapé: logo gamefik.`;

    return `  // SLIDE ${i + 1} — ${['CAPA','PROBLEMA','CONTEXTO','DADO','SOLUÇÃO','FECHAMENTO'][i]}
  {
    prompt: \`${promptBruto.replace(/`/g, "'").replace(/\\/g, '\\\\')}\`,
    filename: "slide-${String(i + 1).padStart(2, '0')}.jpeg",
  }`;
  });

  const script = `/**
 * ${nomeArq}
 * Geração de imagens — Carrossel: ${carrossel.tema}
 * ID: ${carrossel.id}
 * Gerado pelo Agente 3 — Gamefik Content Engine
 *
 * Execução: node ${nomeArq}
 * Imagens salvas em: ${outDir}/
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const genAI      = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_KEY);
const OUT_DIR    = path.join(__dirname, '${outDir.replace('./', '')}');
const LOGO_PATH  = path.join(__dirname, 'assets', 'logo-gamefik.png');
const TEM_LOGO   = ${temLogo} && fs.existsSync(LOGO_PATH);

// Pré-carrega a logo uma vez para reusar em todos os slides
const LOGO_B64   = TEM_LOGO ? fs.readFileSync(LOGO_PATH).toString('base64') : null;

if (TEM_LOGO) {
  console.log('✅ Logo Gamefik carregada — será enviada ao Gemini em cada slide.');
} else {
  console.log('⚠️  Logo não encontrada em assets/logo-gamefik.png — slides usarão texto como logo.');
}

const SLIDES = [
${slidePrompts.join(',\n\n')}
];

async function gerarSlide(slide, index) {
  console.log(\`\\nGerando slide \${index + 1}/\${SLIDES.length}: \${slide.filename}\`);

  const model = genAI.getGenerativeModel({ model: 'gemini-3-pro-image-preview' });

  // Monta as parts: logo (se disponível) + prompt de texto
  const parts = [];
  if (LOGO_B64) {
    parts.push({
      inlineData: { mimeType: 'image/png', data: LOGO_B64 },
    });
  }
  parts.push({ text: slide.prompt });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
  });

  const resParts = result.response.candidates[0].content.parts;
  const imgPart  = resParts.find(p => p.inlineData?.mimeType?.startsWith('image'));

  if (!imgPart) {
    // Fallback: tenta extrair imagem de qualquer parte
    const anyImg = resParts.find(p => p.inlineData);
    if (!anyImg) throw new Error(\`Slide \${index + 1}: nenhuma imagem retornada pelo Gemini\`);
    const buffer = Buffer.from(anyImg.inlineData.data, 'base64');
    fs.writeFileSync(path.join(OUT_DIR, slide.filename), buffer);
  } else {
    const buffer = Buffer.from(imgPart.inlineData.data, 'base64');
    fs.writeFileSync(path.join(OUT_DIR, slide.filename), buffer);
  }

  console.log(\`  ✅ Salvo: \${slide.filename}\`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(\`\\n🎨 Gerando carrossel: ${carrossel.tema}\`);
  console.log(\`📁 Destino: \${OUT_DIR}\\n\`);

  let sucessos = 0;
  for (let i = 0; i < SLIDES.length; i++) {
    try {
      await gerarSlide(SLIDES[i], i);
      sucessos++;
      if (i < SLIDES.length - 1) {
        await new Promise(r => setTimeout(r, 3000)); // rate limit Gemini
      }
    } catch (err) {
      console.error(\`  ❌ Erro slide \${i + 1}:\`, err.message);
    }
  }

  console.log(\`\\n✅ \${sucessos}/\${SLIDES.length} slides gerados em \${OUT_DIR}/\`);
  if (sucessos > 0) {
    console.log('Arquivos:', fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.png')).join(', '));
  }
}

main().catch(console.error);
`;

  fs.writeFileSync(caminho, script, 'utf-8');
  console.log(`[agent3] Script gerado: ${nomeArq}`);
  return { nomeArq, outDir, slug };
}

// ─── AGUARDAR IMAGENS ────────────────────────────────────────────────────────

async function aguardarImagens(outDir, totalSlides = 6, timeoutMs = 30 * 60 * 1000) {
  console.log(`[agent3] Aguardando ${totalSlides} imagens em ${outDir}...`);

  const inicio  = Date.now();
  const caminho = path.join(ROOT, outDir);

  while (Date.now() - inicio < timeoutMs) {
    if (fs.existsSync(caminho)) {
      const arquivos = fs.readdirSync(caminho)
        .filter(f => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg'))
        .sort();

      if (arquivos.length >= totalSlides) {
        console.log(`[agent3] ✅ ${arquivos.length} imagens encontradas.`);
        return arquivos.map(f => path.join(caminho, f));
      }

      console.log(`[agent3] Aguardando... ${arquivos.length}/${totalSlides} imagens prontas.`);
    }

    // Verifica a cada 30 segundos
    await new Promise(r => setTimeout(r, 30 * 1000));
  }

  throw new Error(`Timeout: imagens não geradas em ${timeoutMs / 60000} minutos.`);
}

// Publicação movida para agents/agent4_publish.mjs

// Tempo máximo aguardando aprovação visual das imagens (10 minutos)
const IMAGEM_POLLING_TIMEOUT_MS  = 10 * 60 * 1000;
const IMAGEM_POLLING_INTERVAL_MS = 15 * 1000;

// ─── EXECUÇÃO PRINCIPAL ──────────────────────────────────────────────────────

async function run() {
  const inicio = Date.now();
  console.log(`\n${'='.repeat(50)}`);
  console.log(`[agent3] Iniciando — ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    // 1. Buscar carrossel com conteúdo aprovado mais antigo
    const todosPendentes = await sheets.getAll(sheets.SHEETS.CARROSSEIS);
    const pendentes = todosPendentes.filter(c =>
      c.status?.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase() === 'CONTEUDO APROVADO'
    );

    if (pendentes.length === 0) {
      console.log('[agent3] Nenhum carrossel com status CONTEUDO APROVADO encontrado.');
      await sheets.log('production', 'SKIP', 'Nenhum carrossel pendente de produção', Date.now() - inicio);
      return;
    }

    // FIFO: pega o mais antigo
    const carrossel = pendentes.sort((a, b) =>
      new Date(a.aprovado_em || a.created_at) - new Date(b.aprovado_em || b.created_at)
    )[0];

    console.log(`[agent3] Produzindo: ${carrossel.id} — "${carrossel.tema}"`);

    // 2. Gerar conteúdo completo dos slides
    const conteudo = await gerarConteudoCompleto(carrossel);

    // 3. Salvar legenda e hashtags no Sheets
    const legenda  = conteudo.legenda;
    const hashtags = conteudo.hashtags.join(' ');

    await sheets.update(sheets.SHEETS.CARROSSEIS, carrossel.id, {
      legenda:  legenda,
      hashtags: hashtags,
    });

    // 4. Gerar script .mjs para o Gemini
    const { nomeArq, outDir } = await gerarScriptCarrossel(carrossel, conteudo);
    const outDirAbs = path.join(ROOT, outDir);

    // 5. Rodar o script de geração de imagens automaticamente
    console.log(`[agent3] Rodando geração de imagens: node ${nomeArq}`);
    console.log('[agent3] Isso pode levar alguns minutos...');
    await notifier.send(`⚙️ Gerando imagens do carrossel *${carrossel.id}* via Gemini...\n_Aguarde, pode levar alguns minutos._`);

    try {
      execSync(`node ${nomeArq}`, {
        cwd:     ROOT,
        stdio:   'inherit',
        timeout: 10 * 60 * 1000,
      });
    } catch (err) {
      await notifier.sendPlain(`❌ Erro ao gerar imagens de ${carrossel.id}: ${err.message.slice(0, 200)}`);
      await sheets.log('production', 'ERROR', `Geração de imagens falhou: ${err.message}`, Date.now() - inicio, [carrossel.id]);
      return;
    }

    // 6. Coletar as imagens geradas
    const imagemPaths = fs.readdirSync(outDirAbs)
      .filter(f => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg'))
      .sort()
      .map(f => path.join(outDirAbs, f));

    if (imagemPaths.length === 0) {
      await notifier.sendPlain(`❌ Nenhuma imagem encontrada em ${outDir} após execução do script.`);
      await sheets.log('production', 'ERROR', `Nenhuma imagem em ${outDir}`, Date.now() - inicio, [carrossel.id]);
      return;
    }

    console.log(`[agent3] ${imagemPaths.length} imagens geradas. Enviando ao Telegram...`);

    // 7. Enviar imagens ao Telegram para aprovação visual
    await notifier.sendImageApprovalRequest(carrossel, imagemPaths);

    // 8. Polling aguardando aprovação visual
    console.log(`[agent3] Aguardando aprovação visual por até ${IMAGEM_POLLING_TIMEOUT_MS / 60000} minutos...`);
    const deadline = Date.now() + IMAGEM_POLLING_TIMEOUT_MS;
    let decisao    = null;

    while (Date.now() < deadline) {
      await new Promise(r => setTimeout(r, IMAGEM_POLLING_INTERVAL_MS));

      const resultados = await notifier.processCommands();
      const publicar   = resultados.find(r => r?.action === 'publicar'     && r?.id === carrossel.id);
      const reprovar   = resultados.find(r => r?.action === 'reprovar_img' && r?.id === carrossel.id);

      if (publicar) { decisao = 'publicar';     break; }
      if (reprovar) { decisao = 'reprovar_img'; break; }

      const restantes = Math.round((deadline - Date.now()) / 1000);
      console.log(`[agent3] Aguardando aprovação... (${restantes}s restantes)`);
    }

    if (!decisao) {
      console.log('[agent3] ⏳ Timeout: sem resposta sobre as imagens.');
      await notifier.send(
        `⏳ *Timeout de aprovação — ${carrossel.id}.*\n\n` +
        `As imagens foram geradas em \`${outDir}\`.\n` +
        `Rode o agente novamente para rever e aprovar.`
      );
      await sheets.log('production', 'WARN', `Timeout aprovação imagens: ${carrossel.id}`, Date.now() - inicio, [carrossel.id]);
      return;
    }

    if (decisao === 'reprovar_img') {
      console.log('[agent3] Imagens reprovadas. Status → IMAGENS REJEITADAS');
      await sheets.update(sheets.SHEETS.CARROSSEIS, carrossel.id, {
        status: 'IMAGENS REJEITADAS',
      });
      await sheets.log('production', 'WARN', `Imagens reprovadas: ${carrossel.id}`, Date.now() - inicio, [carrossel.id]);
      return;
    }

    // 9. Aprovado! → status CARROSSEL APROVADO + salva paths para o Agent 4 publicar
    await sheets.update(sheets.SHEETS.CARROSSEIS, carrossel.id, {
      status:       'CARROSSEL APROVADO',
      imagens_path: imagemPaths.join(','),
    });

    await notifier.send(
      `✅ *Carrossel ${carrossel.id} aprovado!*\n\n` +
      `_O Agent 4 vai publicar no Instagram na próxima execução diária._`
    );

    const duracao = Date.now() - inicio;
    await sheets.log('production', 'OK', `Carrossel aprovado para publicação: ${carrossel.id}`, duracao, [carrossel.id]);

    console.log(`\n[agent3] ✅ Concluído em ${Math.round(duracao / 1000)}s`);
    console.log(`[agent3] Status → CARROSSEL APROVADO. Agent 4 vai publicar.`);
    console.log('='.repeat(50) + '\n');

  } catch (err) {
    console.error('[agent3] ❌ Erro:', err.message);
    await sheets.log('production', 'ERROR', err.message, Date.now() - inicio);
    process.exit(1);
  }
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
    .replace(/(^-|-$)/g, '');
}

run();
