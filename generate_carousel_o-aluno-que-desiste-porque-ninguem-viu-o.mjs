/**
 * generate_carousel_o-aluno-que-desiste-porque-ninguem-viu-o.mjs
 * Geração de imagens — Carrossel: O Aluno Que Desiste Porque Ninguém Viu o Esforço
 * ID: GAM-2026-2039
 * Gerado pelo Agente 3 — Gamefik Content Engine
 *
 * Execução: node generate_carousel_o-aluno-que-desiste-porque-ninguem-viu-o.mjs
 * Imagens salvas em: ./output/carousel-o-aluno-que-desiste-porque-ninguem-viu-o/
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const genAI      = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_KEY);
const OUT_DIR    = path.join(__dirname, 'output/carousel-o-aluno-que-desiste-porque-ninguem-viu-o');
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
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium B2B educacional brasileiro, ilustração flat vector 2D com traços limpos. Layout split vertical dividido em dois painéis. PAINEL ESQUERDO (40% da largura): fundo lilás suave #F5F0FF, personagem flat vector de um aluno adolescente brasileiro sentado em uma mesa com cadernos abertos, expressão de dedicação e concentração, iluminado por uma luz quente de abajur, traços simples e estilizados sem fotorrealismo. PAINEL DIREITO (60% da largura): fundo branco #FFFFFF. No topo direito, um chip discreto em formato pílula com fundo roxo #4B3786 e texto branco 'PARA PROFESSORES' em Poppins Regular. Abaixo do chip, título principal em Poppins ExtraBold 800 cor roxo #4B3786 em duas linhas: 'Ele melhorou.' e 'A nota não mostrou.' Abaixo, subtítulo em Poppins SemiBold 600 cor cinza #424242: 'O aluno saiu de 2.0 para 5.5 e o sistema só disse: insuficiente.' Abaixo do subtítulo, um badge retangular arredondado com fundo aquamarine #55FCB9 e texto bold escuro #424242 em Poppins ExtraBold: '2.0 → 5.5 = insuficiente?' Espaço em branco generoso nas bordas, máximo três elementos visuais no painel do personagem. Rodapé centralizado com o logo original da Gamefik sobre fundo branco. Capa leve e convidativa, sem sobrecarga visual.`,
    filename: "slide-01.jpeg",
  },

  // SLIDE 2 — PROBLEMA
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium B2B educacional brasileiro, ilustração flat vector 2D com traços limpos. LAYOUT DE METÁFORA VISUAL: fundo branco #FFFFFF com uma estrada horizontal estilizada em cinza claro que atravessa toda a largura da imagem no terço inferior. Sobre a estrada, pegadas visíveis em roxo #4B3786 começando da esquerda e avançando até aproximadamente 75% do caminho. Na extremidade direita da estrada, uma barreira vertical vermelha vibrante com o número '7.0' em Poppins ExtraBold branco dentro dela. Um personagem flat vector de aluno brasileiro parado logo antes da barreira, cabeça baixa, mochila nas costas, expressão de derrota. PARTE SUPERIOR DA IMAGEM: título em Poppins ExtraBold 800 cor roxo #4B3786: 'O sistema só enxerga a linha de chegada.' Logo abaixo, subtítulo em Poppins SemiBold 600 cor cinza #424242: 'O caminho que o aluno percorreu não existe para a avaliação tradicional.' LADO ESQUERDO, junto ao início das pegadas, três itens de texto em lista vertical com pequenos ícones flat (relógio, gráfico, X vermelho) à esquerda de cada um, texto em Poppins Regular 400 cinza #424242: 'Prova pontual como único termômetro', 'Evolução real ignorada pela média', 'Para quem luta, isso significa: você não serve'. No canto inferior direito, pílula arredondada fundo amarelo #FCEE21 com texto bold escuro: 'Jornada invisível'. Espaço em branco generoso nas bordas. Rodapé centralizado com logo original Gamefik.`,
    filename: "slide-02.jpeg",
  },

  // SLIDE 3 — CONTEXTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium B2B educacional brasileiro, ilustração flat vector 2D com traços limpos. LAYOUT DE INFOGRÁFICO CIRCULAR CENTRAL: fundo lilás suave #F5F0FF. No topo, título em Poppins ExtraBold 800 cor roxo #4B3786: 'Por que o esforço vira invisível?' Subtítulo abaixo em Poppins SemiBold 600 cinza #424242: 'Quatro engrenagens que destroem a motivação de quem mais precisa dela.' No centro da imagem, um diagrama circular de ciclo vicioso com quatro nós conectados por setas curvas em sentido horário. Cada nó é um card arredondado pequeno com ícone flat no topo. Nó 1 (topo, fundo amarelo claro): ícone de régua, texto 'Esforço não medido'. Nó 2 (direita, fundo laranja claro): ícone de boletim, texto 'Nota abaixo da média'. Nó 3 (baixo, fundo vermelho claro): ícone de balança, texto 'Comparação com colegas'. Nó 4 (esquerda, fundo vermelho escuro): ícone de porta de saída, texto 'Desistência'. As setas escurecem progressivamente do amarelo ao vermelho escuro. No centro exato do ciclo, silhueta de aluno com expressão de derrota em cinza #424242. Abaixo do diagrama, badge pílula com fundo roxo #4B3786 e texto branco Poppins ExtraBold: 'Ciclo de desmotivação irreversível'. Espaço em branco nas bordas. Rodapé centralizado com logo original Gamefik.`,
    filename: "slide-03.jpeg",
  },

  // SLIDE 4 — DADO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium B2B educacional brasileiro, ilustração flat vector 2D com traços limpos. LAYOUT DE CARD DE DESTAQUE COM DADO NUMÉRICO: fundo dividido horizontalmente. METADE SUPERIOR: fundo branco #FFFFFF. Título em Poppins ExtraBold 800 cor roxo #4B3786: 'Reconhecer o progresso muda tudo.' Subtítulo em Poppins SemiBold 600 cinza #424242: 'Quando o aluno vê que está avançando, ele não para.' Abaixo, três linhas de texto com ícones flat à esquerda (estrela, gráfico ascendente, cérebro) em Poppins Regular 400 cinza #424242: 'Stanford 2024: reconhecimento de progresso incremental aumenta persistência em 76%', 'Funciona mesmo com notas iniciais baixas', 'O gatilho não é a nota final, é a percepção de avanço'. METADE INFERIOR: um grande card retangular arredondado com fundo roxo #4B3786 ocupando a largura central. Dentro do card, o número '+76%' em Poppins ExtraBold enorme cor aquamarine #55FCB9, brilhante. Abaixo do número, texto 'de persistência quando o progresso é visível' em Poppins SemiBold branco #FFFFFF. À direita do texto, silhueta flat de aluno subindo três degraus iluminados em dourado e aquamarine. Selo discreto no canto inferior direito do card: 'Stanford 2024, adaptado Brasil' em Poppins Regular pequeno cor lilás claro. Espaço em branco generoso nas bordas. Rodapé centralizado com logo original Gamefik.`,
    filename: "slide-04.jpeg",
  },

  // SLIDE 5 — SOLUÇÃO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium B2B educacional brasileiro, ilustração flat vector 2D com traços limpos. LAYOUT COM MOCKUP DE INTERFACE: fundo branco #FFFFFF. LADO ESQUERDO (45%): título em Poppins ExtraBold 800 cor roxo #4B3786: 'E se cada passo virasse conquista?' Subtítulo em Poppins SemiBold 600 cinza #424242: 'Na Gamefik, sair de 2.0 para 3.2 já vale pontos, achievement e posição no ranking.' Abaixo, três itens em lista vertical com ícones flat (troféu dourado, gráfico pessoal, foguete) à esquerda, texto em Poppins Regular 400 cinza #424242: 'Microprogressão transformada em recompensa visível', 'Aluno acompanha evolução comparando com seu baseline', 'Cada avanço desbloqueado alimenta a vontade de continuar'. Pílula badge abaixo com fundo aquamarine #55FCB9 e texto bold escuro: 'Progresso visível = aluno que não desiste'. LADO DIREITO (55%): ilustração flat de um tablet ou celular grande com tela mostrando interface gamificada com logo Gamefik sutil no topo da interface. Na tela: barra de progresso horizontal indo de 2.0 a 3.2 em verde e aquamarine, ícone de achievement dourado desbloqueado com brilho sutil, avatar estilizado de aluno subindo posições em um mini ranking. Ao lado do dispositivo, personagem flat vector de aluno brasileiro sorrindo com expressão de conquista. Paleta vibrante com verde, azul, aquamarine #55FCB9 e toques dourados #FCEE21 no dispositivo. Espaço em branco generoso. Rodapé centralizado com logo original Gamefik.`,
    filename: "slide-05.jpeg",
  },

  // SLIDE 6 — FECHAMENTO
  {
    prompt: `Imagem quadrada formato 1:1, estilo editorial minimalista premium B2B educacional brasileiro, ilustração flat vector 2D com traços limpos. LAYOUT DE FECHAMENTO LIMPO E INSPIRADOR: fundo predominantemente branco #FFFFFF com leve gradiente para lilás suave #F5F0FF nas bordas. No centro superior, ícone flat grande de um cadeado aberto irradiando raios de luz suaves em aquamarine #55FCB9 e dourado #FCEE21, simbolizando desbloqueio. Abaixo do ícone, título em Poppins ExtraBold 800 cor roxo #4B3786: 'Salve este carrossel. Compartilhe com sua equipe.' Subtítulo em Poppins SemiBold 600 cinza #424242: 'Microprogressão visível = persistência do aluno que mais precisa de você.' Abaixo, três linhas de CTA em Poppins Regular 400 cinza #424242 com emojis à esquerda: '💾 Salve: Tornar o esforço visível é o primeiro passo contra a desistência', '📲 Conheça como Gamefik faz alunos em dificuldade VEREM seu próprio progresso', '❓ Quantos alunos seus desistiram estando a apenas um unlock de acreditar em si?' Abaixo das CTAs, badge pílula centralizada com fundo amarelo #FCEE21 e texto bold escuro Poppins ExtraBold: 'Um unlock de distância'. Na parte inferior central, ícones estilizados flat de salvar, compartilhar e comentar do Instagram em cinza #424242 dispostos em linha horizontal. Espaço em branco generoso e acolhedor. Rodapé centralizado com logo original Gamefik.`,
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
  console.log(`\n🎨 Gerando carrossel: O Aluno Que Desiste Porque Ninguém Viu o Esforço`);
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
