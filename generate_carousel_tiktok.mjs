#!/usr/bin/env node
/**
 * GAMEFIK — Carousel Image Generator
 * Tema: "68% dos seus alunos estão com o cérebro no TikTok"
 * Baseado no Briefing de Produção — 09/03/2026
 *
 * Modelo: gemini-3-pro-image-preview (Google Gemini — Nano Banana Pro)
 * Salva em: ./output/carousel-tiktok/
 *
 * Como rodar: node generate_carousel_tiktok.mjs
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
const OUT_DIR = path.resolve("./output/carousel-tiktok");

if (!API_KEY) {
  console.error("❌ GOOGLE_AI_STUDIO_KEY não configurada no .env");
  process.exit(1);
}

// ── ESTILO BASE GAMEFIK ───────────────────────────────────────────────────────
// Filosofia: clean, editorial, moderno — como Notion meets Instagram premium.
// Fundo branco na maioria dos slides. Acentos vibrantes com moderação.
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
- PROIBIDO: fundos pretos ou escuros na maioria dos slides — use branco como base
- IDIOMA: todo texto visível nos slides deve estar em português do Brasil com acentuação correta e completa
  Exemplos obrigatórios: "diagnóstico" (não "diagnostico"), "gamificação" (não "gamificacao"),
  "consequência" (não "consequencia"), "acadêmica" (não "academica"), "você" (não "voce"),
  "também" (não "tambem"), "não" (não "nao"). NUNCA omitir acentos em nenhuma palavra portuguesa.
`.trim();

// ── 6 SLIDES — ARCO NARRATIVO ────────────────────────────────────────────────
// Hook → Problema → Insight → Dado → Solução → CTA
// Tema: escola perdendo para o TikTok. Solução: gamificação via Gamefik.

const SLIDES = [
  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 1 — CAPA/HOOK
  // Metade do cérebro do aluno "dentro" do feed do TikTok.
  // Design: fundo branco, ilustração cerebral estilizada à esquerda, dado à direita.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 1,
    label: "Capa — 68% no TikTok",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik, edtech brasileira de gamificação escolar.

${BRAND}

CONCEITO: A capa que para o scroll. Visual de um cérebro partido ao meio — metade dentro da escola, metade dentro do TikTok. Dado perturbador ao lado. Faz o diretor pensar "isso é a minha escola".

FUNDO: Branco puro (#FFFFFF).

DIVISÃO DO SLIDE — metade esquerda ilustração, metade direita texto:

METADE ESQUERDA (45% da largura):
- Fundo card levemente rosado (#FFF0F5), arredondado, com sombra leve
- Ilustração central: cérebro humano estilizado em flat vector 2D, dividido ao meio por uma linha vertical
  * Metade esquerda do cérebro: fundo cinza pálido (#E8E8E8), dentro aparecem ícones escolares miniatura em cinza — caderno, lápis, régua, todos apagados e sem vida
  * Metade direita do cérebro: fundo colorido vibrante, dentro aparecem ícones do TikTok em miniatura — nota musical, coração vermelho, contador de views, likes, tudo brilhante e animado
  * A linha divisória: fina linha preta com faíscas nos extremos — representa o conflito
- O cérebro ocupa 70% desta metade, centrado verticalmente
- Abaixo do cérebro: texto pequeno Poppins Regular #424242 — "o que está na cabeça do seu aluno agora"

METADE DIREITA (55% da largura):
- Fundo branco puro
- Topo: tag/pílula pequena com borda #4B3786, texto "⚠️ dado real" em Poppins SemiBold #4B3786
- Número enorme: "68%" em Poppins ExtraBold weight 900, cor #4B3786, gigante, dominante
- Sublinhado do número: linha grossa (4px) em Aquamarine #55FCB9
- Texto abaixo, Poppins Regular #424242, tamanho médio:
  "dos seus alunos"
  "estão com o cérebro"
  "no TikTok."
- Separador fino #E0E0E0
- Frase impacto, Poppins SemiBold #4B3786 pequeno:
  "Enquanto você tenta ensinar."
- Pílula urgência: fundo Broom #FCEE21, texto #1A1A2E Poppins Bold: "9 min de foco"

RODAPÉ: "gamefik" em Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 2 — PROBLEMA
  // Metáfora visual: escola tentando conter uma enchente (atenção) com um balde.
  // Design: ilustração dramática e cômica + texto direto.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 2,
    label: "Problema — Proibir não resolve",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: Metáfora visual poderosa — uma escola tentando conter uma enchente de notificações do TikTok com um balde minúsculo. Humor inteligente, o gestor ri e se reconhece ao mesmo tempo.

FUNDO: Branco puro (#FFFFFF) na área superior. Ilustração na parte inferior.

ÁREA SUPERIOR (55% do slide):
- Badge topo: retângulo arredondado, fundo #4B3786, texto branco Poppins SemiBold pequeno: "A solução mais comum"
- Título principal, Poppins ExtraBold #1A1A2E, grande, centralizado:
  "Sua escola"
  "proibiu o celular."
- Lista de 3 itens com ícone "✗" vermelho vivo (#E53E3E), Poppins Regular #424242, alinhados à esquerda:
  "✗  Alunos continuam distraídos na cabeça"
  "✗  Professores viram fiscais, não educadores"
  "✗  Engajamento: zero"
- Bloco de destaque arredondado, fundo #4B3786, texto branco Poppins SemiBold centrado:
  "Proibir não ensina o cérebro a focar."
  "É como tirar a chuva e esperar sol."

ÁREA INFERIOR (45% do slide, fundo levíssimo azul-lilás #EEF2FF):
- Ilustração flat vector 2D, estilo clean e expressivo:
  * Uma figura de professor/gestor escolar estilizado (terno simples, expressão séria) segurando um baldinho de praia minúsculo nas duas mãos
  * Da esquerda e da direita do slide chegam ondas de notificações TikTok: ícones de coração, nota musical, loop de vídeo — ondas coloridas (vermelho, preto, branco do TikTok) varrendo a cena
  * O professor ergue o balde para tentar "capturar" as ondas, expressão de desespero cômico
  * Ao redor da cena: gotículas de notificações espalhadas, algumas já passaram pelo professor
  * Estilo cartoon clean, proporções exageradas para humor, paleta neutra com destaques coloridos das notificações

RODAPÉ: "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 3 — INSIGHT
  // Revelar o código por trás do TikTok: não é o app, é a dopamina.
  // Design: diagrama cerebral de dopamina em flat vector, loop visual.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 3,
    label: "Insight — O loop de dopamina",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: Revelar a engenharia por trás do TikTok — não é o conteúdo, é o loop de dopamina. Diagrama visual de um ciclo que prende o cérebro. Sensação de "agora eu entendi tudo". Estilo infográfico científico mas acessível.

FUNDO: Branco puro (#FFFFFF).

TOPO DO SLIDE:
- Badge centralizado: retângulo arredondado, fundo Broom #FCEE21, texto #1A1A2E Poppins Bold: "O CÓDIGO POR TRÁS DO TIKTOK"
- Título abaixo, Poppins ExtraBold #1A1A2E, grande, centralizado:
  "Não é o app."
  "É o loop."

ELEMENTO CENTRAL — Diagrama circular de dopamina (ocupa 55% do slide):
- Um grande círculo de setas conectando 4 estações em sequência, estilo infográfico flat:

  ESTAÇÃO 1 — topo: ícone de olho com pupila brilhante em roxo #4B3786
  Label: "AÇÃO" — texto Poppins Bold #4B3786 pequeno
  Sublabel: "Próximo vídeo. Automaticamente." — Poppins Regular #424242 menor

  ESTAÇÃO 2 — direita: ícone de raio ⚡ em Aquamarine #55FCB9
  Label: "FEEDBACK" — Aquamarine
  Sublabel: "Like, share, views — instantâneo"

  ESTAÇÃO 3 — base: ícone de cérebro com brilho amarelo em #FCEE21
  Label: "DOPAMINA" — Broom #FCEE21 em fundo #4B3786 arredondado
  Sublabel: "Recompensa química no cérebro"

  ESTAÇÃO 4 — esquerda: ícone de seta circular (loop) em laranja #FF6B35
  Label: "REPETIÇÃO"
  Sublabel: "O cérebro quer mais. Sempre."

- As setas do diagrama: curvas suaves em #4B3786, com ponta de seta clara
- No centro do círculo: ícone estilizado do TikTok (nota musical com círculos) pequeno, como o "motor" do loop, cor preta

RODAPÉ:
- Faixa fina: fundo #F5F1FF, texto centralizado Poppins SemiBold #4B3786:
  "A escola pode usar esse mesmo loop — a favor do aprendizado."
- "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 4 — DADO
  // 9 minutos. Visualização única: linha do tempo de uma aula com "apagões de atenção".
  // Design: fundo branco. Gráfico de atenção ao longo de 50 min de aula.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 4,
    label: "Dado — 9 minutos de foco",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: Visualizar o dado de 9 minutos de forma inesperada — não só um número, mas um gráfico de atenção ao longo de uma aula de 50 minutos, mostrando os "apagões" de atenção repetidos. O gestor salva esse slide para mostrar na reunião pedagógica.

FUNDO: Branco puro (#FFFFFF).

TOPO (22% do slide):
- Badge centralizado: retângulo arredondado, fundo #4B3786, texto branco Poppins SemiBold: "PESQUISA 2025 · STANFORD"
- Número dominante centralizado: "9" em Poppins ExtraBold weight 900, tamanho gigante
  * Cor: #4B3786
  * À direita do "9": "min" Poppins Bold #4B3786 tamanho grande + "de foco real" Poppins Regular #424242 tamanho médio, alinhados verticalmente ao centro do número
  * Sublinhado do "9": linha (5px) Aquamarine #55FCB9

GRÁFICO CENTRAL (45% do slide) — "Gráfico de Atenção durante 1 Aula":
- Título do gráfico: "Atenção de 1 aluno em 50 min de aula" — Poppins SemiBold #424242 pequeno, acima do gráfico
- Eixo X: linha horizontal base, marcações a cada 10 min: "0 min", "10 min", "20 min", "30 min", "40 min", "50 min" — Poppins Regular #888 tiny
- Eixo Y: label "atenção" vertical à esquerda — Poppins Regular #888 tiny
- Linha do gráfico: curva irregular, estilo ondulado:
  * Começa ALTA (100%) nos primeiros 2 min (início da aula, curiosidade)
  * CAIR abruptamente até quase zero por volta de 9 min — representa o "apagão"
  * Sobe levemente depois de um estímulo (professor faz uma pergunta) — até ~40%
  * Cai novamente rapidamente — segundo apagão
  * Padrão se repete: picos baixos e quedas rápidas pelo resto da aula
  * Cor da linha: #4B3786 onde está alta → vermelho #E53E3E onde está em apagão
- Área sob a linha: sombreamento suave, roxo (#4B3786) a 10% nos picos, vermelho (#E53E3E) a 10% nas quedas
- Marcação especial: linha vertical tracejada amarela #FCEE21 em "9 min" com seta e label: "↓ apagão" em Poppins Bold #4B3786

RODAPÉ INFORMATIVO (texto + pílula, 18% inferior):
- Pílula fundo Broom #FCEE21, texto #1A1A2E Poppins Bold centralizado:
  "A aula tem 50 min. O cérebro liga e desliga 5 vezes."
- "gamefik" Poppins Bold #4B3786, canto inferior direito, pequeno.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 5 — SOLUÇÃO
  // Mostrar como a Gamefik "hackeou" o loop de dopamina para o aprendizado.
  // Design: o mesmo diagrama circular do slide 3, mas agora com o "G" da Gamefik no centro.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 5,
    label: "Solução — Gamefik hackeou o loop",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: A Gamefik pegou o mesmo loop de dopamina do TikTok e colocou a serviço do aprendizado. A solução é espelhada no problema — o mesmo mecanismo, uma nova finalidade. "Hackear" o cérebro a favor da escola. Visual ousado e inteligente.

FUNDO: Branco levíssimo (#FAFAFA).

TOPO:
- Badge centralizado: retângulo arredondado, fundo Aquamarine #55FCB9, texto #1A1A2E Poppins Bold: "A GAMEFIK HACKEOU O LOOP"
- Título abaixo, Poppins ExtraBold #1A1A2E, grande, centralizado:
  "Mesmo mecanismo."
  "Nova finalidade."

ELEMENTO CENTRAL — Diagrama circular estilo "loop hackeado" (ocupa 55% do slide):
- Mesmo formato do diagrama circular do TikTok, mas com cores Gamefik e conteúdo educacional:

  ESTAÇÃO 1 — topo: ícone de alvo 🎯 em Aquamarine #55FCB9
  Label: "MISSÃO" — Poppins Bold #4B3786
  Sublabel: "Tarefa clara alinhada à aula do dia"

  ESTAÇÃO 2 — direita: ícone de raio ⚡ em Broom #FCEE21
  Label: "XP INSTANTÂNEO" — Poppins Bold #FCEE21 sobre fundo pequeno #4B3786
  Sublabel: "Pontos na hora — não depois da prova"

  ESTAÇÃO 3 — base: ícone de troféu 🏆 em Aquamarine #55FCB9 com brilho
  Label: "RECOMPENSA REAL" — em fundo Aquamarine #55FCB9, texto #1A1A2E
  Sublabel: "Gift cards Nike, Netflix, Spotify..."

  ESTAÇÃO 4 — esquerda: ícone de seta circular em roxo #4B3786
  Label: "PRÓXIMA MISSÃO"
  Sublabel: "O aluno quer continuar — por vontade própria"

- As setas: curvas em Aquamarine #55FCB9, mais brilhantes que as do TikTok
- No centro do círculo: letra "G" estilizada em Poppins ExtraBold #4B3786 com detalhe Aquamarine — o "motor" agora é a Gamefik

RODAPÉ:
- Faixa arredondada fundo #4B3786, texto branco Poppins Bold centralizado:
  "+40% de engajamento comprovado · 440 escolas parceiras"
- "gamefik" Poppins Bold branco, canto inferior direito, pequeno, dentro da faixa.
`.trim(),
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SLIDE 6 — CTA / FRASE MEMORÁVEL
  // Frase poderosa. Ilustração minimalista de um aluno escolhendo estudar.
  // Design: fundo branco. Tipografia grande. CTA claro. Para ser salvo e compartilhado.
  // ──────────────────────────────────────────────────────────────────────────
  {
    id: 6,
    label: "CTA — Os alunos escolhem engajar",
    prompt: `
Crie um slide de carrossel Instagram (formato quadrado 1:1) para a Gamefik.

${BRAND}

CONCEITO: O slide final que é salvo, mandado no grupo pedagógico, e faz o diretor agendar uma demo. Fundo branco. Ilustração emocional de um aluno que ESCOLHE estudar — não por obrigação, mas porque o engajamento fez sentido. Frase poderosa + CTA.

FUNDO: Branco puro (#FFFFFF).

TOPO:
- Badge centralizado: retângulo arredondado, fundo #4B3786, texto branco Poppins SemiBold: "A VIRADA DE CHAVE"

BLOCO TIPOGRÁFICO PRINCIPAL (alinhado à esquerda, 40% do slide):
- "Não" — Poppins ExtraBold #4B3786, gigante
- "compete." — Poppins ExtraBold #4B3786, gigante, mesma linha visual
- Separador: linha horizontal espessa (6px) Aquamarine #55FCB9, 65% da largura
- "Engaja." — Poppins ExtraBold Aquamarine #55FCB9, gigante — mesma escala das linhas anteriores

BLOCO DE TEXTO (abaixo, Poppins Regular #424242, tamanho médio, alinhado à esquerda):
"Escolas que entendem o loop da atenção"
"não precisam proibir o celular —"
"os alunos escolhem engajar."

ILUSTRAÇÃO À DIREITA (ocupa 35% do slide, posicionada ao lado do texto):
- Personagem jovem flat vector 2D — aluno adolescente estilizado
- Expressão: concentrado e satisfeito — não forçado, genuinamente engajado
- Ele segura um tablet com uma missão aberta na tela — XP brilhando em Aquamarine
- Ao redor dele: ícones pequenos flutuando de XP "+150 XP" em #FCEE21, estrela dourada ★, check verde ✓
- Fundo da ilustração: muito suave, círculo lavanda #F5F1FF atrás do personagem
- Estilo flat vector 2D, limpo, expressivo

CARD CTA (centralizado, abaixo, 20% do slide):
- Retângulo arredondado, borda 2px #4B3786, fundo #F5F1FF
- Ícone calendário em #4B3786, à esquerda
- Texto Poppins SemiBold #4B3786: "Quer ver como funciona na prática?"
- Sublinha Poppins Regular #424242 menor: "Agende uma demo gratuita com a Gamefik."
- Seta → em Aquamarine #55FCB9 à direita do card

LOGO RODAPÉ:
- "game" Poppins ExtraBold #4B3786 + "fik" Poppins ExtraBold Aquamarine #55FCB9, centralizado
- "Infraestrutura de engajamento escolar." — Poppins Regular #424242 tiny
- Linha fina Aquamarine #55FCB9 (2px), 100% da largura, na base.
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
  console.log(`   Tema:   TikTok vs Escola — 68% dos alunos com o cérebro no TikTok`);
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
    tema: "TikTok vs Escola — 68% dos alunos com o cérebro no TikTok",
    briefing: "Briefing-Gamefik-2026-03-09.docx",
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
