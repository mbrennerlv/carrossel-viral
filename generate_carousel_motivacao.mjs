#!/usr/bin/env node
/**
 * GAMEFIK — Carousel Image Generator
 * Tema: "O erro que 9 em 10 escolas cometem ao tentar motivar alunos"
 * Baseado no Briefing de Produção — 09/03/2026
 * Hook: "54% dos alunos desmotivados — e o problema não é o aluno"
 *
 * Modelo: gemini-3-pro-image-preview (Google Gemini — Nano Banana Pro)
 * Salva em: ./output/carousel-motivacao/
 *
 * Como rodar: node generate_carousel_motivacao.mjs
 */

import "dotenv/config";
import fs from "fs";
import path from "path";

const API_KEY = process.env.GOOGLE_AI_STUDIO_KEY;
const MODEL   = "gemini-3-pro-image-preview";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
const OUT_DIR = path.resolve("./output/carousel-motivacao");

if (!API_KEY) {
  console.error("❌ GOOGLE_AI_STUDIO_KEY não configurada no .env");
  process.exit(1);
}

// ── ESTILO BASE GAMEFIK ───────────────────────────────────────────────────────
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
- Layout:
  * Margens generosas (mínimo 48px em todos os lados)
  * Espaço em branco é luxo — não preencha tudo
  * Hierarquia clara: o leitor sabe o que ler primeiro em 1 segundo
  * Máximo 3 elementos visuais principais por slide
- Ilustrações: flat vector 2D moderno, traços limpos, personagens stylizados
  * Sem fotorrealismo, sem stock photography, sem efeitos 3D excessivos
