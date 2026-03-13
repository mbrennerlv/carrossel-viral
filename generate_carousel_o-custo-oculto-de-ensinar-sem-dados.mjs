/**
 * generate_carousel_o-custo-oculto-de-ensinar-sem-dados.mjs
 * Geração de imagens — Carrossel: O Custo Oculto de Ensinar Sem Dados
 * ID: GAM-2026-2030
 * Gerado pelo Agente 3 — Gamefik Content Engine
 *
 * Execução: node generate_carousel_o-custo-oculto-de-ensinar-sem-dados.mjs
 * Imagens salvas em: ./output/carousel-o-custo-oculto-de-ensinar-sem-dados/
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const genAI     = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_KEY);
const OUT_DIR   = path.join(__dirname, 'output/carousel-o-custo-oculto-de-ensinar-sem-dados');

const SLIDES = [
  // SLIDE 1 — CAPA
  {
    prompt: `Crie um slide de capa para Instagram 1080x1080px. Layout: coluna esquerda (38%) com fundo lilás suave #F5F0FF contendo UMA ilustração flat vector minimalista de Fundo escuro com gradiente azul petróleo. Número 67% gigante em destaque com efeito de glitch sutil. Silhueta de um gestor olhando para um quadro cheio de interrogações. Tipografia bold, moderna, contrastante.. Coluna direita (62%) fundo branco puro com hierarquia textual limpa: (1) rótulo pequeno "DADOS PEDAGÓGICOS" em caixa alta cinza #424242 Poppins 500 tracking amplo, (2) título forte "Você ensina o assunto errado" em Poppins ExtraBold 800 cor #424242 2-3 linhas, (3) destaque numérico "67%" em Poppins ExtraBold enorme cor aquamarine #55FCB9 com linha-sublinhado roxo #4B3786 abaixo, (4) subtítulo curto "67% dos gestores não sabem qual tópico causa mais desistências na própria escola" Poppins Regular cinza. Rodapé com Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé. REGRA CRÍTICA: cada informação aparece UMA única vez. Sem repetições. IDENTIDADE VISUAL GAMEFIK — OBRIGATÓRIO:
• Formato: 1080x1080px quadrado
• Estilo: minimalista premium, editorial B2B, startup educacional
• TIPOGRAFIA: Poppins — títulos ExtraBold 800, subtítulos SemiBold 600, corpo Regular 400
• PALETA: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• ILUSTRAÇÕES: flat vector 2D, personagens educacionais estilizados, traços limpos, sem fotorrealismo
• REGRA: máximo 3 elementos por slide, margens generosas 48px+, muito espaço em branco
• PROIBIDO: degradê escuro, fundo pesado, clipart genérico, texto ilegível, elementos decorativos excessivos
• Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé.`,
    filename: "slide-01.png",
  },

  // SLIDE 2 — PROBLEMA
  {
    prompt: `Crie slide Instagram 1080x1080px sobre o problema. Fundo branco puro. Terço superior: título "Gestão no escuro custa caro" Poppins ExtraBold 800 roxo #4B3786 centralizado, abaixo subtítulo "Sem dados granulares, cada decisão pedagógica vira um chute bem intencionado" Poppins Regular cinza. Dois terços inferiores: ilustração flat vector grande centralizada mostrando Ilustração flat de um gestor em uma encruzilhada com setas apontando para várias direções, todas sem rótulo. Ícones de dinheiro, relógio e livros sendo jogados em um buraco escuro. Paleta em tons de cinza e vermelho sutil para tensão.. Paleta da ilustração: roxo #4B3786 + aquamarine #55FCB9 + branco. Se houver bullets: "Currículo montado por intuição, não por evidência | Reforço escolar genérico que não ataca o gargalo real | Recursos investidos onde já funciona, ignorando onde o aluno trava" como 2-3 linhas discretas abaixo da ilustração em Poppins Regular pequeno. Rodapé: Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé. Estilo: respiração visual, muito espaço branco. IDENTIDADE VISUAL GAMEFIK — OBRIGATÓRIO:
• Formato: 1080x1080px quadrado
• Estilo: minimalista premium, editorial B2B, startup educacional
• TIPOGRAFIA: Poppins — títulos ExtraBold 800, subtítulos SemiBold 600, corpo Regular 400
• PALETA: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• ILUSTRAÇÕES: flat vector 2D, personagens educacionais estilizados, traços limpos, sem fotorrealismo
• REGRA: máximo 3 elementos por slide, margens generosas 48px+, muito espaço em branco
• PROIBIDO: degradê escuro, fundo pesado, clipart genérico, texto ilegível, elementos decorativos excessivos
• Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé.`,
    filename: "slide-02.png",
  },

  // SLIDE 3 — INSIGHTS
  {
    prompt: `Crie slide Instagram 1080x1080px com lista de insights. Fundo branco. Título topo: "4 verdades que os dados revelam" Poppins ExtraBold roxo #4B3786. Subtítulo: "O fracasso escolar tem padrão, e quase ninguém está olhando para ele" Poppins Regular cinza pequeno. Abaixo: 3 cards horizontais empilhados com espaçamento generoso. Cada card: fundo branco, borda esquerda 4px sólida (card 1: aquamarine #55FCB9, card 2: roxo #4B3786, card 3: amarelo #FCEE21), número grande e negrito à esquerda, ícone flat vector central representando o item, texto à direita. Card 1: número "1" grande roxo #4B3786, texto "Frações no 5º ano causa 40% das desistências, o problema é cirúrgico, não generalizado". Card 2: número "2" grande roxo #4B3786, texto "Gestores gastam energia em áreas que já funcionam e ignoram os 3 ou 4 tópicos que destroem a jornada do aluno". Card 3: número "3" grande roxo #4B3786, texto "Cada decisão errada custa entre R$ 50 mil e R$ 200 mil em recursos humanos por semestre". Rodapé: Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé. IDENTIDADE VISUAL GAMEFIK — OBRIGATÓRIO:
• Formato: 1080x1080px quadrado
• Estilo: minimalista premium, editorial B2B, startup educacional
• TIPOGRAFIA: Poppins — títulos ExtraBold 800, subtítulos SemiBold 600, corpo Regular 400
• PALETA: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• ILUSTRAÇÕES: flat vector 2D, personagens educacionais estilizados, traços limpos, sem fotorrealismo
• REGRA: máximo 3 elementos por slide, margens generosas 48px+, muito espaço em branco
• PROIBIDO: degradê escuro, fundo pesado, clipart genérico, texto ilegível, elementos decorativos excessivos
• Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé.`,
    filename: "slide-03.png",
  },

  // SLIDE 4 — DADO
  {
    prompt: `Crie slide Instagram 1080x1080px com dado de impacto. Fundo roxo sólido #4B3786. Centro absoluto: número/dado "34%" em Poppins ExtraBold 900 gigante cor aquamarine #55FCB9, ocupa 50% da altura. Abaixo do número: texto contextualizador "Escolas com IA mapeando gargalos reverteram resultados em apenas um semestre" Poppins SemiBold branco. Abaixo: bullets curtos "Sem contratar mais professores | Sem comprar novo material didático | Apenas redirecionando recursos para onde os dados apontavam" em Poppins Regular branco 400 com pontinhos aquamarine como marcador. Elemento decorativo sutil: arco ou linha aquamarine atrás do número. Rodapé: Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé. versão branca/aquamarine. IDENTIDADE VISUAL GAMEFIK — OBRIGATÓRIO:
• Formato: 1080x1080px quadrado
• Estilo: minimalista premium, editorial B2B, startup educacional
• TIPOGRAFIA: Poppins — títulos ExtraBold 800, subtítulos SemiBold 600, corpo Regular 400
• PALETA: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• ILUSTRAÇÕES: flat vector 2D, personagens educacionais estilizados, traços limpos, sem fotorrealismo
• REGRA: máximo 3 elementos por slide, margens generosas 48px+, muito espaço em branco
• PROIBIDO: degradê escuro, fundo pesado, clipart genérico, texto ilegível, elementos decorativos excessivos
• Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé.`,
    filename: "slide-04.png",
  },

  // SLIDE 5 — SOLUÇÃO
  {
    prompt: `Crie slide Instagram 1080x1080px apresentando a solução Gamefik. Fundo lilás suave #F5F0FF. Layout: metade esquerda com mockup de dashboard/app educacional flat vector (tela de tablet/computador mostrando gráficos e dados coloridos de alunos, paleta Gamefik). Metade direita fundo branco: título "A Gamefik mostra onde o aluno trava" Poppins ExtraBold roxo #4B3786, subtítulo "Cada resposta errada vira dado, cada padrão vira relatório, cada relatório vira ação" Poppins SemiBold, lista "IA mapeia cada interação e identifica padrões de falha por aluno, turma e conteúdo | Relatórios mostram exatamente: 'Matemática, Frações, 45% dos 7º anos caem aqui' | Gestor realoca professores, reforço e verba para o ponto exato do problema" em 3 bullets Poppins Regular com check ✓ aquamarine. Badge redondo amarelo #FCEE21 com texto "Gamefik IA" no canto superior direito do mockup. Rodapé: Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé. IDENTIDADE VISUAL GAMEFIK — OBRIGATÓRIO:
• Formato: 1080x1080px quadrado
• Estilo: minimalista premium, editorial B2B, startup educacional
• TIPOGRAFIA: Poppins — títulos ExtraBold 800, subtítulos SemiBold 600, corpo Regular 400
• PALETA: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• ILUSTRAÇÕES: flat vector 2D, personagens educacionais estilizados, traços limpos, sem fotorrealismo
• REGRA: máximo 3 elementos por slide, margens generosas 48px+, muito espaço em branco
• PROIBIDO: degradê escuro, fundo pesado, clipart genérico, texto ilegível, elementos decorativos excessivos
• Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé.`,
    filename: "slide-05.png",
  },

  // SLIDE 6 — FECHAMENTO
  {
    prompt: `Crie slide Instagram 1080x1080px de fechamento e CTA. Fundo branco ou lilás suave #F5F0FF. Área central dominante: frase "Dados não mentem. Chutes sim." Poppins ExtraBold 800 roxo #4B3786, centralizada, grande. Abaixo: subtítulo "Você sabe qual assunto mais alunos DESISTEM na sua escola?" Poppins Regular cinza. Elemento visual: ilustração flat vector pequena de educador satisfeito/vitorioso ou símbolo de conquista. Abaixo da ilustração: pergunta de engajamento "Desbloqueie relatórios de impacto pedagógico com IA Gamefik" em Poppins Italic cinza. CTA: retângulo roxo #4B3786 com texto branco "Conheça a Gamefik" Poppins SemiBold. Rodapé centralizado: Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé. IDENTIDADE VISUAL GAMEFIK — OBRIGATÓRIO:
• Formato: 1080x1080px quadrado
• Estilo: minimalista premium, editorial B2B, startup educacional
• TIPOGRAFIA: Poppins — títulos ExtraBold 800, subtítulos SemiBold 600, corpo Regular 400
• PALETA: roxo #4B3786 | aquamarine #55FCB9 | amarelo #FCEE21 | cinza #424242 | branco #FFFFFF | lilás suave #F5F0FF
• ILUSTRAÇÕES: flat vector 2D, personagens educacionais estilizados, traços limpos, sem fotorrealismo
• REGRA: máximo 3 elementos por slide, margens generosas 48px+, muito espaço em branco
• PROIBIDO: degradê escuro, fundo pesado, clipart genérico, texto ilegível, elementos decorativos excessivos
• Logo Gamefik: escreva "gamefik" em Poppins SemiBold roxo #4B3786 com um pequeno ícone circular preenchido roxo à esquerda. Posicione centralizado no rodapé.`,
    filename: "slide-06.png",
  }
];

async function gerarSlide(slide, index) {
  console.log(`\nGerando slide ${index + 1}/${SLIDES.length}: ${slide.filename}`);

  const model  = genAI.getGenerativeModel({ model: 'gemini-3-pro-image-preview' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: slide.prompt }] }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
  });

  const parts    = result.response.candidates[0].content.parts;
  const imgPart  = parts.find(p => p.inlineData?.mimeType?.startsWith('image'));

  if (!imgPart) {
    // Fallback: tenta extrair imagem de qualquer parte
    const anyImg = parts.find(p => p.inlineData);
    if (!anyImg) throw new Error(`Slide ${index + 1}: nenhuma imagem retornada pelo Gemini`);
    const buffer = Buffer.from(anyImg.inlineData.data, 'base64');
    fs.writeFileSync(path.join(OUT_DIR, slide.filename), buffer);
  } else {
    const buffer = Buffer.from(imgPart.inlineData.data, 'base64');
    fs.writeFileSync(path.join(OUT_DIR, slide.filename), buffer);
  }

  console.log(`  ✅ Salvo: ${slide.filename}`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`\n🎨 Gerando carrossel: O Custo Oculto de Ensinar Sem Dados`);
  console.log(`📁 Destino: ${OUT_DIR}\n`);

  let sucessos = 0;
  for (let i = 0; i < SLIDES.length; i++) {
    try {
      await gerarSlide(SLIDES[i], i);
      sucessos++;
      if (i < SLIDES.length - 1) {
        await new Promise(r => setTimeout(r, 3000)); // rate limit Gemini
      }
    } catch (err) {
      console.error(`  ❌ Erro slide ${i + 1}:`, err.message);
    }
  }

  console.log(`\n✅ ${sucessos}/${SLIDES.length} slides gerados em ${OUT_DIR}/`);
  if (sucessos > 0) {
    console.log('Arquivos:', fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.png')).join(', '));
  }
}

main().catch(console.error);
