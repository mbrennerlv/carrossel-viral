#!/usr/bin/env node
/**
 * GAMEFIK — Carousel Image Generator
 * Tema: "O Duolingo tem 128M usuários. Sua escola tem alunos entediados."
 *
 * Modelo: gemini-3-pro-image-preview (Google Gemini — Nano Banana Pro)
 * Salva em: ./output/carousel-duolingo/
 *
 * Como rodar: node generate_carousel.mjs
 */

import "dotenv/config";
import fs from "fs";
import path from "path";

const API_KEY = process.env.GOOGLE_AI_STUDIO_KEY;
// Modelos disponíveis para geração de imagem (em ordem de preferência):
// - gemini-3-pro-image-preview      → Nano Banana Pro (atual, melhor qualidade)
// - gemini-3.1-flash-image-preview  → Nano Banana 2 (mais rápido)
// - gemini-2.5-flash-image-preview  → anterior (pode estar desativado)
const MODEL   = "gemini-3-pro-image-preview";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
const OUT_DIR = path.resolve("./output/carousel-duolingo");

if (!API_KEY) {
  console.error("❌ GOOGLE_AI_STUDIO_KEY não configurada no .env");
  process.exit(1);
}

// ── ESTILO BASE GAMEFIK ───────────────────────────────────────────────────────
// Filosofia: clean, editorial, moderno — como Notion meets Instagram premium.
// Fundo claro na maioria dos slides. Acentos vibrantes com moderação.
// Tipografia Poppins domina. Espaço em branco é aliado.

const BRAND = `
REGRAS DE DESIGN OBRIGATÓRIAS:
- Formato: slide quadrado Instagram 1:1 (1080×1080px), proporção perfeita
- Estilo geral: clean, minimalista, editorial — como uma startup premium do Vale do Silício
- Tipografia: fonte Poppins em todos os textos
  * Títulos: Poppins ExtraBold (weight 800) — letras grandes, alto impacto
  * Subtítulos: Poppins SemiBold (weight 600)
  * Corpo: Poppins Regular (weight 400)
- Paleta Gamefik (usar com critério — no máximo 2-3 cores por slide):
  * Aquamarine #55FCB9 — verde menta vibrante (cor principal de destaque)
  * Gigas #4B3786 — roxo profundo (cor de marca, fundos escuros e texto)
  * Broom #FCEE21 — amarelo brilhante (números, dados, urgência)
  * Magenta #FF00FF — rosa neon (acento sparingly)
  * Tundora #424242 — cinza escuro (texto secundário)
  * Preto quase puro #0D0820 (slides escuros cinematográficos)
- Layout:
  * Margens generosas (mínimo 48px em todos os lados)
  * Espaço em branco é luxo — não preencha tudo
  * Hierarquia clara: o leitor sabe o que ler primeiro em 1 segundo
  * Máximo 3 elementos visuais principais por slide
- Ilustrações: flat vector 2D moderno, traços limpos, personagens stylizados
  * Sem fotorrealismo, sem stock photography, sem efeitos 3D excessivos
  * Paleta de ilustração alinhada às cores Gamefik
- Texto nos slides: DEVE ser legível até em miniatura (thumbnail do feed)
- PROIBIDO: glassmorphism pesado, sombras excessivas, poluição visual, degradês bagunçados, bordas decorativas desnecessárias
- IDIOMA: todo texto visível nos slides deve estar em português do Brasil com acentuação correta e completa
  Exemplos obrigatórios: "diagnóstico" (não "diagnostico"), "gamificação" (não "gamificacao"),
  "consequência" (não "consequencia"), "acadêmica" (não "academica"), "você" (não "voce"),
  "também" (não "tambem"), "não" (não "nao"). NUNCA omitir acentos em nenhuma palavra portuguesa.
`.trim();

// ── 6 SLIDES — ARCO NARRATIVO ────────────────────────────────────────────────
// Cada prompt descreve o slide como se fosse um briefing de design para um
// designer de Figma. Layout, tipografia, cores e texto exatos definidos.