- Texto nos slides: DEVE ser legível até em miniatura (thumbnail do feed)
- PROIBIDO: glassmorphism pesado, sombras excessivas, poluição visual, fundos escuros pesados
- FUNDO: preferencialmente branco (#FFFFFF) ou muito claro — o impacto vem da tipografia e ilustração
- IDIOMA: todo texto visível nos slides deve estar em português do Brasil com acentuação correta e completa
  Exemplos obrigatórios: "diagnóstico" (não "diagnostico"), "gamificação" (não "gamificacao"),
  "consequência" (não "consequencia"), "acadêmica" (não "academica"), "você" (não "voce"),
  "também" (não "tambem"), "não" (não "nao"). NUNCA omitir acentos em nenhuma palavra portuguesa.
`.trim();

// ── 6 SLIDES — ARCO NARRATIVO ────────────────────────────────────────────────
// Tema: O erro que 9 em 10 escolas cometem ao tentar motivar alunos
// Arco: Hook Chocante → Tentativas Fracassadas → Raiz do Problema → Dado Revelador → Solução → CTA

const SLIDES = [
  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — HOOK/CAPA
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_01",
    prompt: `${BRAND}

Layout bipartido clássico Gamefik:
- Metade ESQUERDA: card retangular com fundo lilás suave #F5F0FF, bordas arredondadas.
  Dentro do card: ilustração flat vector 2D de um coordenador pedagógico adulto, cabelos
  escuros, terno roxo #4B3786, expressão genuinamente confusa e frustrada, testa franzida,
  mãos abertas para os lados no gesto universal de "e agora?". Ao redor dele flutuam 4 ícones
  pequenos flat vector, cada um riscado com um X vermelho: uma estrelinha dourada, um diploma
  enrolado, um trofézinho genérico de plástico, uma ficha de nota vermelha. O diretor está
  cercado por símbolos de tentativas fracassadas de motivação.

- Metade DIREITA: fundo branco #FFFFFF, hierarquia de texto de cima para baixo:
  1. Tag pequena em caixa alta com fundo Aquamarine #55FCB9, texto Gigas #4B3786, fonte Poppins
     SemiBold: "9 EM 10 ESCOLAS ERRAM"
  2. Título principal em 3 linhas curtas, Poppins ExtraBold, cor Gigas #4B3786, tamanho grande:
     "A forma"
     "ERRADA de"
     "motivar"
     A palavra "motivar" tem sublinhado espesso em Aquamarine #55FCB9 logo abaixo da letra
  3. Subtítulo em Poppins Regular, cor Tundora #424242:
     "54% dos alunos chegam desmotivados. E o problema não é o aluno."
  4. Pílula pequena com bordinha Aquamarine: texto "Datafolha 2025" em Poppins Regular tamanho pequeno

- Canto inferior direito: logotipo "gamefik" em Poppins ExtraBold, cor Gigas #4B3786, discreto mas legível
- Fundo geral: branco puro #FFFFFF com espaço em branco generoso`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — PROBLEMA
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_02",
    prompt: `${BRAND}

Slide com duas zonas horizontais distintas:

ZONA SUPERIOR, fundo branco #FFFFFF, ocupa 40% do slide:
  Texto em Poppins ExtraBold tamanho grande, cor Gigas #4B3786, centralizado:
  "A escola faz tudo certo:"
  Logo abaixo, 4 ícones flat vector alinhados horizontalmente com label:
  ⭐ "Estrelinhas" | 📜 "Diplomas" | 🎤 "Palestras" | 📊 "Pressão por nota"
  Cada ícone simples, pequeno, flat vector colorido, com texto label em Poppins Regular

DIVISÓRIA: linha fina horizontal em Aquamarine #55FCB9 atravessando o slide de ponta a ponta

ZONA INFERIOR, fundo branco ligeiramente diferente, ocupa 60% do slide:
  À esquerda (60% da zona): ilustração flat vector 2D de uma sala de aula vista de perfil.
  Professor entusiasmado na frente do quadro negro, apontando para gráfico de linha subindo
  desenhado no quadro, expressão animada, postura engajada. Na plateia: 4 alunos adolescentes
  stylizados, cada um com expressão de tédio completo, um apoia a cabeça na mão com olhos
  semicerrados, outro olha para o lado, um terceiro boceja discretamente, o quarto tem expressão
  vaga e distante. A sala tem carteiras escolares estilo brasileiro.

  À direita (40% da zona): texto em Poppins ExtraBold, tamanho médio-grande, cor vermelha coral
  #E05555:
  "...e o aluno"
  "continua sem"
  "motivação."
  Abaixo em Poppins Regular Italic, cor Tundora #424242, tamanho pequeno:
  "Algo está errado na estratégia, não no aluno."`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 3 — REVELAÇÃO/INSIGHT
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_03",
    prompt: `${BRAND}

Fundo branco puro #FFFFFF.

Título no topo, Poppins ExtraBold, cor Gigas #4B3786, tamanho grande:
"Por que não funciona?"
Subtítulo abaixo em Poppins Regular, Tundora #424242:
"A raiz do erro que 9 em 10 escolas cometem"

Abaixo do título: 4 cards horizontais empilhados com espaço entre eles.
Cada card tem:
  - Fundo branco com sombra leve
  - Borda esquerda espessa (8px) colorida diferente
  - Ícone flat vector simples à esquerda do card
  - Texto do card em duas linhas: título em Poppins SemiBold + descrição curta em Poppins Regular

CARD 1, borda esquerda vermelha #E05555:
  Ícone: estrelinha dourada com um X sobreposto
  Título: "Recompensas de papel não têm valor real"
  Descrição: "Diploma e estrelinha não competem com o mundo lá fora"

CARD 2, borda esquerda laranja #F5A623:
  Ícone: gráfico de nota com cainha de aluno indiferente
  Título: "Nota alta não é consequência imediata"
  Descrição: "O cérebro adolescente vive no presente, nota é algo distante"

CARD 3, borda esquerda amarela Broom #FCEE21:
  Ícone: cérebro partido ao meio flat vector
  Título: "Dopamina do TikTok é 100x mais forte"
  Descrição: "Motivação fraca não compete com o loop dopaminérgico das redes"

CARD 4, borda esquerda Aquamarine #55FCB9:
  Ícone: prancheta com lápis e engrenagem pequena
  Título: "Motivação é DESIGN, não um traço do aluno"
  Descrição: "Você precisa arquitetar o ambiente certo para ela surgir"

Pequeno número desbotado no canto de cada card como textura visual: 01, 02, 03, 04
em Poppins ExtraBold, cor #EEEEEE, gigante, atrás do conteúdo`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — DADO REVELADOR
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_04",
    prompt: `${BRAND}

Fundo azul-noite sólido #1A0D40, único slide com fundo escuro.
Todos os textos em branco #FFFFFF ou Aquamarine #55FCB9.

Topo do slide: tag pequena em Poppins SemiBold, cor Aquamarine #55FCB9, caixa alta:
"PESQUISA ACADÊMICA 2025"

Número central gigante e dominante: "+20%"
Fonte Poppins ExtraBold, cor Broom #FCEE21, tamanho máximo possível, ocupando largura central
Abaixo do número em Poppins SemiBold branco: "nas notas dos alunos"

Divisória em linha pontilhada horizontal fina, cor #FFFFFF20

Gráfico de comparação simples, flat vector, limpo:
Dois caminhos lado a lado:

ESQUERDA, "Escola Tradicional":
  Label em Poppins SemiBold branco, tamanho pequeno
  Linha horizontal plana cinza (#888888), sem inclinação
  Ícone flat vector de aluno com expressão entediada ao final da linha

DIREITA, "Com Gamificação Gamefik":
  Label em Poppins SemiBold Aquamarine #55FCB9, tamanho pequeno
  Linha diagonal subindo fortemente, cor Aquamarine #55FCB9
  Ícone flat vector de aluno com expressão animada e punho erguido ao final

Rodapé do slide em Poppins Regular Italic, cor #FFFFFF88, tamanho micro:
"Quando o aluno vê o comportamento tendo consequência real e imediata, o engajamento muda."`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — SOLUÇÃO/GAMEFIK
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_05",
    prompt: `${BRAND}

Fundo branco #FFFFFF.

Layout bipartido vertical:

METADE ESQUERDA:
  Ilustração flat vector 2D de um adolescente sentado, segurando tablet com a tela mostrando
  uma interface simples de gamificação escolar: barra de XP verde Aquamarine preenchida, missão
  "Resolver 5 exercicios de matematica" com checkmark, contador de moedas douradas no canto.
  O aluno tem expressão focada e satisfeita, postura realista e engajada.
  Flutuando ao redor do tablet: 3 a 4 ícones flat vector de gift cards de marcas reais:
  logotipo Nike (swoosh), logo do McDonalds (M dourado), logo do Netflix (N vermelho),
  logo do Roblox, pequenos, coloridos, flutuando como recompensas alcançáveis.

METADE DIREITA:
  Título em Poppins ExtraBold, cor Gigas #4B3786:
  "Motivação"
  "por design."
  Sublinhado espesso Aquamarine #55FCB9 sob "design"

  Três bullets curtos em Poppins Regular, cor Tundora #424242, com ícone Aquamarine antes:
  ✓ Missões alinhadas ao currículo
  ✓ Recompensas reais: Nike, Netflix, McDonalds
  ✓ Sem aumentar tempo de tela

  Card de destaque pequeno com fundo Gigas #4B3786, texto branco, Poppins SemiBold:
  "+40% de engajamento comprovado"

  Logo "gamefik" em Poppins ExtraBold, cor Gigas #4B3786, tamanho médio, no rodapé desta metade`,
  },

  // ────────────────────────────────────────────────────────────────────────────
  // SLIDE 6 — FECHAMENTO/CTA
  // ────────────────────────────────────────────────────────────────────────────
  {
    label: "slide_06",
    prompt: `${BRAND}

Fundo branco puro #FFFFFF, slide clean, salvável, encaminhável.

TERÇO SUPERIOR:
  Frase principal impactante em Poppins ExtraBold, cor Gigas #4B3786, tamanho muito grande,
  centralizada, dominando o slide:
  "Motivação não"
  "vem de dentro."
  Linha 3 em cor Aquamarine #55FCB9, mesma fonte e peso:
  "Ela é projetada."
  Sob a palavra "projetada": sublinhado ondulado duplo em Aquamarine, espesso e visível

TERÇO MÉDIO:
  Ilustração flat vector 2D centralizada: coordenador pedagógica de meia idade, cabelos presos,
  jaleco da escola, expressão de eureka, olhos arregalados com leveza, sorriso aberto, dedo
  indicador apontando para cima como se tivesse tido uma descoberta. Ao fundo dela, muito pequeno
  e desbotado, silhueta de prédio escolar estilizado.

TERÇO INFERIOR:
  Card retangular com fundo Gigas #4B3786, bordas arredondadas, centralizado:
  Texto em Poppins SemiBold branco, tamanho médio:
  "Comenta ESCOLA aqui"
  Texto em Poppins Regular branco, tamanho pequeno:
  "Vou te mandar um diagnóstico gratuito de engajamento"

  Logo "gamefik" em Poppins ExtraBold, cor Gigas #4B3786, discreto e centralizado abaixo do card`,
  },
];

// ── ENGINE DE GERAÇÃO ─────────────────────────────────────────────────────────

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

  const data  = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const imgPart = parts.find(p => p.inlineData?.mimeType?.startsWith("image/"));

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
  console.log("   Tema: O erro que 9 em 10 escolas cometem ao tentar motivar alunos");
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

  const ok     = results.filter(r => r.status === "ok").length;
  const failed = results.filter(r => r.status === "error").length;

  console.log(`\n   Total: ${ok}/${SLIDES.length} gerados com sucesso`);
  if (failed > 0) console.log(`   ⚠️  ${failed} slide(s) falharam — rode novamente para regerá-los`);
  console.log(`\n📁 Imagens em: ${OUT_DIR}`);
  console.log("═".repeat(50) + "\n");
}

main().catch(err => {
  console.error("💥 Erro fatal:", err.message);
  process.exit(1);
});
