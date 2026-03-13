#!/usr/bin/env node
/**
 * GAMEFIK — Carousel Image Generator
 * Tema: "Sua escola não precisa de mais um app. Precisa de uma infraestrutura de engajamento."
 * Data: 10 de março de 2026 (terça-feira) — Semana: Retenção de Alunos
 * Estratégia: B (Funcionalidade em Foco) — sistema em destaque, produto discreto
 *
 * Modelo: gemini-3-pro-image-preview (Google Gemini — Nano Banana Pro)
 * Salva em: ./output/carousel-infraestrutura/
 *
 * Como rodar: node generate_carousel_infraestrutura.mjs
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
const OUT_DIR = path.resolve("./output/carousel-infraestrutura");

if (!API_KEY) {
  console.error("❌ GOOGLE_AI_STUDIO_KEY não configurada no .env");
  process.exit(1);
}

// ── ESTILO BASE GAMEFIK ───────────────────────────────────────────────────────
const BRAND = `
REGRAS DE DESIGN OBRIGATÓRIAS:
- Formato: slide quadrado Instagram 1:1 (1080×1080px), proporção perfeita
- Estilo geral: clean, minimalista, editorial — como uma startup premium
- Tipografia: fonte Poppins em todos os textos
  * Títulos: Poppins ExtraBold (weight 800) — letras grandes, alto impacto
  * Subtítulos: Poppins SemiBold (weight 600)
  * Corpo: Poppins Regular (weight 400)
- Paleta Gamefik (usar com critério — no máximo 2-3 cores por slide):
  * Aquamarine #55FCB9 — verde menta vibrante (cor principal de destaque)
  * Gigas #4B3786 — roxo profundo (cor de marca, fundos e texto)
  * Broom #FCEE21 — amarelo brilhante (números, dados, urgência)
  * Magenta #FF00FF — rosa neon (acento sparingly)
  * Tundora #424242 — cinza escuro (texto secundário)
- Layout:
  * Margens generosas (mínimo 48px em todos os lados)
  * Espaço em branco é luxo — não preencha tudo
  * Hierarquia clara: o leitor sabe o que ler primeiro em 1 segundo
  * Máximo 3 elementos visuais principais por slide
- Ilustrações: flat vector 2D moderno, traços limpos, personagens estilizados
  * Sem fotorrealismo, sem stock photography, sem efeitos 3D excessivos
- Texto nos slides: DEVE ser legível até em miniatura (thumbnail do feed)
- PROIBIDO: glassmorphism pesado, sombras excessivas, poluição visual, degradês escuros
- IDIOMA: todo texto visível nos slides deve estar em português do Brasil com acentuação correta e completa.
  Exemplos obrigatórios: "não" (não "nao"), "você" (não "voce"), "também" (não "tambem"),
  "infraestrutura" (sempre com todos os acentos), "engajamento", "integração".
  NUNCA omitir acentos em nenhuma palavra portuguesa.
`.trim();

// ── 6 SLIDES — ARCO NARRATIVO ─────────────────────────────────────────────────
// Estratégia B: Funcionalidade em Foco — o sistema é o herói, não o produto explícito.
// Arco: App Fatigue → Você já tem apps → App vs. Infraestrutura → Dado global → 3 Camadas → CTA
// ─────────────────────────────────────────────────────────────────────────────

const SLIDES = [
  // ─────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — CAPA/HOOK
  // Para o scroll com afirmação contra-intuitiva. Personagem: gestor escolar
  // olhando para pilha de apps sem engajamento. Fundo branco, card lilás.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 1,
    label: "Capa — Sua escola não precisa de mais um app",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik, edtech brasileira de gamificação escolar.

${BRAND}

CONCEITO: A capa que para o scroll. Afirmação contra-intuitiva para gestores escolares cansados de comprar tecnologia que não funciona.

FUNDO: Branco puro (#FFFFFF). Limpo, sem texturas pesadas.

DIVISÃO DO SLIDE — duas metades lado a lado:

METADE ESQUERDA (45% da largura):
- Fundo levemente lilás claro (#F5F0FF) arredondado como um card
- Centro: gestor escolar adulto em flat vector 2D estilizado. Expressão pensativa, braços cruzados levemente. Segura um smartphone. Ao redor do personagem flutuam 5 ícones de apps diferentes (círculos coloridos com ícones simplificados: estrela, livro, raio, troféu, check), todos desbotados e em cinza, como apps abandonados.
- Personagem ocupa 65% da altura desta metade
- Cores do personagem: roxo #4B3786 e lilás. Traços simples e humanizados.

METADE DIREITA (55% da largura):
- Fundo branco puro
- Topo: tag/pílula pequena com borda #4B3786, texto "#edtech" em Poppins SemiBold #4B3786
- Título principal em 3 linhas, Poppins ExtraBold, cor #1A1A2E, grande e impactante:
  Linha 1: "Sua escola"
  Linha 2: "não precisa" — com sublinhado grosso em Aquamarine #55FCB9 abaixo desta linha
  Linha 3: "de mais um app."
- Espaço respeitoso entre título e subtítulo
- Subtítulo em Poppins Regular, cor #4B3786, menor:
  "Precisa de uma infraestrutura"
  "de engajamento."
- Linha horizontal fina #55FCB9 (2px) como separador abaixo do subtítulo
- Pílula de dado: fundo #55FCB9, texto #1A1A2E Poppins SemiBold: "2.591 apps por escola"

RODAPÉ: "gamefik" em Poppins Bold #4B3786, canto inferior direito, tamanho pequeno e elegante.

BORDA DO SLIDE: nenhuma. Fundo branco vai até a borda.
`.trim(),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — PROBLEMA
  // Reconhecimento imediato: a escola já tem apps. O problema é diferente.
  // Design: fundo branco, topo texto, base ilustração flat vector.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 2,
    label: "Problema — Você já tem apps. O que falta é outra coisa.",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O gestor lê e pensa "isso é exatamente o que acontece na minha escola". Reconhecimento de uma dor real: a escola já investiu em tecnologia e não viu resultado.

FUNDO: Branco puro (#FFFFFF) na metade superior. Ilustração flat vector na metade inferior.

METADE SUPERIOR (área de texto, padding lateral 48px):
- Título principal, Poppins ExtraBold, cor #1A1A2E, grande:
  Linha 1: "Você já tem apps."
  Linha 2: "O que falta é"
  Linha 3: "outra coisa."
- Abaixo do título, 3 linhas com marcador "x" em vermelho suave #E05555, Poppins Regular #424242:
  "LMS que o professor não consegue tempo para abrir"
  "App de pontos que o aluno ignorou depois da primeira semana"
  "Plataforma adaptativa que nunca saiu do piloto"
- Card de contraste logo abaixo: retângulo arredondado, fundo Gigas #4B3786, texto branco Poppins SemiBold centralizado:
  "Tecnologia isolada não muda comportamento."

METADE INFERIOR (ilustração flat vector 2D, estilo cartoon limpo):
- Mesa de trabalho de coordenadora pedagógica vista de cima levemente
- Sobre a mesa: 3 tablets e 2 smartphones, cada um com uma tela diferente aberta (app diferente), alguns com tela apagada
- Ao lado dos dispositivos: xícara de café, caderno com anotações, ar de acúmulo e confusão organizada
- Personagem: coordenadora com expressão de cansaço produtivo, olhando para os dispositivos
- Paleta da ilustração: tons lilás, roxo #4B3786, cinza e branco. Sem cores estridentes.

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno e discreto.
`.trim(),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SLIDE 3 — REVELAÇÃO/INSIGHT
  // A diferença fundamental: App vs. Infraestrutura em 4 cards.
  // Cada card revela uma dimensão do contraste. Fundo branco, borda colorida.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 3,
    label: "Revelação — App vs. Infraestrutura",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O insight que muda a forma de pensar. Revelar as 4 diferenças entre um app qualquer e uma infraestrutura real de engajamento. Sensação de "agora entendi por que não funcionava".

FUNDO: Branco puro (#FFFFFF).

TOPO DO SLIDE:
- Badge centralizado: retângulo arredondado, fundo Gigas #4B3786, texto branco Poppins SemiBold pequeno: "A DIFERENÇA QUE IMPORTA"
- Título abaixo, Poppins ExtraBold #1A1A2E, centralizado:
  Linha 1: "App ou infraestrutura?"
  Linha 2: "Não é a mesma coisa."
- Linha separadora 2px Aquamarine #55FCB9, largura 50% do slide, centralizada

ÁREA CENTRAL: 4 cards horizontais empilhados com 8px de espaçamento.
Cada card: fundo #F8F6FF arredondado, borda esquerda sólida 5px colorida, padding interno 13px.
Estrutura interna de cada card: lado esquerdo com ícone, lado direito com dois textos lado a lado separados por barra vertical fina cinza.

Card 1, borda Aquamarine #55FCB9:
  Ícone flat vector: smartphone simples cor #55FCB9
  Texto esquerdo: "APP" Poppins Bold 11px #888888
  Barra separadora fina cinza
  Texto direito: "funcionalidade isolada" Poppins Bold 12px #1A1A2E
  Segunda linha direita: "INFRAESTRUTURA: cultura integrada" Poppins Regular 11px #4B3786

Card 2, borda Broom #FCEE21:
  Ícone flat vector: cadeado aberto cor #FCEE21
  Texto: "APP: mais uma senha para lembrar"
  Segunda linha: "INFRAESTRUTURA: um sistema que funciona junto" Poppins Regular 11px #4B3786

Card 3, borda Magenta #FF00FF:
  Ícone flat vector: pessoa com interrogação #FF00FF
  Texto: "APP: depende do professor adotar"
  Segunda linha: "INFRAESTRUTURA: funciona com ou sem adesão total" Poppins Regular 11px #4B3786

Card 4, borda Gigas #4B3786:
  Ícone flat vector: olho aberto #4B3786
  Texto: "APP: mais tempo de tela"
  Segunda linha: "INFRAESTRUTURA: engajamento presencial real" Poppins Regular 11px #4B3786

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — DADO/MECANISMO
  // O dado global que comprova a virada: integração, não adição.
  // Fundo sólido #1A0D40, número dominante, contexto narrativo.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 4,
    label: "Dado — 2.591 apps. E nenhum resolveu o engajamento.",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O número que ancora tudo. O dado que prova que o problema não é falta de tecnologia, é excesso de fragmentação. Visual limpo e cinematográfico.

FUNDO: Azul-noite sólido #1A0D40. Cor plana, sem degradê, sem textura. Apenas a cor pura.

ELEMENTO CENTRAL (ocupa 40% da altura do slide, centralizado):
- Número "2.591" em Poppins ExtraBold, tamanho gigante e dominante, cor Broom #FCEE21
- O número deve ser muito grande, ocupando grande parte da largura do slide
- Abaixo do número, em Poppins SemiBold 20px, cor branco #FFFFFF:
  "apps educacionais por escola"
- Abaixo, em Poppins Regular 14px, cor #AAAACC:
  "média global em 2023. E o engajamento só caiu."
- Fonte em Poppins Regular Italic 11px, cor #666688: "Fonte: Cornerstone Research, 2024"

ÁREA DE VIRADA (terço inferior, separada por linha 1px #2A1A5E):
- Ícone flat vector de seta circular indicando mudança/virada, cor Aquamarine #55FCB9, centralizado
- Texto principal Poppins SemiBold 16px branco #FFFFFF, centralizado:
  "Em 2026, a tendência mudou."
- Subtexto Poppins Regular 13px, cor #AAAACC, centralizado:
  "Integração, não adição. As escolas estão cortando"
  "apps que não mostram impacto real."
- Pílula pequena fundo Aquamarine #55FCB9, texto #1A1A2E Poppins SemiBold 11px: "TENDÊNCIA GLOBAL 2026"

RODAPÉ: "gamefik" em Poppins Bold branco a 60% opacidade, canto inferior direito.
`.trim(),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — SOLUÇÃO/PRODUTO
  // As 3 camadas da Gamefik: Física, Digital e Econômica.
  // Estratégia B: produto presente mas não vendido — mostrado como sistema.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 5,
    label: "Solução — As 3 camadas da Gamefik",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: Mostrar a profundidade do sistema Gamefik como infraestrutura real, não mais um app. Três camadas que se complementam. O educador pensa "isso é diferente do que já tentei".

FUNDO: Branco levíssimo (#FAFAFA).

TOPO (padding lateral 48px):
- Título, Poppins ExtraBold #1A1A2E, grande:
  Linha 1: "Uma infraestrutura"
  Linha 2: "tem camadas."
  Linha 3: "Um app, não."
- Subtítulo Poppins Regular #4B3786 15px:
  "O sistema Gamefik opera em 3 dimensões simultâneas."

ÁREA CENTRAL (3 blocos verticais lado a lado, separados por linhas finas #E8E0F5):

BLOCO ESQUERDO (camada Física, 33% da largura):
- Ícone flat vector 2D centralizado: mão segurando card físico estilizado com estrela, cor Gigas #4B3786
- Label superior: "FÍSICO" Poppins SemiBold 11px Aquamarine #55FCB9
- Título: "Cards e totens" Poppins Bold 13px #1A1A2E
- Descrição: "Presença tangível dentro da escola. O aluno vê e toca." Poppins Regular 11px #424242

BLOCO CENTRAL (camada Digital, 33% da largura):
- Ícone flat vector 2D centralizado: tela de smartphone com IA/raio, cor Broom #FCEE21
- Label superior: "DIGITAL" Poppins SemiBold 11px Aquamarine #55FCB9
- Título: "IA e missões" Poppins Bold 13px #1A1A2E
- Descrição: "Missões pedagógicas criadas por IA, alinhadas à BNCC." Poppins Regular 11px #424242

BLOCO DIREITO (camada Econômica, 33% da largura):
- Ícone flat vector 2D centralizado: moeda dourada com logos simplificados de marcas (Nike, Netflix), cor #FCEE21
- Label superior: "ECONÔMICO" Poppins SemiBold 11px Aquamarine #55FCB9
- Título: "Gift cards reais" Poppins Bold 13px #1A1A2E
- Descrição: "Nike, Netflix, Spotify. Recompensas que o aluno realmente quer." Poppins Regular 11px #424242

ÁREA INFERIOR:
- Pílula centralizada, fundo Aquamarine #55FCB9, texto #1A1A2E Poppins SemiBold 13px:
  "Não aumenta tempo de tela"

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito.
`.trim(),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SLIDE 6 — FECHAMENTO/CTA
  // Frase que ressoa e é salva no grupo de gestores.
  // Fundo CLARO (lilás suave). Nunca escuro. Pergunta de engajamento.
  // ─────────────────────────────────────────────name────────────────────────
  {
    id: 6,
    label: "CTA — Infraestrutura, não mais um app.",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O slide que o diretor escolar salva e manda para o grupo de gestores. Frase que ressignifica o que é tecnologia educacional de verdade. Fundo sempre claro no fechamento.

FUNDO: Lilás muito suave #F5F0FF. Limpo, claro, acolhedor.

COMPOSIÇÃO CENTRAL, padding lateral 56px:

Frase principal em 3 linhas, Poppins ExtraBold grande e impactante, centralizado:
  Linha 1: "Infraestrutura," — cor Gigas #4B3786
  Linha 2: "não mais" — cor #1A1A2E
  Linha 3: "um app." — cor Aquamarine #55FCB9

Separador horizontal 3px Aquamarine #55FCB9, largura 50% do slide, centralizado, espaço acima e abaixo

Subtítulo 1, Poppins SemiBold 16px #4B3786, centralizado:
  "É assim que o engajamento vira resultado."

Subtítulo 2, Poppins Regular Italic 13px #666688, centralizado:
  "Gamificação pedagógica com camadas física,"
  "digital e econômica. Feita para escolas brasileiras."

ILUSTRAÇÃO: no canto inferior esquerdo do slide, discreta. Gestora escolar adulta com postura confiante, segurando prancheta, expressão positiva e resolvida. Flat vector 2D, cores roxo #4B3786 e lilás. Traços simples.

CARD DE ENGAJAMENTO (centralizado, acima do rodapé, largura 85% do slide):
- Retângulo arredondado, fundo branco #FFFFFF, borda 1px #4B3786, padding 16px, sombra muito leve
- Ícone balão de conversa Aquamarine #55FCB9 à esquerda
- Texto Poppins SemiBold 13px #1A1A2E: "Quantos apps sua escola usa e quantos realmente funcionam?"
- Subtexto Poppins Regular 11px #888888: "Me conta nos comentários."

Linha de CTA abaixo do card, Poppins Regular 12px #4B3786, centralizada:
  "Quer conhecer o sistema completo? Chama no direct."

RODAPÉ: logo "gamefik" centralizado, Poppins Bold #4B3786, tamanho médio e visível.
`.trim(),
  },
];

// ── GENERATE FUNCTION (Gemini 3 Pro Image) ────────────────────────────────────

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

    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find(p => p.inlineData?.mimeType?.startsWith("image/"));

    if (!imagePart) {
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

// ── MAIN ───────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n🎮 GAMEFIK — Carousel Image Generator");
  console.log(`   Tema: Infraestrutura de Engajamento`);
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

  console.log("\n" + "─".repeat(60));
  console.log("📊 RESULTADO:");
  const ok    = results.filter(r => r.status === "success").length;
  const erros = results.filter(r => r.status === "error").length;
  console.log(`   ✅ ${ok} slides gerados com sucesso`);
  if (erros) console.log(`   ❌ ${erros} erros`);
  console.log(`\n📁 Imagens salvas em: ${OUT_DIR}`);

  const manifest = {
    tema: "Sua escola não precisa de mais um app. Precisa de uma infraestrutura de engajamento.",
    semana: "Retenção de Alunos — Engajamento como Estratégia nº 1",
    data: "2026-03-10",
    estrategia: "B — Funcionalidade em Foco",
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
