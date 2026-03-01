/**
 * GAMEFIK — Configuração Central de Marca
 * Edtech B2B | K-12 | Brasil
 */

export const BRAND = {
  name: "Gamefik",
  tagline: "Engajamento como infraestrutura",
  segment: "Edtech B2B — Ensino Básico Privado (K-12)",
  country: "Brasil",
  language: "pt-BR",

  mission:
    "Transformar o comportamento estudantil e a cultura escolar por meio de uma economia de recompensas estruturada dentro do ambiente escolar.",

  positioning:
    "Engajamento não é projeto temporário — é infraestrutura. Escolas não precisam de mais conteúdo. Precisam de um sistema que faça os alunos quererem se engajar com o que já existe.",

  audiences: {
    primary: ["Donos de escola", "Diretores pedagógicos", "Coordenadores"],
    secondary: ["Grupos educacionais", "Investidores em edtech"],
  },

  businessModel: "B2B SaaS — receita recorrente",

  differentials: [
    "Sistema comportamental — não só um app",
    "Não aumenta o tempo de tela dos alunos",
    "Economia gamificada dentro da escola (moeda virtual + recompensas)",
    "Combina elementos físicos (cards, totems) com tecnologia e IA",
    "Missões criadas e avaliadas com IA",
    "Promove letramento financeiro na prática",
    "Reduz indisciplina e aumenta protagonismo estudantil",
  ],

  tone: {
    voice: "Autoridade com empatia",
    personality: [
      "Inovador mas acessível",
      "Direto e orientado a resultados",
      "Inspirador sem ser genérico",
      "Educador que entende o gestor escolar",
    ],
    avoid: [
      "Jargão excessivo de startup",
      "Promessas vagas sem dados",
      "Tom condescendente com educadores",
      "Tecnicidade sem contexto prático",
    ],
    examples: {
      good: [
        "Sua escola não precisa de mais conteúdo. Precisa de um sistema que faça os alunos quererem engajar.",
        "Indisciplina cai. Engajamento sobe. Cultura muda.",
        "Quando o aluno conquista, a escola retém.",
      ],
      bad: [
        "Solução disruptiva para o futuro da educação",
        "Plataforma all-in-one de gamificação",
        "Revolucione sua escola hoje",
      ],
    },
  },
};

export const CONTENT_PILLARS = [
  {
    id: "resultado",
    name: "Resultado Real",
    description:
      "Dados, métricas e impactos mensuráveis que escolas obtêm com a Gamefik",
    weight: 0.25,
    formats: ["carrossel", "post", "reels"],
    hooks: [
      "Em 90 dias, uma escola reduziu a indisciplina em ___%",
      "O que acontece com a retenção quando o aluno se sente protagonista",
      "Dados que gestores escolares deveriam ver antes de qualquer decisão",
    ],
    cta: ["Veja o case completo", "Quer esse resultado na sua escola?"],
  },
  {
    id: "metodologia",
    name: "Como Funciona",
    description:
      "Explicar o sistema Gamefik: economia de moedas, missões, recompensas",
    weight: 0.2,
    formats: ["carrossel", "reels"],
    hooks: [
      "Como transformamos comportamento em moeda — dentro da escola",
      "Missão cumprida → moeda ganha → recompensa escolhida",
      "Sem aumentar o tempo de tela. Sem virar mais um app.",
    ],
    cta: ["Entenda a metodologia", "Agende uma demonstração"],
  },
  {
    id: "cultura",
    name: "Cultura Escolar",
    description:
      "Como a cultura da escola muda quando alunos têm sistema de engajamento",
    weight: 0.2,
    formats: ["post", "reels", "carrossel"],
    hooks: [
      "Escola boa não é a que tem mais conteúdo. É a que tem cultura.",
      "O que separa as escolas que retêm alunos das que perdem",
      "Protagonismo estudantil: o que é e como criar de verdade",
    ],
    cta: ["Como sua escola está nisso?", "Fale com um especialista"],
  },
  {
    id: "gestao",
    name: "Gestão Escolar",
    description:
      "Dores e soluções para donos de escola, diretores e coordenadores",
    weight: 0.2,
    formats: ["post", "carrossel"],
    hooks: [
      "O problema de retenção que ninguém quer admitir nas reuniões pedagógicas",
      "Por que seu projeto de engajamento durou 2 semanas",
      "Dono de escola: o que seus concorrentes estão fazendo diferente",
    ],
    cta: ["Você se identificou?", "Resolva isso de vez"],
  },
  {
    id: "provocacao",
    name: "Provocação",
    description:
      "Posts que geram debate, reação e compartilhamento no segmento educacional",
    weight: 0.15,
    formats: ["post", "reels"],
    hooks: [
      "Gamificação não funciona. A maioria faz errado.",
      "Se o aluno não está engajado, o problema não é o aluno.",
      "Nota no ENEM não mede cultura escolar. O que mede?",
    ],
    cta: ["Concorda? Comenta.", "O que você acha?"],
  },
];

export const EDITORIAL_CALENDAR = {
  instagram: {
    frequency: 5, // posts per week
    schedule: [
      { day: "segunda", type: "carrossel", pillar: "resultado" },
      { day: "terca", type: "reels", pillar: "metodologia" },
      { day: "quarta", type: "post", pillar: "cultura" },
      { day: "quinta", type: "carrossel", pillar: "gestao" },
      { day: "sexta", type: "reels", pillar: "provocacao" },
    ],
  },
  linkedin: {
    frequency: 3, // posts per week
    schedule: [
      { day: "segunda", type: "post_longo", pillar: "resultado" },
      { day: "quarta", type: "post", pillar: "gestao" },
      { day: "sexta", type: "post", pillar: "provocacao" },
    ],
  },
};

export const VISUAL_GUIDELINES = {
  colors: {
    primary: "#1A1A2E",     // Azul escuro — autoridade
    secondary: "#E94560",   // Vermelho vibrante — energia
    accent: "#F5A623",      // Âmbar — gamificação/recompensa
    light: "#F0F4F8",       // Fundo claro
    white: "#FFFFFF",
  },
  typography: {
    headline: "Bold, direto, máximo 7 palavras",
    body: "Clean, sem serifa, legível em mobile",
  },
  imageStyle:
    "Ambiente escolar real, alunos envolvidos, expressões autênticas de conquista. Sem banco de imagens genérico. Paleta escura com elementos de UI gamificada (badges, moedas, barras de progresso).",
  carouselStyle:
    "Primeiro slide = headline provocativo. Slides intermediários = dados/metodologia. Último slide = CTA claro com identidade Gamefik.",
};

export const HASHTAGS = {
  brand: ["#Gamefik", "#EngajamentoEscolar", "#GamificacaoEducacional"],
  segment: [
    "#GestaoEscolar",
    "#EducacaoBasica",
    "#EscolaPrivada",
    "#DirectorEscolar",
    "#CulturaEscolar",
  ],
  broad: [
    "#Edtech",
    "#InovacaoEducacional",
    "#EducacaoBrasileira",
    "#EnsinoFundamental",
    "#EnsinoMedio",
  ],
};
