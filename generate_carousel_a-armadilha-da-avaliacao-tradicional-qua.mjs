/**
 * generate_carousel_a-armadilha-da-avaliacao-tradicional-qua.mjs
 * Geração de imagens — Carrossel: A Armadilha da Avaliação Tradicional: Quando Notas Matam a Curiosidade
 * ID: GAM-2026-2047
 * Gerado pelo Agente 3 — Gamefik Content Engine
 *
 * Execução: node generate_carousel_a-armadilha-da-avaliacao-tradicional-qua.mjs
 * Imagens salvas em: ./output/carousel-a-armadilha-da-avaliacao-tradicional-qua/
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const genAI      = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_KEY);
const OUT_DIR    = path.join(__dirname, 'output/carousel-a-armadilha-da-avaliacao-tradicional-qua');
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
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial B2B educacional brasileiro. Layout em split vertical: painel esquerdo (40%) em lilás suave #F5F0FF com ilustração flat vector de um estudante adolescente brasileiro estilizado, traços limpos, segurando uma prova com expressão pensativa, ao lado dele um pequeno gráfico de barras ascendente em verde aquamarine #55FCB9 que ele não consegue ver (barras parcialmente transparentes, como fantasma). Painel direito (60%) com fundo branco #FFFFFF. No topo do painel direito, chip discreto em formato pílula com fundo aquamarine #55FCB9 e texto bold em cinza #424242: 'AVALIAÇÃO ESCOLAR'. Abaixo, título em Poppins ExtraBold 800 cor roxo #4B3786 em duas linhas: 'Ele tirou 6 e desistiu.' Logo abaixo, subtítulo em Poppins SemiBold 600 cor cinza #424242: 'Ninguém viu que ele aprendeu 40% mais que antes.' Abaixo do subtítulo, badge retangular arredondado com fundo aquamarine #55FCB9, dentro o número '87%' em Poppins ExtraBold 800 roxo #4B3786 seguido de texto menor em Regular 400: 'dos professores concordam que a avaliação tradicional não reflete o progresso real'. Espaço em branco generoso nas bordas, atmosfera leve e convidativa, sem peso visual. Rodapé centralizado com logo Gamefik original posicionada na base da imagem. Máximo três elementos visuais principais: personagem, chip de tema, badge de dado.`,
    filename: "slide-01.jpeg",
  },

  // SLIDE 2 — PROBLEMA
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial B2B educacional brasileiro. Fundo branco #FFFFFF. No topo, título em Poppins ExtraBold 800 cor roxo #4B3786: 'O ciclo invisível do desengajamento'. Subtítulo logo abaixo em Poppins SemiBold 600 cor cinza #424242: 'Você dá aula, corrige, devota energia. O aluno só enxerga vermelho.' Área central ocupada por uma linha do tempo vertical descendente com três cenas conectadas por seta larga apontando para baixo em cinza #424242. Cena 1 no topo: ícone flat vector de professor em frente a lousa com expressão motivada, cores vibrantes roxo #4B3786 e aquamarine #55FCB9, label ao lado em Poppins SemiBold 600: 'Professor prepara e ensina com dedicação'. Cena 2 no meio: ícone flat vector de aluno recebendo prova com expressão neutra, cores desbotadas em tons de cinza com apenas um círculo vermelho na prova, label ao lado: 'Aluno recebe a prova e só vê o que errou'. Cena 3 na base: ícone flat vector de cadeira vazia em sala de aula, completamente em cinza claro quase preto e branco, label ao lado: 'Desengajamento vira evasão silenciosa'. Frase de destaque em pílula com fundo amarelo #FCEE21 posicionada entre a cena 2 e 3: 'Só vê o que errou.' em Poppins ExtraBold 800 cinza #424242. Espaço em branco generoso nas laterais. Rodapé centralizado com logo Gamefik original na base da imagem.`,
    filename: "slide-02.jpeg",
  },

  // SLIDE 3 — CONTEXTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial B2B educacional brasileiro. Fundo roxo escuro #4B3786 ocupando toda a imagem. No topo, título em Poppins ExtraBold 800 cor branco #FFFFFF: '4 falhas que ninguém questiona'. Subtítulo em Poppins SemiBold 600 cor lilás claro #F5F0FF: 'O sistema avaliativo foi desenhado para classificar, não para motivar.' Logo abaixo, destaque em pílula com fundo amarelo #FCEE21 e texto em Poppins ExtraBold 800 cinza #424242: 'Classificar ≠ Motivar'. Área central com grid 2x2 de quatro cards arredondados com fundo branco #FFFFFF semitransparente. Card superior esquerdo: número '1' grande em aquamarine #55FCB9, ícone flat vector de balança desequilibrada em branco, texto em Poppins Regular 400 roxo #4B3786: 'Avaliação binária certo/errado ignora o processo'. Card superior direito: número '2' grande em aquamarine #55FCB9, ícone flat vector de espelho quebrado, texto: 'Aluno nunca enxerga seu próprio progresso'. Card inferior esquerdo: número '3' grande em aquamarine #55FCB9, ícone flat vector de relógio atrasado, texto: 'Feedback chega tarde demais para corrigir rota'. Card inferior direito: número '4' grande em aquamarine #55FCB9, ícone flat vector de troféu apagado com brilho off, texto: 'Celebração de avanços simplesmente não existe'. Cada card com bordas arredondadas e espaçamento uniforme entre eles. Rodapé centralizado com logo Gamefik original na base da imagem sobre o fundo roxo.`,
    filename: "slide-03.jpeg",
  },

  // SLIDE 4 — DADO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial B2B educacional brasileiro. Fundo dividido horizontalmente: metade superior branco #FFFFFF, metade inferior lilás suave #F5F0FF. Na metade superior centralizado, número gigante '73%' em Poppins ExtraBold 800 cor vermelha intensa, ocupando grande parte do espaço. Logo abaixo do número, título em Poppins ExtraBold 800 roxo #4B3786: 'abandonam por desmotivação'. Subtítulo em Poppins SemiBold 600 cinza #424242: 'Não é falta de conteúdo. É falta de reconhecimento.' Na metade inferior, ilustração flat vector 2D de silhuetas estilizadas de cinco alunos caminhando em fila em direção a uma porta de escola aberta, em tons de cinza #424242, com o último aluno da fila olhando para trás com expressão triste, este aluno com um leve toque de cor aquamarine #55FCB9 representando potencial desperdiçado. Ao lado da ilustração, card arredondado roxo #4B3786 com texto em Poppins Regular 400 branco: 'Pesquisa INEP 2023: principal fator de evasão é desmotivação por notas baixas, não dificuldade acadêmica'. Pílula pequena no canto com fundo amarelo #FCEE21 e texto cinza #424242 em Poppins SemiBold 600: 'Fonte: INEP 2023'. Frase de destaque adicional em Poppins SemiBold 600 roxo #4B3786 na parte inferior: 'O sistema pune quem está tentando e silencia quem está evoluindo.' Rodapé centralizado com logo Gamefik original na base da imagem.`,
    filename: "slide-04.jpeg",
  },

  // SLIDE 5 — SOLUÇÃO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial B2B educacional brasileiro. Fundo com gradiente suave de roxo #4B3786 no canto superior esquerdo para aquamarine #55FCB9 no canto inferior direito, transição leve e clean. No topo, título em Poppins ExtraBold 800 cor branco #FFFFFF: 'E se cada micro-avanço contasse?' Subtítulo em Poppins SemiBold 600 cor amarelo #FCEE21: 'Gamefik mapeia progresso real e celebra evolução em tempo real.' Área central: ilustração flat vector 2D de um celular smartphone grande centralizado com tela mostrando dashboard gamificado simplificado — barra de progresso horizontal subindo em aquamarine #55FCB9, três notificações empilhadas com ícones de estrela e texto '+15 pontos por melhoria', '+10 por colaboração com colegas', '+20 por evolução conceitual', e logo Gamefik sutil no topo da tela do celular. Ao redor do celular flutuando, três ícones flat vector de rewards: um tênis estilizado, um ícone de play/streaming e um ícone de lanche, representando recompensas tangíveis. Pílula de destaque em fundo amarelo #FCEE21 posicionada abaixo do celular com texto Poppins ExtraBold 800 cinza #424242: 'Progresso visível AGORA.' Na base, três itens em lista horizontal com ícones pequenos e texto branco Poppins Regular 400: 'Cada acerto vira ponto visível', 'Evolução em tempo real', 'Rewards reais que motivam'. Rodapé centralizado com logo Gamefik original na base da imagem.`,
    filename: "slide-05.jpeg",
  },

  // SLIDE 6 — FECHAMENTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial B2B educacional brasileiro. Fundo com gradiente suave e leve de lilás #F5F0FF para branco #FFFFFF, sensação de abertura e leveza. No centro superior, título em Poppins ExtraBold 800 cor roxo #4B3786: 'Avaliação que celebra progresso.' Subtítulo em Poppins SemiBold 600 cinza #424242 logo abaixo: 'Não apenas resultado final, mas cada passo da jornada.' Área central: pergunta de engajamento em Poppins ExtraBold 800 cor roxo #4B3786 tamanho grande centralizada: 'Seus alunos sabem que estão evoluindo a cada aula?' Abaixo da pergunta, dois ícones flat vector lado a lado: ícone de bookmark/salvar estilizado em aquamarine #55FCB9 com label 'Salve este carrossel' em Poppins SemiBold 600 cinza #424242, e ícone de seta de compartilhamento em aquamarine #55FCB9 com label 'Compartilhe com sua equipe'. Pílula de destaque com fundo amarelo #FCEE21 e texto Poppins ExtraBold 800 cinza #424242: 'Salve e compartilhe.' posicionada abaixo dos ícones. Na parte inferior, texto em Poppins Regular 400 cinza #424242: 'Descubra como transformar avaliação em celebração com a Gamefik.' Ilustração flat vector sutil de um caminho ascendente com pequenas estrelas ao longo dele, representando jornada de progresso, em tons de aquamarine #55FCB9 e amarelo #FCEE21, posicionada discretamente como elemento decorativo lateral. Rodapé centralizado com logo Gamefik original e tagline na base da imagem.`,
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
  console.log(`\n🎨 Gerando carrossel: A Armadilha da Avaliação Tradicional: Quando Notas Matam a Curiosidade`);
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
