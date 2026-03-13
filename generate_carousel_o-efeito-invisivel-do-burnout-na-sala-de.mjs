/**
 * generate_carousel_o-efeito-invisivel-do-burnout-na-sala-de.mjs
 * Geração de imagens — Carrossel: O Efeito Invisível do Burnout na Sala de Aula
 * ID: GAM-2026-2031
 * Gerado pelo Agente 3 — Gamefik Content Engine
 *
 * Execução: node generate_carousel_o-efeito-invisivel-do-burnout-na-sala-de.mjs
 * Imagens salvas em: ./output/carousel-o-efeito-invisivel-do-burnout-na-sala-de/
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const genAI      = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_KEY);
const OUT_DIR    = path.join(__dirname, 'output/carousel-o-efeito-invisivel-do-burnout-na-sala-de');
const LOGO_PATH  = path.join(__dirname, 'assets', 'logo-gamefik.png');
const TEM_LOGO   = true && fs.existsSync(LOGO_PATH);

// Pré-carrega a logo uma vez para reusar em todos os slides
const LOGO_B64   = TEM_LOGO ? fs.readFileSync(LOGO_PATH).toString('base64') : null;

if (TEM_LOGO) {
  console.log('✅ Logo Gamefik carregada — será enviada ao Gemini em cada slide.');
} else {
  console.log('⚠️  Logo não encontrada em assets/logo-gamefik.png — slides usarão texto como logo.');
}

const SLIDES = [
  // SLIDE 1 — CAPA
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium, flat vector 2D com traços limpos. Fundo dividido verticalmente: painel esquerdo em lilás suave #F5F0FF ocupando 45% da largura, painel direito em branco #FFFFFF ocupando 55%. No painel lilás, personagem flat vector de uma professora brasileira de costas, cabelo preso, postura levemente curvada de cansaço, segurando um livro contra o peito, traços simples sem fotorrealismo, cores em tons de roxo #4B3786 e cinza #424242. No painel branco, no topo esquerdo, um chip/hashtag discreto em fundo aquamarine #55FCB9 com texto bold escuro 'BURNOUT DOCENTE'. Abaixo, título em Poppins ExtraBold 800 cor roxo #4B3786: 'Seu aluno não está desmotivado. Você está.' ocupando duas linhas. Abaixo do título, subtítulo em Poppins SemiBold 600 cor cinza #424242: '150 mil professores afastados por burnout e depressão no Brasil (CNTE)'. Badge arredondado em fundo aquamarine #55FCB9 com texto bold escuro '150 MIL AFASTADOS' posicionado abaixo do subtítulo. Na parte inferior do painel branco, texto em Poppins Regular 400 cinza #424242: 'Deslize para entender o que ninguém fala sobre burnout na sala de aula' com uma seta para a direita. No canto superior direito do slide, ícone minimalista de bateria em vermelho mostrando 3% de carga. Espaço em branco generoso nas bordas. Rodapé centralizado com a logo original da Gamefik posicionada sobre fundo branco. Sem degradê escuro, sem fundo pesado, visual leve e convidativo.`,
    filename: "slide-01.jpeg",
  },

  // SLIDE 2 — PROBLEMA
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium, flat vector 2D. Fundo branco #FFFFFF com leve textura de papel. No topo, título em Poppins ExtraBold 800 cor roxo #4B3786: 'Você se reconhece aqui?' e logo abaixo subtítulo em Poppins SemiBold 600 cor cinza #424242: 'O esgotamento tem sintomas que ninguém vê, mas todos sentem'. Abaixo, três blocos horizontais empilhados verticalmente, cada um sendo um card com bordas arredondadas e fundo lilás suave #F5F0FF, separados por espaço em branco. Card 1: à esquerda ícone flat vector de um relógio derretendo em roxo #4B3786, à direita texto em Poppins SemiBold 600 'Horas extras invisíveis' e abaixo em Regular 400 cinza 'Planejamento, correção, mensagens de pais no domingo'. Card 2: à esquerda ícone flat vector de uma bateria em 3% em vermelho, à direita texto SemiBold 'Reserva emocional zerada' e abaixo Regular cinza 'Você dá aula no automático e sente culpa por isso'. Card 3: à esquerda ícone flat vector de uma medalha apagada/opaca em cinza #424242, à direita texto SemiBold 'Sem reconhecimento' e abaixo Regular cinza 'Sem pausas reais, sem espaço para dizer não aguento mais'. Na base dos três cards, uma pílula/badge com fundo amarelo #FCEE21 e texto bold escuro: 'Cansaço que contamina a aula'. Canto superior direito: ícone de bateria em vermelho mostrando 15% de carga. Rodapé centralizado com logo original da Gamefik. Visual limpo, máximo três elementos visuais principais, sem elementos decorativos excessivos.`,
    filename: "slide-02.jpeg",
  },

  // SLIDE 3 — CONTEXTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium, flat vector 2D. Fundo com gradiente muito sutil de lilás suave #F5F0FF no topo para branco #FFFFFF na base. No topo centralizado, título em Poppins ExtraBold 800 cor roxo #4B3786: 'Quatro verdades que mudam tudo' e subtítulo em Poppins SemiBold 600 cinza #424242: 'Burnout não é falha sua, é falha do sistema'. Abaixo, grid 2x2 com quatro cards quadrados de bordas arredondadas. Card superior esquerdo: fundo roxo #4B3786, número '1' grande em aquamarine #55FCB9, ícone flat de um prédio escolar com uma rachadura em branco, texto branco Poppins SemiBold: 'Burnout é sobrecarga estrutural, não fraqueza de caráter'. Card superior direito: fundo branco com borda roxo #4B3786, número '2' grande em roxo, ícone flat de um radar pulsando em roxo com ondas em aquamarine, texto roxo Poppins SemiBold: 'Alunos captam sua energia antes da sua palavra'. Pílula aquamarine sobre este card com texto bold 'Radar emocional'. Card inferior esquerdo: fundo branco com borda roxo, número '3' grande em roxo, ícone flat de joystick com engrenagem em roxo e aquamarine, texto roxo SemiBold: 'Gamificação reduz carga cognitiva e reacende engajamento'. Card inferior direito: fundo roxo #4B3786, número '4' grande em amarelo #FCEE21, ícone flat de troféu brilhando em amarelo, texto branco SemiBold: 'Reconhecimento real reabastece a motivação docente'. Canto superior direito: ícone de bateria em amarelo mostrando 45% de carga. Rodapé centralizado com logo original da Gamefik. Tipografia limpa, espaço generoso entre os cards.`,
    filename: "slide-03.jpeg",
  },

  // SLIDE 4 — DADO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium, flat vector 2D. Fundo branco #FFFFFF limpo. No topo, título em Poppins ExtraBold 800 roxo #4B3786: 'O dado que a gestão precisa ver' e subtítulo Poppins SemiBold 600 cinza #424242: 'Menos burocracia para o professor significa mais conexão com o aluno'. No centro do slide, visualização de dados com duas barras de progresso horizontais grandes com bordas arredondadas. Barra superior com label bold 'ANTES da gamificação' à esquerda, barra cheia longa em vermelho escuro representando carga total. Barra inferior com label bold 'DEPOIS da gamificação' à esquerda, barra mais curta em aquamarine #55FCB9 representando carga reduzida. Entre as barras, uma pílula/badge grande com fundo aquamarine #55FCB9 e texto bold escuro: 'Escolas com gamificação: -34% de carga administrativa docente'. Abaixo das barras, à direita, ilustração flat vector pequena de um professor sorridente ao lado de três alunos engajados, traços simples, cores em roxo e aquamarine. Texto em Poppins Regular 400 cinza: 'Quando o professor respira, o aluno aprende. É simples assim.' Selo discreto no canto inferior esquerdo: 'Fonte: Fundação Lemann, 2024' em texto pequeno cinza. Canto superior direito: ícone de bateria em aquamarine mostrando 70% de carga. Rodapé centralizado com logo original da Gamefik. Sem degradê pesado, visual leve e científico.`,
    filename: "slide-04.jpeg",
  },

  // SLIDE 5 — SOLUÇÃO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium, flat vector 2D. Layout dividido verticalmente ao meio com uma seta grande estilizada apontando da esquerda para a direita no centro, em aquamarine #55FCB9. Lado esquerdo com fundo cinza claro: label no topo em pílula vermelha escura com texto branco bold 'ANTES'. Personagem flat vector de professor brasileiro exausto sentado em mesa cercado por três elementos: pilha de papéis, planilha e relógio, tudo em tons de cinza #424242 e vermelho opaco. Texto Poppins SemiBold cinza escuro abaixo: 'Horas perdidas com relatórios, correções e burocracia'. Lado direito com fundo lilás suave #F5F0FF: label no topo em pílula aquamarine #55FCB9 com texto bold escuro 'DEPOIS com Gamefik'. Mesmo personagem agora sorridente, de pé, segurando tablet que mostra interface simplificada com gráficos, ao redor três alunos engajados com badges flutuando sobre suas cabeças em roxo #4B3786 e aquamarine. Badges com logos estilizados minimalistas sugerindo recompensas. Texto Poppins SemiBold roxo abaixo: 'A IA cuida dos relatórios, você cuida do humano'. Na base do slide, card retangular arredondado roxo #4B3786 ocupando toda a largura com título branco Poppins ExtraBold: 'Você cuida do humano, a IA cuida do resto' e dado em aquamarine bold: '5h/semana devolvidas ao professor'. Canto superior direito: ícone de bateria em verde mostrando 90% de carga. Rodapé centralizado com logo original da Gamefik sobre o card roxo em branco.`,
    filename: "slide-05.jpeg",
  },

  // SLIDE 6 — FECHAMENTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium, flat vector 2D. Fundo roxo #4B3786 elegante e sólido. No centro superior, aspas decorativas grandes em aquamarine #55FCB9 estilizadas. Abaixo das aspas, frase principal em Poppins ExtraBold 800 branco #FFFFFF em tamanho grande ocupando o terço superior: 'Burnout é problema de design, não de caráter'. Abaixo, subtítulo em Poppins SemiBold 600 lilás claro: 'Salve este carrossel e compartilhe com um professor que precisa ouvir isso'. No centro do slide, três linhas de texto em Poppins Regular 400 branco com ícones flat à esquerda: ícone de bookmark/salvar em amarelo #FCEE21 seguido de 'Salve para lembrar: você não é fraco, você está sobrecarregado', ícone de compartilhar em aquamarine #55FCB9 seguido de 'Compartilhe com a gestão da sua escola, essa conversa precisa acontecer', ícone de comentário em amarelo seguido de 'Responda nos comentários a pergunta abaixo'. Na parte inferior, card retangular com bordas arredondadas e fundo aquamarine #55FCB9 como CTA. Dentro do card, texto bold escuro Poppins ExtraBold: 'Quantas horas por semana você gasta com relatórios que a IA poderia fazer?' e abaixo uma pílula menor com fundo amarelo #FCEE21 e texto bold escuro: 'Teste grátis a Gamefik' com seta para direita. Canto superior direito: ícone de bateria em verde vibrante mostrando 100% de carga com pequeno raio de energia. Rodapé centralizado com logo original da Gamefik em versão branca sobre o fundo roxo.`,
    filename: "slide-06.jpeg",
  }
];

async function gerarSlide(slide, index) {
  console.log(`\nGerando slide ${index + 1}/${SLIDES.length}: ${slide.filename}`);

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
  console.log(`\n🎨 Gerando carrossel: O Efeito Invisível do Burnout na Sala de Aula`);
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
    console.log('Arquivos:', fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.png')).join(', '));
  }
}

main().catch(console.error);
