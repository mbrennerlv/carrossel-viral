#!/usr/bin/env node
/**
 * GAMEFIK — Carousel Image Generator
 * Tema: "Sua escola está perdendo para o TikTok"
 * Briefing: 09/03/2026 — Vídeo #1 de 17, Ângulo PROVOCATIVO
 * Público: B2B — Diretores e Coordenadores de escolas privadas K-12
 * Estratégia de referência Gamefik: C — CTA Suave no Fechamento
 *   Slides 1-5: conteúdo educacional puro, sem mencionar produto
 *   Slide 6: CTA suave + logo Gamefik discreto
 *
 * Modelo: gemini-3-pro-image-preview (Google Gemini)
 * Salva em: ./output/carousel-escola-tiktok/
 *
 * Como rodar: node generate_carousel_escola-tiktok.mjs
 */

import "dotenv/config";
import fs from "fs";
import path from "path";

const API_KEY = process.env.GOOGLE_AI_STUDIO_KEY;
const MODEL   = "gemini-3-pro-image-preview";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
const OUT_DIR = path.resolve("./output/carousel-escola-tiktok");

if (!API_KEY) {
  console.error("❌ GOOGLE_AI_STUDIO_KEY não configurada no .env");
  process.exit(1);
}

// ── BRAND_CONTEXT — inserido em todos os prompts ──────────────────────────────
const BRAND = `
REGRAS DE DESIGN OBRIGATÓRIAS:
- Formato: slide quadrado Instagram 1:1 (1080x1080px), proporção perfeita
- Estilo geral: clean, minimalista, editorial — como uma startup premium
- Tipografia: fonte Poppins em todos os textos
  * Títulos: Poppins ExtraBold (weight 800) — letras grandes, alto impacto
  * Subtítulos: Poppins SemiBold (weight 600)
  * Corpo: Poppins Regular (weight 400)
- Paleta Gamefik (máximo 2-3 cores por slide):
  * Aquamarine #55FCB9 — verde menta vibrante (cor principal de destaque)
  * Gigas #4B3786 — roxo profundo (cor de marca, fundos e texto)
  * Broom #FCEE21 — amarelo brilhante (números, dados, urgência)
  * Magenta #FF00FF — rosa neon (acento sparingly)
  * Tundora #424242 — cinza escuro (texto secundário)
- Layout: margens generosas (mínimo 48px), espaço em branco generoso, máximo 3 elementos visuais principais
- Ilustrações: flat vector 2D moderno, traços limpos, personagens estilizados, sem fotorrealismo
- Texto nos slides: legível até em miniatura (thumbnail do feed)
- PROIBIDO: degradê escuro dominante, fundos pesados, múltiplas camadas de cor escura
- IDIOMA: todo texto visível nos slides deve estar em português do Brasil com acentuação correta e completa.
  Exemplos obrigatórios: "atenção" (não "atencao"), "engajamento" com acento se necessário,
  "também" (não "tambem"), "você" (não "voce"), "não" (não "nao"), "solução" (não "solucao"),
  "progressão" (não "progressao"), "recompensa" corretamente grafada.
  NUNCA omitir acentos em nenhuma palavra portuguesa.
`.trim();

// ── 6 SLIDES — ARCO NARRATIVO ─────────────────────────────────────────────────
// Estratégia C: slides 1-5 educam sem vender, slide 6 CTA suave
// Arco: Hook Provocativo → Problema → Revelação → Dado → Solução → Fechamento

