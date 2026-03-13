/**
 * generate_carousel_quando-a-disciplina-vira-engajamento.mjs
 * Geração de imagens — Carrossel: Quando a Disciplina Vira Engajamento
 * ID: GAM-2026-2029
 * Gerado pelo Agente 3 — Gamefik Content Engine
 *
 * Execução: node generate_carousel_quando-a-disciplina-vira-engajamento.mjs
 * Imagens salvas em: ./output/carousel-quando-a-disciplina-vira-engajamento/
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const genAI      = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_KEY);
const OUT_DIR    = path.join(__dirname, 'output/carousel-quando-a-disciplina-vira-engajamento');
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
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial educacional brasileiro. Fundo dividido verticalmente ao meio: metade esquerda em lilás suave #F5F0FF, metade direita em branco #FFFFFF. Na metade esquerda, um personagem flat vector estilizado de aluno adolescente brasileiro, traços limpos e simples, de braços cruzados com uma etiqueta vermelha no peito escrito 'PROBLEMA' sendo descascada por uma mão, revelando por baixo uma etiqueta dourada escrito 'POTENCIAL'. O personagem tem expressão neutra que transita para um leve sorriso. Na metade direita, todo o texto posicionado com alinhamento à esquerda e espaço em branco generoso nas bordas. No topo direito, um chip pequeno em formato pílula com fundo aquamarine #55FCB9 e texto em cinza escuro #424242 em Poppins SemiBold: 'Disciplina + Gamificação'. Logo abaixo, o título em Poppins ExtraBold cor roxo #4B3786: 'Seu aluno problema pode vencer'. Abaixo do título, um badge retangular com bordas arredondadas em fundo amarelo #FCEE21, texto em Poppins ExtraBold cor #424242: '68% melhoram com gamificação, não com punição'. Abaixo do badge, o subtítulo em Poppins Regular cor cinza #424242: 'A punição piora o comportamento em 43% dos casos. Sistemas de desafio e recompensa invertem o jogo.' No rodapé, centralizada, a logo original da Gamefik exatamente como fornecida na imagem anexa, sem redesenhar. Sem degradê escuro, sem excesso de elementos, máximo três elementos visuais: personagem com etiqueta, chip de hashtag e badge de dado.`,
    filename: "slide-01.jpeg",
  },

  // SLIDE 2 — PROBLEMA
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial educacional brasileiro. Fundo escuro em roxo profundo #4B3786 transmitindo tensão e peso. No centro do slide, um infográfico circular grande mostrando o ciclo vicioso da punição: três nós conectados por setas curvas vermelhas grossas formando um triângulo rotativo. Primeiro nó: ícone flat de megafone vermelho com a palavra 'Repreensão' em Poppins SemiBold branco abaixo. Segundo nó: ícone flat de aluno cabisbaixo com mãos no rosto com a palavra 'Humilhação' em Poppins SemiBold branco abaixo. Terceiro nó: ícone flat de explosão laranja com a palavra 'Mais indisciplina' em Poppins SemiBold branco abaixo. As setas vermelhas entre os nós criam a sensação de loop infinito. No topo do slide, acima do ciclo, o título em Poppins ExtraBold branco #FFFFFF: 'Punição clássica está destruindo seus alunos'. Logo abaixo do título, subtítulo em Poppins Regular branco com opacidade reduzida: 'Ocorrências, suspensões e gritos criam um ciclo que ninguém vence'. Na parte inferior, abaixo do ciclo, um card retangular com bordas arredondadas em fundo branco semi-transparente, contendo três linhas de texto em Poppins Regular cor branca: 'O aluno é repreendido, sente humilhação, desengaja ainda mais', 'O professor perde a aula inteira tentando conter o caos' e 'A autoimagem negativa se cristaliza: eu sou o problema', cada linha com um pequeno ícone de X vermelho à esquerda. No rodapé, centralizada, a logo original da Gamefik exatamente como fornecida. Estilo limpo com máximo três elementos visuais principais: ciclo central, título e card de texto.`,
    filename: "slide-02.jpeg",
  },

  // SLIDE 3 — CONTEXTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial educacional brasileiro. Fundo claro com gradiente suave de branco #FFFFFF no topo para lilás suave #F5F0FF na base. Título no topo em Poppins ExtraBold cor roxo #4B3786: 'O cérebro adolescente pede desafio, não castigo'. Subtítulo logo abaixo em Poppins SemiBold cor cinza #424242: '4 verdades da neurociência que mudam tudo na sua sala'. O corpo do slide é organizado como uma escada ascendente de quatro degraus indo da esquerda inferior para a direita superior, representando a subida do conhecimento. Cada degrau é um retângulo arredondado colorido com ícone flat à esquerda e texto à direita. Degrau 1 na base, cor de fundo aquamarine #55FCB9 suave: ícone de cérebro com raio, texto em Poppins SemiBold escuro 'Responde 3x mais a recompensa que a punição'. Degrau 2 acima, cor de fundo amarelo #FCEE21 suave: ícone de mão levantada com coração, texto 'Indisciplina busca atenção — gamificação dá atenção positiva'. Degrau 3 acima, cor de fundo lilás: ícone de dois alunos competindo com placar, texto 'Competição saudável canaliza energia destrutiva em protagonismo'. Degrau 4 no topo, cor de fundo roxo #4B3786: ícone de troféu dourado, texto em branco 'Quem ganha prêmio real muda a narrativa sobre si mesmo'. No topo do degrau 4, uma pequena estrela amarela #FCEE21 brilhando. Espaço em branco generoso nas bordas. No rodapé, centralizada, a logo original da Gamefik exatamente como fornecida. Máximo três elementos visuais: escada de degraus, título e estrela de destaque.`,
    filename: "slide-03.jpeg",
  },

  // SLIDE 4 — DADO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial educacional brasileiro. Fundo escuro em cinza #424242 para máximo contraste dos dados. Título no topo em Poppins ExtraBold branco #FFFFFF: 'Escolas gamificadas cortam ocorrências pela metade'. Subtítulo em Poppins SemiBold branco com opacidade reduzida: 'Enquanto a punição aumenta os problemas, a gamificação reduz drasticamente'. No centro do slide, duas barras de progresso horizontais grandes e comparativas, uma sobre a outra, com bordas arredondadas. Barra superior com fundo vermelho, label à esquerda em Poppins SemiBold branco 'Punição clássica', e à direita um badge vermelho escuro com texto '+12% de ocorrências' em Poppins ExtraBold, seta vermelha apontando para cima. Barra inferior com fundo aquamarine #55FCB9 muito mais larga, label à esquerda em Poppins SemiBold branco 'Disciplina gamificada', e à direita um badge grande em aquamarine vibrante com texto '-55% de ocorrências' em Poppins ExtraBold escuro, seta verde apontando para baixo. Entre as duas barras, uma linha tracejada branca separadora. Abaixo das barras, um card retangular arredondado com fundo roxo #4B3786, contendo em Poppins Regular branco: 'A diferença? Trocar NÃO FAÇA ISSO por FAÇA ISSO E GANHE'. A palavra 'FAÇA ISSO E GANHE' em amarelo #FCEE21 bold. No canto inferior esquerdo, um pequeno selo em pílula com fundo amarelo #FCEE21 e texto escuro 'Resultado no 1o semestre'. No rodapé, centralizada, a logo original da Gamefik exatamente como fornecida. Máximo três elementos visuais: as duas barras comparativas, o card de destaque e o selo.`,
    filename: "slide-04.jpeg",
  },

  // SLIDE 5 — SOLUÇÃO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial educacional brasileiro. Fundo branco #FFFFFF limpo e luminoso. Título no topo em Poppins ExtraBold cor roxo #4B3786: 'Na Gamefik, bom comportamento vira conquista'. Subtítulo em Poppins SemiBold cor cinza #424242: 'O aluno com histórico ruim pode virar o TOP da semana'. No centro-esquerda, uma simulação flat vector estilizada de tela de plataforma digital com bordas arredondadas e sombra suave, mostrando um ranking semanal com três posições: primeiro lugar com avatar de aluno usando coroa dourada e nome 'Lucas M.' com estrelas, segundo e terceiro lugares com avatares menores. Ao lado do ranking, números de pontos em aquamarine #55FCB9 bold. À direita da tela simulada, três notificações empilhadas em formato de cards pequenos com bordas arredondadas: card 1 com fundo lilás suave '#F5F0FF' e ícone de aperto de mão, texto '+50 pontos por colaboração' em Poppins SemiBold roxo. Card 2 com fundo amarelo suave e ícone de coração, texto '+30 pontos por respeito'. Card 3 com fundo aquamarine suave e ícone de livro, texto '+20 pontos por participação'. Abaixo de tudo, um banner retangular arredondado com fundo roxo #4B3786, texto centralizado em Poppins ExtraBold: a palavra 'De PROBLEMA a' em branco seguida de 'TOP da semana' em amarelo #FCEE21 com ícone de troféu dourado ao lado. Ao lado esquerdo da tela simulada, um personagem flat vector de aluno brasileiro sorrindo com expressão de orgulho, apontando para o ranking. Espaço em branco generoso. No rodapé, centralizada, a logo original da Gamefik exatamente como fornecida.`,
    filename: "slide-05.jpeg",
  },

  // SLIDE 6 — FECHAMENTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo flat vector 2D minimalista premium, editorial educacional brasileiro. Fundo com gradiente suave de roxo #4B3786 no topo para lilás suave #F5F0FF na base, transmitindo inspiração e abertura. No centro superior, a frase principal em Poppins ExtraBold grande, centralizada, cor branca #FFFFFF: 'Punição mata potencial.' e logo abaixo na mesma tipografia: 'Gamificação o resgata.' onde a palavra 'resgata' está destacada em amarelo #FCEE21 com um sutil brilho dourado ao redor. Abaixo da frase principal, espaço generoso, e depois a pergunta em Poppins SemiBold branco em tamanho menor: 'Qual aluno problema você gostaria de resgatar?'. Abaixo da pergunta, três itens em lista com ícones flat à esquerda em cor aquamarine #55FCB9: ícone de play com texto 'Veja casos reais de alunos que viraram líderes', ícone de engrenagem com texto 'Conheça a estratégia de comportamento + gamificação', ícone de link com texto 'Link na bio: comece a transformação na sua escola'. Todos os textos da lista em Poppins Regular branco. Na parte inferior, um botão estilizado retangular com bordas totalmente arredondadas, fundo aquamarine #55FCB9, texto em Poppins ExtraBold cor roxo #4B3786: 'Conheça a estratégia'. Pequenos ícones decorativos flat de estrelas e mini troféus flutuando sutilmente no fundo, muito discretos e poucos, sem poluir. No rodapé, centralizada, a logo original da Gamefik exatamente como fornecida na imagem anexa. Máximo três elementos visuais: tipografia central, lista com ícones e botão CTA.`,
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
  console.log(`\n🎨 Gerando carrossel: Quando a Disciplina Vira Engajamento`);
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
