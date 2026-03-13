#!/usr/bin/env node
/**
 * GAMEFIK — Carousel Image Generator
 * Tema: "Proibiram o celular na escola — e agora?"
 * Baseado no Briefing de Produção — 09/03/2026
 * Contexto: Lei 15.100/2025 completa 1 ano. MEC anuncia pesquisa nacional.
 *
 * Modelo: gemini-3-pro-image-preview (Google Gemini — Nano Banana Pro)
 * Salva em: ./output/carousel-lei-celular/
 *
 * Como rodar: node generate_carousel_lei-celular.mjs
 */

import "dotenv/config";
import fs from "fs";
import path from "path";

const API_KEY = process.env.GOOGLE_AI_STUDIO_KEY;
const MODEL   = "gemini-3-pro-image-preview";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
const OUT_DIR = path.resolve("./output/carousel-lei-celular");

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
// Tema: A lei proibiu o celular. 1 ano depois: e agora?
// Arco: Notícia → Realidade → Diagnóstico Real → Dado Chocante → Solução → CTA

const SLIDES = [
  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — CAPA/HOOK
  // Visual de jornal/manchete + símbolo de proibido + "e agora?" emocional.
  // Sensação: notícia quente, urgência legislativa, eu preciso ler isso.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 1,
    label: "Capa — Proibiram o celular",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik, edtech brasileira de gamificação escolar.

${BRAND}

CONCEITO: Capa com visual de manchete de jornal digital. A proibição do celular virou lei no Brasil — e 1 ano depois o problema não foi resolvido. Urgência de notícia quente + gancho emocional. Para o scroll instantaneamente.

FUNDO: Branco puro (#FFFFFF) com detalhe de textura muito suave de papel jornal (pontilhado cinzíssimo, quase imperceptível) — referência editorial sem pesar.

ÁREA SUPERIOR (30% do slide) — estilo manchete de portal de notícias:
- Faixa horizontal estreita no topo: fundo #4B3786, texto branco Poppins SemiBold pequeno:
  "LEI 15.100/2025 · 1 ANO DEPOIS"
- Abaixo da faixa: data pequena em Poppins Regular #888: "Brasil · Março 2026"

ELEMENTO CENTRAL (40% do slide):
- Ilustração flat vector grande, centralizada no slide:
  * Um smartphone moderno estilizado em flat vector 2D, de frente, tela preta/apagada
  * Sobre o smartphone: um grande símbolo de "PROIBIDO" — círculo vermelho (#E53E3E) com linha diagonal, estilo sinal de trânsito — limpo, bold, grande
  * Abaixo do conjunto smartphone+proibido: um aluno jovem estilizado, sentado numa carteira, olhando para o símbolo de proibido com expressão de "e daí?" — ombros levantados, palmas das mãos viradas para cima em gesto de "e agora?" — personagem flat vector 2D limpo, cores neutras lilás/bege
  * O tamanho do símbolo de proibido é 2x maior que o aluno, criando contraste de escala dramático

ÁREA INFERIOR (30% do slide):
- Título em 2 linhas, Poppins ExtraBold #1A1A2E, letras grandes, centralizado:
  "Proibiram o celular."
  "Os alunos continuam"
- Destaque na terceira linha: "desmotivados." em Poppins ExtraBold Aquamarine #55FCB9, mesmo tamanho — contraste com as linhas anteriores
- Abaixo, espaço, texto menor Poppins Regular #424242: "Por quê? 👇"

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — REALIDADE / DADO
  // A sala de aula sem celular. Os alunos ainda desengajados.
  // Visual: antes/depois ilusório — tirou o celular, ficou igual.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 2,
    label: "Realidade — 63% ainda desmotivados",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O dado que choca. Um ano da lei, o celular saiu — mas a desmotivação ficou. Slide "antes/depois" visual onde os dois lados mostram a mesma coisa: alunos desengajados. O gestor reconhece a realidade da própria escola.

FUNDO: Branco (#FFFFFF).

TOPO:
- Badge centralizado: retângulo arredondado, fundo Broom #FCEE21, texto #1A1A2E Poppins Bold pequeno: "1 ANO DA LEI 15.100/2025"
- Título centralizado, Poppins ExtraBold #1A1A2E, grande:
  "Sem o celular."
  "E o engajamento?"

ÁREA CENTRAL — dois painéis lado a lado (60% do slide):

PAINEL ESQUERDO — "ANTES DA LEI" (fundo #F8F8F8, borda superior cinza):
- Header: Poppins SemiBold #888 pequeno: "ANTES"
- Ilustração flat vector: 3 alunos em carteiras, cada um com um celular aceso na mão — expressões entretidas, desatentos ao professor. Cores neutras, detalhe das telas brilhando.
- Label abaixo: "Alunos no celular" Poppins Regular #888

PAINEL DIREITO — "DEPOIS DA LEI" (fundo #F8F8F8, borda superior #4B3786):
- Header: Poppins SemiBold #4B3786 pequeno: "DEPOIS"
- Ilustração flat vector: os MESMOS 3 alunos, sem celulares — mas expressão idêntica: olhares vazios, bocejando, cabeça apoiada na mão, olhando para o nada. Carteiras vazias de celular mas o vazio emocional permanece.
- Label abaixo: "Alunos sem celular... mas iguais." Poppins Regular #4B3786

SEPARADOR ENTRE OS PAINÉIS: "≠ ?" em Poppins ExtraBold #E53E3E grande, centralizado entre os dois painéis. Interrogação vermelha representando a contradição.

RODAPÉ:
- Pílula grande centralizada: fundo #4B3786, texto branco Poppins Bold:
  "63% dos professores: alunos ainda sem interesse."
- Fonte pequena Poppins Regular #888 abaixo: "Pesquisa ADUFG · 2025"
- "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 3 — DIAGNÓSTICO REAL / INSIGHT
  // "O celular era o sintoma." — iceberg da desmotivação.
  // Visual: iceberg clássico, ponta = celular, base = causas reais.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 3,
    label: "Diagnóstico — O sintoma vs a causa",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: A metáfora do iceberg revela a verdade que ninguém está dizendo: o celular era apenas a ponta visível. Abaixo da superfície está a causa real — o descompasso entre como o cérebro jovem funciona e como a escola foi projetada. Sensação de revelação profunda.

FUNDO: Branco (#FFFFFF) na metade superior. Azul-petróleo muito suave (#E8F4F8) na metade inferior (representa o mar).

TOPO (20% do slide):
- Badge: retângulo arredondado, fundo #4B3786, texto branco Poppins Bold: "A VERDADE QUE NINGUÉM ESTÁ DIZENDO"
- Título abaixo, Poppins ExtraBold #1A1A2E, grande, centralizado:
  "O celular era"
  "o sintoma."

ILUSTRAÇÃO CENTRAL — Iceberg (55% do slide):
- Iceberg estilizado em flat vector 2D, limpo e editorial:

  ACIMA DA LINHA D'ÁGUA (ponta do iceberg, 20% do volume total):
  - Cor: branco/cinza muito claro (#F0F0F0) com borda #CCCCCC
  - Dentro: ícone de smartphone com tela brilhante, pequeno, flat vector — representando o celular
  - Label flutuando ao lado: "celular" em Poppins SemiBold #888, tachado com linha vermelha — era só isso que todo mundo via

  LINHA D'ÁGUA: linha horizontal, cor azul-suave #B8D4E0, separando os mundos

  ABAIXO DA LINHA D'ÁGUA (corpo do iceberg, 80% do volume — muito maior):
  - Cor: azul-lilás #4B3786 a 80% de opacidade — fundo do iceberg visível sob a água
  - Dentro do iceberg submerso, 4 labels em Poppins SemiBold branco, organizados verticalmente:
    "Dopamina instantânea"
    "Cérebro moldado por reels"
    "Escola sem objetivo claro"
    "Feedback só depois da prova"
  - Cada label tem um ícone small white: raio ⚡, ondas, livro fechado, relógio — todos simples, flat

RODAPÉ (25% do slide):
- Faixa fundo #F5F1FF arredondada, texto Poppins SemiBold #4B3786 centralizado:
  "Tirar o celular não resolve o que está embaixo."
- "gamefik" Poppins Bold #4B3786, canto inferior direito.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — DADO CHOCANTE
  // O gap de dopamina: quanto tempo para cada fonte de recompensa.
  // Visual: linha do tempo horizontal mostrando o abismo entre escola e digital.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 4,
    label: "Dado — O gap da dopamina",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: Visualizar o abismo entre a velocidade da recompensa digital e a velocidade da escola. Um dado visual que explica por que o cérebro jovem rejeita a aula convencional — não é preguiça, é biologia. O gestor vai salvar esse slide.

FUNDO: Branco puro (#FFFFFF).

TOPO (20% do slide):
- Badge: retângulo arredondado, fundo #E53E3E (vermelho urgência), texto branco Poppins Bold: "O GAP QUE NINGUÉM VIU"
- Título, Poppins ExtraBold #1A1A2E, grande, centralizado:
  "O cérebro jovem"
  "espera recompensa"
  "na hora."

ELEMENTO CENTRAL — Comparativo de tempo até recompensa (55% do slide):
- 3 linhas horizontais empilhadas, cada uma representando uma fonte de estímulo:

  LINHA 1 — "REEL / TIKTOK":
  Ícone pequeno de celular/play à esquerda
  Barra horizontal curta e vibrante (10% da largura), cor vermelho-rosa (#FF4757), arredondada
  Marcador no fim da barra com label: "3 segundos"
  Label à direita em Poppins Bold vermelho: "Dopamina ✓"
  Estilo da barra: brilhante, viva

  LINHA 2 — "JOGO / GAME":
  Ícone de joystick à esquerda
  Barra média (35% da largura), cor laranja (#FF6B35), arredondada
  Marcador: "30 segundos"
  Label: "Dopamina ✓"

  LINHA 3 — "AULA CONVENCIONAL":
  Ícone de livro/caderno à esquerda — cinza apagado
  Barra muito longa (95% da largura), cor cinza claro (#CCCCCC), apagada, sem vida
  A barra termina com reticências "..." indicando que vai além do slide
  Marcador no fim: "Depois da prova." — Poppins SemiBold #888
  Label: "Dopamina... talvez." Poppins Regular #888 com emoji 🤷

- Espaçamento generoso entre as 3 linhas
- Linha divisória tracejada fina #E0E0E0 entre cada linha

RODAPÉ (25% do slide):
- Pílula centralizada, fundo Broom #FCEE21, texto #1A1A2E Poppins Bold:
  "Não é preguiça. É biologia."
- Subtexto menor Poppins Regular #424242 abaixo da pílula:
  "O cérebro do aluno de 2026 foi moldado para velocidade."
- "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — SOLUÇÃO
  // Gamefik: a mesma lógica de dopamina, agora dentro da escola.
  // Case Ismart como prova. Visual: transformação da sala de aula.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 5,
    label: "Solução — Gamefik: dopamina para o aprendizado",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: A Gamefik traz velocidade de recompensa para dentro do aprendizado — sem celular do aluno, sem aumentar tempo de tela. A mesma biologia que prende o aluno no reel, agora prendendo no conteúdo escolar. Caso Ismart como prova concreta.

FUNDO: Branco levíssimo (#FAFAFA).

TOPO (22% do slide):
- Badge: retângulo arredondado, fundo Aquamarine #55FCB9, texto #1A1A2E Poppins Bold: "A PRÓXIMA ETAPA APÓS A PROIBIÇÃO"
- Título, Poppins ExtraBold #1A1A2E, grande, centralizado:
  "Use a lógica digital"
  "a favor do aprendizado."

ÁREA CENTRAL — Dois blocos lado a lado (48% do slide):

BLOCO ESQUERDO — "O QUE A GAMEFIK FAZ" (60% da largura):
- 4 itens verticais, cada um com ícone colorido flat + texto:

  Item 1 — ícone de alvo 🎯 em Aquamarine #55FCB9:
  "MISSÕES DIÁRIAS" Poppins Bold #1A1A2E small
  "Objetivo claro — o aluno sabe o que fazer" Poppins Regular #424242 tiny

  Item 2 — ícone de raio ⚡ em Broom #FCEE21:
  "XP INSTANTÂNEO" Poppins Bold
  "Pontos na hora — não na prova" Poppins Regular tiny

  Item 3 — ícone de presente 🎁 em #4B3786:
  "RECOMPENSA REAL" Poppins Bold
  "Nike, McDonald's, Roblox, Spotify" Poppins Regular tiny

  Item 4 — ícone de gráfico 📈 em Aquamarine #55FCB9:
  "RESULTADO MENSURÁVEL" Poppins Bold
  "Você acompanha em tempo real" Poppins Regular tiny

BLOCO DIREITO — DESTAQUE DO CASE (40% da largura):
- Card arredondado, fundo #4B3786, padding generoso
- Ícone de estrela dourada ★ no topo do card, centralizado, flat vector
- Label: "CASE REAL" Poppins SemiBold branco small uppercase
- Nome: "Projeto Ismart" Poppins ExtraBold branco tamanho médio
- Separador linha fina Aquamarine #55FCB9
- Resultado 1: "↑ Tempo de estudo" Poppins SemiBold Aquamarine #55FCB9
- Resultado 2: "↑ Redações produzidas" Poppins SemiBold Aquamarine #55FCB9
- Rodapé do card: "Khan Academy + Letrus + Gamefik" Poppins Regular branco tiny

RODAPÉ DO SLIDE (30% inferior):
- Pílula destaque larga, fundo #4B3786, texto branco Poppins Bold centralizado:
  "Sem celular do aluno. Com resultados que você mede."
- "gamefik" Poppins Bold branco, dentro da pílula, canto direito.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 6 — CTA / FRASE MEMORÁVEL
  // "Proibiram o celular. E agora?" — frase que vira convite.
  // Visual: tipografia pura + aluno engajado com tablet + CTA claro.
  // Para ser salvo e mandado no grupo da equipe pedagógica.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 6,
    label: "CTA — E agora?",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O slide que o diretor screenshot e manda no grupo do WhatsApp. "E agora?" transforma a pergunta da lei numa oportunidade. Fundo branco, tipografia dominante, ilustração emocional discreta, CTA de debate nos comentários. Para ser salvo e compartilhado.

FUNDO: Branco puro (#FFFFFF).

TOPO:
- Badge: retângulo arredondado, fundo #4B3786, texto branco Poppins SemiBold small: "A PERGUNTA QUE TODOS FAZEM"

BLOCO TIPOGRÁFICO PRINCIPAL — alinhado à esquerda, margem generosa:
- "Proibiram" — Poppins ExtraBold #1A1A2E, tamanho gigante
- "o celular." — Poppins ExtraBold #1A1A2E, tamanho gigante
- Linha fina Aquamarine #55FCB9 (4px), 55% da largura, alinhada à esquerda — separador
- "E agora?" — Poppins ExtraBold Aquamarine #55FCB9, tamanho gigante igual às linhas anteriores — a pergunta que provoca

BLOCO SECUNDÁRIO (abaixo do tipográfico, Poppins Regular #424242, tamanho médio, alinhado à esquerda):
"A lei resolveu o sintoma."
"O engajamento ainda é um problema."
"A próxima etapa é construir um ambiente"
"que o cérebro jovem queira habitar."

ILUSTRAÇÃO DISCRETA À DIREITA (ocupa 30% do slide, ao lado do bloco tipográfico):
- Duas figuras flat vector 2D estilizadas, minimalistas:
  * Figura 1: gestora/diretora escolar, segurando um tablet, expressão curiosa/aberta — olhando para a tela
  * Figura 2: aluno ao lado, também olhando para o mesmo tablet com expressão de interesse genuíno
  * Entre eles: ícones minúsculos flutuando — check verde ✓, XP badge amarelo, missão completada 🎯 — todos em flat vector tiny
- Fundo levíssimo do grupo: círculo lavanda #F5F1FF muito suave atrás dos personagens
- Estilo: mínimo, limpo, expressivo — 3 cores no máximo

CARD DE CTA + COMENTÁRIOS (centralizado, 20% do slide):
- Retângulo arredondado, borda 2px #4B3786, fundo #F5F1FF
- Ícone de balão de fala 💬 em #4B3786, à esquerda
- Texto Poppins SemiBold #4B3786: "Sua escola já usa gamificação?"
- Sublinha Poppins Regular #424242 menor: "Comenta aqui ↓ — queremos saber."
- Este card instiga comentários e debate orgânico no Instagram

LOGO RODAPÉ:
- "game" Poppins ExtraBold #4B3786 + "fik" Poppins ExtraBold Aquamarine #55FCB9, centralizado
- "Infraestrutura de engajamento escolar." — Poppins Regular #888 tiny abaixo
- Linha fina Aquamarine #55FCB9 (2px), 100% da largura, na base do slide.
`.trim(),
  },
];

// ── GENERATE FUNCTION ─────────────────────────────────────────────────────────

async function generateImage(prompt, outputPath, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    console.log(`   Tentativa ${attempt}/${retries}...`);

    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["IMAGE"] },
      }),
    });

    const text = await res.text();

    if (!res.ok) {
      console.error(`   ⚠️  Status ${res.status}: ${text.substring(0, 300)}`);
      if (attempt < retries) { await delay(8000); continue; }
      throw new Error(`API erro ${res.status} após ${retries} tentativas`);
    }

    let data;
    try { data = JSON.parse(text); }
    catch { throw new Error(`Resposta inválida: ${text.substring(0, 200)}`); }

    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find(p => p.inlineData?.mimeType?.startsWith("image/"));

    if (!imagePart) {
      const textPart = parts.find(p => p.text);
      const errMsg = textPart?.text ?? JSON.stringify(data).substring(0, 300);
      console.error(`   ⚠️  Sem imagem: ${errMsg}`);
      if (attempt < retries) { await delay(8000); continue; }
      throw new Error(`Sem imagem após ${retries} tentativas`);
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
  console.log(`   Tema:   Proibiram o celular na escola — e agora?`);
  console.log(`   Contexto: Lei 15.100/2025 · 1 ano depois`);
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

  fs.writeFileSync(
    path.join(OUT_DIR, "manifest.json"),
    JSON.stringify({
      tema: "Proibiram o celular na escola — e agora?",
      lei: "Lei 15.100/2025 · 1 ano depois",
      briefing: "Briefing-Gamefik-2026-03-09-bfa0669e.docx",
      modelo: MODEL,
      geradoEm: new Date().toISOString(),
      slides: results,
    }, null, 2)
  );
  console.log(`📋 Manifesto: manifest.json\n`);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(err => {
  console.error("💥 Erro fatal:", err.message);
  process.exit(1);
});