const SLIDES = [
  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — CAPA/HOOK
  // O slide mais importante. Para o scroll. Título chamativo + coruja do Duolingo.
  // Design: fundo branco, divisão visual esquerda/direita, clean e impactante.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 1,
    label: "Capa — O que o Duolingo sabe",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik, edtech brasileira de gamificação escolar.

${BRAND}

CONCEITO: A capa perfeita que para o scroll. Contraste limpo entre o sucesso do Duolingo e a realidade das escolas. Sem bagunça visual.

FUNDO: Branco puro (#FFFFFF). Limpo, premium, sem texturas pesadas.

DIVISÃO DO SLIDE — duas metades lado a lado:

METADE ESQUERDA (45% da largura):
- Fundo levemente lilás claro (#F5F0FF) arredondado como uma card
- Centro: coruja do Duolingo — personagem icônico, redondo, verde (#58CC02), olhos grandes expressivos, bico pequeno laranja, asas curtas. Flat vector 2D limpo, traços suaves. Expressão animada/feliz/vencedora.
- A coruja segura um tablet brilhante mostrando uma barra de XP #55FCB9 preenchida
- Flutuando ao redor da coruja: estrela dourada ★, chama laranja 🔥 pequena, texto "+500 XP" em Broom #FCEE21 bold
- A coruja ocupa 65% da altura desta metade

METADE DIREITA (55% da largura):
- Fundo branco puro
- Topo: tag/pílula pequena com borda #4B3786, texto "#gamificação" em Poppins SemiBold #4B3786
- Título principal em 3 linhas, Poppins ExtraBold, cor #1A1A2E, grande e bold:
  Linha 1: "O que o"
  Linha 2: "Duolingo" — com sublinhado grosso em Aquamarine #55FCB9 abaixo desta palavra
  Linha 3: "sabe."
- Espaço respeitoso entre título e subtítulo
- Subtítulo em Poppins Regular, cor #4B3786, menor:
  "Que a sua escola"
  "ainda não aplicou."
- Linha horizontal fina #55FCB9 (2px) como separador abaixo do subtítulo
- Número pequeno em destaque: "128M usuários" em pílula com fundo #55FCB9 e texto #1A1A2E bold

RODAPÉ: "gamefik" em Poppins Bold #4B3786, canto inferior direito, tamanho pequeno e elegante.

BORDA DO SLIDE: nenhuma. Fundo branco vai até a borda.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — O ESPELHO
  // Arco narrativo novo: o Duolingo teve o MESMO problema que a escola tem hoje.
  // Isso cria identificação sem culpar a escola. A virada começa aqui.
  // Design: fundo branco, dois cards espelho lado a lado com "=" no centro.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 2,
    label: "O Espelho — O Duolingo teve o mesmo problema",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O educador descobre que o Duolingo enfrentou exatamente o mesmo problema que a escola enfrenta hoje. Identificação por espelho. A escola não está sozinha nisso.

FUNDO: Branco puro (#FFFFFF).

TOPO DO SLIDE (padding lateral 48px):
- Tag/pílula pequena, fundo #4B3786, texto branco Poppins SemiBold 11px: "2013 — DUOLINGO"
- Título principal, Poppins ExtraBold #1A1A2E, grande, centralizado:
  Linha 1: "O Duolingo tinha"
  Linha 2: "o mesmo problema"
  Linha 3: "que a sua escola."
- Subtítulo Poppins Regular #424242 16px, centralizado:
  "80% dos usuários sumiam em 24 horas."

ÁREA CENTRAL — dois cards lado a lado, símbolo "=" ao centro:

Card ESQUERDO (40% da largura, fundo #EDE9F8, borda 2px arredondada #4B3786):
  Label topo: "DUOLINGO, 2013" Poppins SemiBold 10px #4B3786
  Ilustração flat vector 2D: smartphone com tela escura, usuário de costas indo embora, expressão entediada, traços simples
  Número grande: "80%" Poppins ExtraBold Broom #FCEE21
  Texto abaixo: "abandonavam" Poppins Regular 12px #424242
  Texto menor: "em 24 horas" Poppins Regular 10px #888888

Símbolo "=" no centro do slide: Poppins ExtraBold 36px #4B3786, centralizado verticalmente entre os dois cards

Card DIREITO (40% da largura, fundo #EDE9F8, borda 2px arredondada #4B3786):
  Label topo: "SUA ESCOLA, HOJE" Poppins SemiBold 10px #4B3786
  Ilustração flat vector 2D: aluno sentado em carteira, postura curvada, olhar perdido para o lado, traços simples
  Número grande: "?" Poppins ExtraBold Broom #FCEE21
  Texto abaixo: "alunos que somem" Poppins Regular 12px #424242
  Texto menor: "mentalmente" Poppins Regular 10px #888888

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno e discreto.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 3 — A VIRADA
  // A decisão que mudou tudo: parar de criar conteúdo, começar a projetar comportamento.
  // 4 decisões concretas da virada de 2014. Conteúdo completamente novo.
  // Design: fundo branco, 4 cards, badge de contexto temporal no topo.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 3,
    label: "A Virada — O que o Duolingo decidiu fazer",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: A decisão que mudou tudo. Duolingo parou de criar mais conteúdo e começou a projetar comportamento. Quatro decisões práticas que qualquer educador consegue entender e querer aplicar.

FUNDO: Branco puro (#FFFFFF).

TOPO DO SLIDE:
- Tag/pílula fundo Gigas #4B3786, texto branco Poppins SemiBold 11px centralizado: "A VIRADA DE 2014"
- Título Poppins ExtraBold #1A1A2E, centralizado:
  Linha 1: "Eles pararam de criar"
  Linha 2: "conteúdo. Começaram"
  Linha 3: "a projetar comportamento."
- Linha separadora 2px Aquamarine #55FCB9, largura 50% do slide, centralizada

ÁREA CENTRAL: 4 cards horizontais empilhados com 8px de espaçamento entre eles.
Cada card: fundo #F8F6FF arredondado, borda esquerda sólida 5px colorida, padding interno 13px.

Card 1, borda Aquamarine #55FCB9:
  Ícone flat vector: relâmpago cor #55FCB9, compacto
  Título: "RESPOSTA IMEDIATA" Poppins Bold 13px #1A1A2E
  Descrição: "Certo ou errado agora, não na prova de sexta." Poppins Regular 11px #424242

Card 2, borda Broom #FCEE21:
  Ícone flat vector: escudo com check cor #FCEE21, compacto
  Título: "FALHAR É SEGURO" Poppins Bold 13px #1A1A2E
  Descrição: "Errar não tem punição. Só tem próxima tentativa." Poppins Regular 11px #424242

Card 3, borda Magenta #FF00FF:
  Ícone flat vector: barra de progresso preenchida cor #FF00FF, compacto
  Título: "PROGRESSO VISÍVEL" Poppins Bold 13px #1A1A2E
  Descrição: "O aluno vê exatamente onde está e para onde vai." Poppins Regular 11px #424242

Card 4, borda Gigas #4B3786:
  Ícone flat vector: estrela cor #FCEE21, compacto
  Título: "RECOMPENSA REAL" Poppins Bold 13px #1A1A2E
  Descrição: "O cérebro precisa de sinais rápidos para criar hábito." Poppins Regular 11px #424242

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — O RESULTADO
  // O antes e o depois. Dado de transformação radical, não stat genérica.
  // Design: fundo sólido #1A0D40, split visual ANTES→DEPOIS + dado de profundidade.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 4,
    label: "O Resultado — De abandono a 600M usuários",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O antes e o depois. O dado que prova que projetar comportamento funciona. Visual de transformação: de fracasso a escala global.

FUNDO: Azul-noite sólido #1A0D40. Cor plana, sem degradê, sem textura. Apenas a cor pura.

TOPO (padding 48px, centralizado):
- Texto Poppins SemiBold 15px branco #FFFFFF:
  "O resultado de redesenhar o engajamento"

ÁREA CENTRAL — dois blocos lado a lado separados por seta:

Bloco ANTES (45% da largura, fundo #2A1A5E arredondado, padding 20px):
  Label "ANTES" Poppins SemiBold 10px cor #AAAACC
  Número "80%" Poppins ExtraBold 52px Broom #FCEE21
  Texto "abandonavam" Poppins Regular 13px branco
  Texto "em 24 horas" Poppins Regular 11px #AAAACC
  Ilustração flat vector: ícone de usuário saindo pela porta, traços simples cor #AAAACC

Seta grossa → Aquamarine #55FCB9, tamanho médio, centralizada entre os blocos

Bloco DEPOIS (45% da largura, fundo #0A2E25 arredondado, padding 20px):
  Label "HOJE" Poppins SemiBold 10px cor #55FCB9
  Número "600M" Poppins ExtraBold 52px Aquamarine #55FCB9
  Texto "usuários ativos" Poppins Regular 13px branco
  Texto "em 2024" Poppins Regular 11px #AAAACC
  Ilustração flat vector: ícone de usuário subindo escada, traços simples cor #55FCB9

ÁREA INFERIOR (separada por linha 1px #2A1A5E, padding 48px):
- Dado de aprofundamento centralizado:
  Texto Poppins Regular 13px branco: "Usuário médio:"
  Número "34 min/dia" Poppins ExtraBold 26px Broom #FCEE21 (em destaque, inline)
  Texto continuando: "voluntariamente, sem prova, sem obrigação."
  Poppins Regular Italic 11px cor #AAAACC

RODAPÉ: "gamefik" Poppins Bold branco a 60% opacidade, canto inferior direito.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — A PONTE
  // Gamefik como aplicação direta dos mesmos princípios dentro da escola.
  // Título novo: "E se a sua escola tivesse o mesmo motor?"
  // Design: fundo claro, app mockup + alunos engajados.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 5,
    label: "A Ponte — O mesmo motor na sua escola",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O educador pensa "eu quero isso na minha escola". Gamefik apresentada como a aplicação direta dos mesmos princípios que transformaram o Duolingo, adaptados para a sala de aula brasileira.

FUNDO: Branco levíssimo (#FAFAFA).

TOPO (padding lateral 48px):
- Título, Poppins ExtraBold #1A1A2E, grande:
  Linha 1: "E se a sua escola"
  Linha 2: "tivesse o mesmo"
  Linha 3: "motor?"
- Subtítulo Poppins Regular #4B3786 15px:
  "A Gamefik aplica o design do Duolingo"
  "dentro da sala de aula brasileira."

DOIS TERÇOS INFERIORES, divididos lado a lado:

LADO ESQUERDO (mockup do app, 45% da largura):
- Card de smartphone bordas arredondadas 18px, sombra suave leve
- Interior do card: fundo roxo escuro #1A0D40
- Header do card: "MISSÃO DO DIA" Poppins SemiBold #55FCB9 pequeno, ícone alvo branco à esquerda
- Corpo: texto branco pequeno "Complete o módulo de Álgebra..." (truncado com reticências)
- Barra de progresso: 65% preenchida em #55FCB9 sobre fundo #333
- Rodapé do card: ícone moeda dourada + "150 XP" em #FCEE21 Poppins Bold + chama + "12 dias"

LADO DIREITO (sala transformada, 55% da largura):
- Ilustração flat vector 2D: 3 alunos em carteiras, postura reta, expressões engajadas e animadas
- Silhuetas em tons lilás e roxo, tablets emitindo luz Aquamarine #55FCB9 suave
- Flutuando acima dos alunos: "+200 XP" Poppins Bold #FCEE21 com estrelinhas
- Badge pequeno: anel de progresso #55FCB9 + texto "85% da turma ativa" branco tiny
- Pílula topo direito, fundo Aquamarine #55FCB9, texto #1A1A2E Poppins SemiBold pequeno: "STREAK ATIVO"

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 6 — CTA
  // Reposiciona a relação escola/app: não é competição, é aprendizado.
  // Frase nova: "Não competir com o Duolingo. Aprender com ele."
  // Design: fundo CLARO lilás suave, frase poderosa, card de engajamento.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 6,
    label: "CTA — Não competir. Aprender.",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O slide que é salvo e mandado no grupo de gestores escolares. Frase que ressignifica a relação escola/app: não é competição, é aprendizado. O slide final SEMPRE tem fundo claro.

FUNDO: Lilás muito suave #F5F0FF. Limpo, claro, acolhedor.

COMPOSIÇÃO CENTRAL, padding lateral 56px:

Frase principal em 3 linhas, Poppins ExtraBold grande e impactante, centralizado:
  Linha 1: "Não competir" — cor Gigas #4B3786
  Linha 2: "com o Duolingo." — cor #1A1A2E
  Linha 3: "Aprender com ele." — cor Aquamarine #55FCB9

Separador horizontal 3px Aquamarine #55FCB9, largura 50% do slide, centralizado, espaço acima e abaixo

Subtítulo 1, Poppins SemiBold 16px #4B3786, centralizado:
  "Esse é o princípio por trás da Gamefik."

Subtítulo 2, Poppins Regular Italic 13px #666688, centralizado:
  "Gamificação pedagógica para escolas que querem"
  "alunos que escolhem estudar."

ILUSTRAÇÃO: pequena ilustração flat vector 2D no canto inferior esquerdo do slide, discreto. Educador adulto confiante segurando tablet levemente, postura aberta e positiva. Cores roxo #4B3786 e lilás. Traços simples e minimalistas.

CARD DE ENGAJAMENTO (centralizado, acima do rodapé, largura 85% do slide):
- Retângulo arredondado, fundo branco #FFFFFF, borda 1px #4B3786, padding 16px, sombra muito leve
- Ícone balão de conversa Aquamarine #55FCB9 à esquerda
- Texto Poppins SemiBold 13px #1A1A2E: "O que mais desafia o engajamento na sua escola?"
- Subtexto Poppins Regular 11px #888888: "Me conta nos comentários."

Linha de CTA abaixo do card, Poppins Regular 12px #4B3786, centralizada:
  "Quer aplicar isso agora? Chama no direct."

RODAPÉ: logo "gamefik" centralizado, Poppins Bold #4B3786, tamanho médio e visível.
`.trim(),
  },
];

// ── GENERATE FUNCTION (Gemini 3 Pro Image) ───────────────────────────────────

async function generateImage(prompt, outputPath, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    console.log(`   Tentativa ${attempt}/${retries}...`);

    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["IMAGE"],
        },
      }),
    });

    const text = await res.text();

    if (!res.ok) {
      console.error(`   ⚠️  Status ${res.status}: ${text.substring(0, 300)}`);
      if (attempt < retries) {
        console.log(`   ⏳ Aguardando 8s antes de tentar novamente...`);
        await delay(8000);
        continue;
      }
      throw new Error(`API erro ${res.status} após ${retries} tentativas`);
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Resposta inválida da API: ${text.substring(0, 200)}`);
    }

    // Extrair parte de imagem da resposta Gemini
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find(p => p.inlineData?.mimeType?.startsWith("image/"));

    if (!imagePart) {
      // Verificar se há mensagem de erro ou texto na resposta
      const textPart = parts.find(p => p.text);
      const errMsg = textPart?.text ?? JSON.stringify(data).substring(0, 300);
      console.error(`   ⚠️  Sem imagem na resposta: ${errMsg}`);
      if (attempt < retries) {
        await delay(8000);
        continue;
      }
      throw new Error(`API não retornou imagem após ${retries} tentativas`);
    }

    const imageBuffer = Buffer.from(imagePart.inlineData.data, "base64");
    const ext = imagePart.inlineData.mimeType.split("/")[1] || "png";
    const finalPath = outputPath.replace(/\.\w+$/, `.${ext}`);

    fs.writeFileSync(finalPath, imageBuffer);
    const kb = Math.round(imageBuffer.length / 1024);
    console.log(`   ✅ Salvo: ${path.basename(finalPath)} (${kb} KB)`);
    return finalPath;
  }
}

// ── MAIN ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🎮 GAMEFIK — Carousel Image Generator");
  console.log(`   Modelo: ${MODEL} (Nano Banana Pro)`);
  console.log(`   Saída:  ${OUT_DIR}\n`);

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const results = [];

  for (const slide of SLIDES) {
    console.log(`\n🎨 Gerando Slide ${slide.id}/6 — ${slide.label}`);

    const outputPath = path.join(OUT_DIR, `slide_${String(slide.id).padStart(2, "0")}.png`);

    try {
      const saved = await generateImage(slide.prompt, outputPath);
      results.push({ slide: slide.id, label: slide.label, status: "success", path: saved });
    } catch (err) {
      console.error(`   ❌ Erro: ${err.message}`);
      results.push({ slide: slide.id, label: slide.label, status: "error", error: err.message });
    }

    if (slide.id < SLIDES.length) {
      console.log("   ⏳ Aguardando 4s...");
      await delay(4000);
    }
  }

  // Resumo
  console.log("\n" + "─".repeat(60));
  console.log("📊 RESULTADO:");
  const ok    = results.filter(r => r.status === "success").length;
  const erros = results.filter(r => r.status === "error").length;
  console.log(`   ✅ ${ok} slides gerados com sucesso`);
  if (erros) console.log(`   ❌ ${erros} erros`);
  console.log(`\n📁 Imagens salvas em: ${OUT_DIR}`);

  const manifest = {
    tema: "Duolingo vs Escola — O que o app sabe que a escola não sabe",
    modelo: MODEL,
    geradoEm: new Date().toISOString(),
    slides: results,
  };
  fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`📋 Manifesto: manifest.json\n`);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(err => {
  console.error("💥 Erro fatal:", err.message);
  process.exit(1);
});