const SLIDES = [
  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — HOOK/CAPA
  // Layout bipartido padrão Gamefik, dado + provocação
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_01",
    prompt: `${BRAND}

Layout bipartido clássico Gamefik:

METADE ESQUERDA (40% da largura): card retangular alto com fundo lilás suave #F5F0FF, bordas
arredondadas 16px, centrado verticalmente. Dentro do card: ilustração flat vector 2D de um
estudante adolescente sentado em carteira escolar, cabeça levemente inclinada, olhar distante
e desengajado, expressão de tédio. Ao redor do estudante flutuam ícones pequenos de smartphone
e bolhas do TikTok, indicando que a atenção está em outro lugar. Traços limpos e minimalistas.

METADE DIREITA (60% da largura): fundo branco #FFFFFF, hierarquia de texto de cima para baixo:
1. Tag pequena em cápsula, fundo Aquamarine #55FCB9, texto Gigas #4B3786, Poppins SemiBold 13px:
   "ENGAJAMENTO ESCOLAR"
2. Título em Poppins ExtraBold 42px, cor #1A1A1A, 3 linhas curtas:
   Linha 1: "Sua escola"
   Linha 2: "está perdendo"
   Linha 3: "para o TikTok"
   Sob a palavra "TikTok" na linha 3: sublinhado espesso (5px) em Aquamarine #55FCB9
3. Subtítulo em Poppins Regular 15px, cor Tundora #424242:
   "Proibir o celular não resolve. Entenda por quê."
4. Pílula de dado: fundo #55FCB9, texto Poppins SemiBold 13px cor #1A1A1A:
   "68% não focam por mais de 9 min"

Canto inferior direito: logo "gamefik" em Poppins SemiBold 11px cor #4B3786, discreto.
Fundo geral: branco puro #FFFFFF com espaço em branco generoso.`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — PROBLEMA
  // Reconhecimento: "isso acontece na minha escola"
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_02",
    prompt: `${BRAND}

Fundo branco puro #FFFFFF.

PARTE SUPERIOR (55% do slide): bloco de texto com padding lateral 48px, alinhado à esquerda.
  Título em Poppins ExtraBold 40px, cor #1A1A1A:
  "A escola proibiu o celular."

  Logo abaixo, em Poppins SemiBold 24px, cor Gigas #4B3786:
  "Não resolveu."

  Espaço vertical de 20px.

  Três linhas em Poppins Regular 16px, cor Tundora #424242, cada uma em linha separada com
  espaçamento de linha confortável:
  "Os alunos continuaram desengajados."
  "As notas não subiram."
  "O professor continuou frustrado."

  Linha de tensão em Poppins SemiBold Italic 15px, cor Gigas #4B3786, com espaço acima:
  "E mesmo assim, o problema segue."

Separador horizontal sutil em cor #F5F0FF (3px de altura).

PARTE INFERIOR (45% do slide): ilustração flat vector 2D de sala de aula vista do fundo da
sala. Professor de costas escrevendo no quadro. Alunos sentados com expressões de tédio,
alguns com cabeça apoiada na mão, um olhando pela janela. Ambiente de cores frias e suaves.
Estilo clean e minimalista.`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 3 — REVELAÇÃO/INSIGHT
  // 4 cards com o design vencedor do TikTok vs escola
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_03",
    prompt: `${BRAND}

Fundo branco puro #FFFFFF.

TÍTULO no topo em Poppins ExtraBold 26px, cor #1A1A1A, padding lateral 48px:
"O TikTok vence porque tem um design que a escola não tem."

4 cards horizontais empilhados, espaçamento de 10px entre eles, cada card com:
  Altura aprox. 140px, fundo #F5F0FF, bordas arredondadas 10px.
  Borda esquerda de 5px colorida (cor única por card).
  Ícone flat vector pequeno à esquerda dentro do card.
  Título em Poppins SemiBold 16px cor #1A1A1A.
  Descrição em Poppins Regular 13px cor #424242.
  Número desbotado como textura decorativa à direita em Poppins ExtraBold 64px cor #E8E0F5.

Card 1, borda Aquamarine #55FCB9:
  Ícone de alvo/objetivo (círculo com ponto central).
  Título: "Objetivo claro"
  Descrição: "Cada vídeo tem propósito imediato. A aula, muitas vezes, não tem."
  Número: "01"

Card 2, borda Gigas #4B3786:
  Ícone de relâmpago.
  Título: "Feedback imediato"
  Descrição: "Curtidas em segundos. A nota chega semanas depois."
  Número: "02"

Card 3, borda Broom #FCEE21:
  Ícone de troféu.
  Título: "Recompensa real"
  Descrição: "O algoritmo recompensa atenção. A escola recompensa obediência."
  Número: "03"

Card 4, borda Magenta #FF00FF:
  Ícone de seta crescente.
  Título: "Progressão visível"
  Descrição: "Seguidores, views, nível. A escola tem: conteúdo, prova, nota."
  Número: "04"`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — DADO/MECANISMO
  // Número dominante, fundo escuro cinematográfico (único slide escuro)
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_04",
    prompt: `${BRAND}

Fundo azul-noite sólido #1A0D40 (cor plana, sem degradê, sem textura).

CENTRO DO SLIDE: número grande e dominante em Poppins ExtraBold 130px, cor Broom #FCEE21: "9"
Imediatamente abaixo do número: texto em Poppins SemiBold 26px, cor branco #FFFFFF: "minutos"
Abaixo, centralizado: frase de contexto em Poppins Regular 16px, cor #CCCCCC:
"É o tempo médio de foco de um estudante em sala de aula hoje"
Abaixo, em Poppins Regular Italic 13px, cor #888888: "Fonte: Stanford, 2025"

TERÇO INFERIOR: visualização comparativa lado a lado com espaçamento igual.
  Lado esquerdo:
    Ícone flat vector pequeno de prédio escolar em cor branca.
    Barra de progresso curta (25% de comprimento) preenchida em #444466 sobre trilho escuro.
    Label "Escola" em Poppins Regular 13px cor branca.

  Divisor vertical sutil (1px cor #333355) no centro.

  Lado direito:
    Ícone flat vector pequeno de smartphone em cor Broom #FCEE21.
    Barra de progresso longa (85% de comprimento) preenchida em Aquamarine #55FCB9 sobre trilho escuro.
    Label "TikTok" em Poppins Regular 13px cor #FCEE21.

  Legenda centralizada abaixo de ambos: "Tempo de atenção capturado" em Poppins Regular 11px cor #666688.`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — SOLUÇÃO (Estratégia C: conceitual, sem mencionar Gamefik)
  // Princípios do game design aplicados à educação
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_05",
    prompt: `${BRAND}

Fundo branco puro #FFFFFF.

TÍTULO no topo em Poppins ExtraBold 30px, cor #1A1A1A, padding lateral 48px:
"A solução não é proibir. É engajar com o mesmo design."

Subtítulo em Poppins Regular 15px, cor Tundora #424242:
"O game design já resolveu o problema do engajamento. A escola pode usar os mesmos princípios."

ILUSTRAÇÃO CENTRAL (40% do slide): flat vector 2D de sala de aula energizada e positiva.
Alunos com expressões animadas e engajadas, alguns com braços levantados com entusiasmo.
Professor sorrindo à frente, postura aberta e confiante. Ambiente vibrante com cores da paleta.
Estilo clean e moderno.

PARTE INFERIOR: 4 pílulas horizontais alinhadas em linha, com espaçamento igual entre elas.
  Pílula 1: fundo Aquamarine #55FCB9, texto Poppins SemiBold 14px cor #1A1A1A: "Missão clara"
  Pílula 2: fundo Gigas #4B3786, texto Poppins SemiBold 14px cor #FFFFFF: "Feedback rápido"
  Pílula 3: fundo Broom #FCEE21, texto Poppins SemiBold 14px cor #1A1A1A: "Conquistas reais"
  Pílula 4: fundo #EDE9F8, texto Poppins SemiBold 14px cor #4B3786: "Progressão visível"

Espaço em branco generoso entre todos os elementos.`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 6 — FECHAMENTO/CTA
  // Estratégia C: CTA suave, Gamefik aparece apenas como marca no rodapé
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_06",
    prompt: `${BRAND}

Fundo lilás muito suave #F5F0FF.

LADO ESQUERDO (35% da largura): ilustração flat vector 2D de um educador adulto (coordenador
ou diretor), postura confiante, expressão reflexiva e positiva, de pé com braços levemente
cruzados. Roupas profissionais sóbrias. Traços limpos, estilo minimalista.

LADO DIREITO E CENTRO (65% da largura): hierarquia de texto centralizada verticalmente.

  Frase principal em Poppins ExtraBold 34px, cor Gigas #4B3786, 3 linhas com impacto:
  Linha 1: "A escola que engaja"
  Linha 2: "não compete com o TikTok."
  Linha 3: "Ela usa a mesma lógica."
  Sublinhado espesso Aquamarine #55FCB9 (4px) abaixo de "mesma lógica" na linha 3.

  Espaço vertical de 20px.

  Card de engajamento: fundo branco #FFFFFF, borda sutil 1px cor #4B3786, bordas arredondadas
  12px, padding 16px, sombra suave.
    Ícone de balão de conversa em Aquamarine #55FCB9 no canto superior esquerdo do card.
    Texto em Poppins SemiBold 14px cor #1A1A1A:
    "Sua escola já usa algum elemento de gamificação? Me conta nos comentários."

  CTA suave abaixo do card em Poppins Regular 13px, cor #4B3786:
  "Quer aplicar isso? A gente pode ajudar. Link na bio."

RODAPÉ CENTRALIZADO: logo "gamefik" em Poppins SemiBold 14px cor #4B3786, com pequeno ícone
de estrela/jogo ao lado esquerdo. Discreto mas visível.`,
  },
];

// ── ENGINE DE GERAÇÃO ──────────────────────────────────────────────────────────

async function generateSlide(slide, index) {
  console.log(`\n🎨 Gerando ${slide.label}...`);

  const payload = {
    contents: [{
      parts: [{ text: slide.prompt }],
    }],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
      temperature: 1,
    },
  };

  const res = await fetch(API_URL, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API error ${res.status}: ${err}`);
  }

  const data     = await res.json();
  const parts    = data?.candidates?.[0]?.content?.parts ?? [];
  const imgPart  = parts.find(p => p.inlineData?.mimeType?.startsWith("image/"));

  if (!imgPart) {
    console.warn("  ⚠️  Sem imagem na resposta. Partes recebidas:", JSON.stringify(parts).slice(0, 200));
    return null;
  }

  const ext      = imgPart.inlineData.mimeType.split("/")[1] || "jpeg";
  const filename = `slide_${String(index + 1).padStart(2, "0")}.${ext}`;
  const filepath = path.join(OUT_DIR, filename);

  fs.writeFileSync(filepath, Buffer.from(imgPart.inlineData.data, "base64"));
  console.log(`  ✅ Salvo: ${filename}`);
  return filename;
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  console.log("🎮 GAMEFIK — Gerador de Carrossel");
  console.log("   Tema: Sua escola está perdendo para o TikTok");
  console.log("   Estratégia: C — CTA Suave no Fechamento");
  console.log(`   Modelo: ${MODEL}`);
  console.log(`   Slides: ${SLIDES.length}`);
  console.log(`   Destino: ${OUT_DIR}\n`);

  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    console.log(`📁 Pasta criada: ${OUT_DIR}`);
  }

  const results = [];

  for (let i = 0; i < SLIDES.length; i++) {
    try {
      const file = await generateSlide(SLIDES[i], i);
      results.push({ slide: i + 1, file, status: "ok" });
    } catch (err) {
      console.error(`  ❌ Erro no slide ${i + 1}: ${err.message}`);
      results.push({ slide: i + 1, file: null, status: "error", error: err.message });
    }

    if (i < SLIDES.length - 1) {
      console.log("   ⏳ Aguardando 4s antes do próximo slide...");
      await sleep(4000);
    }
  }

  console.log("\n" + "═".repeat(50));
  console.log("📊 RESULTADO FINAL:");
  results.forEach(r => {
    const icon = r.status === "ok" ? "✅" : "❌";
    console.log(`   ${icon} Slide ${r.slide}: ${r.file ?? r.error}`);
  });

  const ok    = results.filter(r => r.status === "ok").length;
  const total = results.length;
  console.log(`\n   ${ok}/${total} slides gerados com sucesso`);
  console.log(`   📁 Imagens em: ${OUT_DIR}`);
}

main().catch(console.error);
