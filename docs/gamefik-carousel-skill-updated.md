---
name: gamefik-carousel
description: >
  Produção de carrosseis virais para o Instagram da Gamefik. Use SEMPRE que Marcelo pedir
  para criar, planejar ou gerar slides de carrossel para Instagram. Também ativa para:
  gerar imagens do carrossel, escrever textos dos slides, montar arco narrativo dos 6 slides,
  definir prompts para geração de imagem via IA, ou rodar o script de geração de imagens.
  Trigger obrigatório em: "carrossel", "carousel", "slides", "gerar imagens", "imagens para
  o carrossel", "slides do carrossel", "montar carrossel", "criar carrossel".
---

# Gamefik Carousel System — Pipeline de Carrosseis Virais

> **Antes de começar:** Leia a skill `gamefik-context` para garantir alinhamento com a
> identidade visual, paleta, tipografia e posicionamento da Gamefik. Todo carrossel deve
> ser consistente com o BRAND_CONTEXT definido lá.

---

## Arquitetura do Pipeline (4 Agentes Automatizados)

O sistema de carrosseis da Gamefik é um pipeline de 4 agentes autônomos que rodam em
sequência com aprovação humana do Marcelo via Telegram em dois pontos de controle.

```
Agent 1 (08:00)  →  Telegram: aprovação de conteúdo  →  Agent 2 (a cada 30min)
     ↓                                                         ↓
  Pesquisa e                                            Processa ✅/❌
  posta no Sheets                                       atualiza Sheets

Agent 3 (11:00)  →  Telegram: aprovação visual        →  Agent 4 (11:15)
     ↓                                                         ↓
  Gera imagens                                          Publica no
  via Gemini                                            Instagram
```

### Status Flow

```
AGUARDANDO_APROVACAO  →  CONTEUDO APROVADO  →  CARROSSEL APROVADO  →  PUBLICADO
       (Agent 1)            (Agent 2: ✅)          (Agent 3: ✅)       (Agent 4)
                            REPROVADO              IMAGENS REJEITADAS
                            (Agent 2: ❌)          (Agent 3: ❌)
```

### Diretório do projeto

```
/sessions/compassionate-dazzling-cori/mnt/social-engine/
├── agents/
│   ├── agent1_research.mjs      # Pesquisa temas, insere no Sheets
│   ├── agent2_approval.mjs      # Polling de aprovação de conteúdo
│   ├── agent3_production.mjs    # Gera imagens, envia ao Telegram
│   └── agent4_publish.mjs       # Publica no Instagram via Meta API
├── lib/
│   ├── sheets.mjs               # Google Sheets CRUD
│   └── notifier.mjs             # Telegram bot
├── output/
│   └── carousel-{slug}/         # Slides gerados (.jpeg)
└── .env                         # Credenciais
```

---

## Arco Narrativo dos 6 Slides

Todo carrossel segue este arco psicológico — cada slide é uma virada narrativa.
O leitor não pode simplesmente parar em qualquer slide; cada um deve puxar para o próximo.

> **Hook → Problema → Revelação → Dado → Solução → Fechamento**

---

## Direção Criativa — Princípio Fundamental

**NÃO existe template fixo por posição de slide.** O Agent 3 usa Claude Opus como diretor
criativo (função `gerarPromptsVisuais()`) que recebe o contexto completo do carrossel e
arquiteta uma identidade visual única para aquele conteúdo específico.

Cada carrossel deve ter um **conceito visual** próprio — uma metáfora ou tema visual que
amarra os 6 slides em uma narrativa coesa. Ex: "antes/depois", "iceberg oculto",
"corrida de velocidade", "degraus de progresso".

### Regras invioláveis de identidade visual

**Slide 1 (CAPA):** OBRIGATORIAMENTE leve, convidativa, não sobrecarregada.
- Fundo predominantemente branco ou lilás suave #F5F0FF
- Máximo: 1 personagem flat vector + título + 1 dado de destaque
- Sensação "Duolingo" — chama para entrar, não intimida
- Sublinhado em Aquamarine #55FCB9 sob a palavra-chave principal

**Slides 2–4:** Layouts variados — nunca a mesma estrutura em dois slides seguidos.
Use o vocabulário visual (abaixo) para escolher o layout mais adequado ao conteúdo.

**Slide 5 (SOLUÇÃO):** Deve mencionar ou sugerir visualmente a Gamefik/plataforma.
- Mockup de app, personagem usando tablet, interface de gamificação
- Dado de resultado em destaque: "+40% de engajamento comprovado"

**Slide 6 (FECHAMENTO):** Termina aberto, com pergunta para comentários.
- Fundo sempre claro — branco ou lilás suave, nunca escuro
- Frase poderosa para salvar e encaminhar
- Card de pergunta de engajamento

---

## Vocabulário Visual (inspiração, não template)

| Conceito | Quando usar |
|----------|-------------|
| Split vertical: painel ilustração + painel texto | Capas e slides de apresentação |
| Dois cards lado a lado (ANTES / DEPOIS) | Comparações, transformações |
| Metáfora iceberg (visível / submerso) | Custo oculto, problema escondido |
| Barras de progresso horizontais X vs Y vs Z | Dados comparativos, ranking |
| 4 cards empilhados com borda esquerda colorida | Listas de princípios, causas |
| Card roxo #4B3786 com dado aquamarine | Destaque de número/resultado |
| Pílula/badge arredondada aquamarine ou amarela | Números isolados, frases-chave |
| Case/prova social: estrela + nome + resultado | Slides de solução/produto |

---

## Identidade Visual Gamefik — Não Negociável

- **Formato:** 1080x1080px quadrado
- **Estilo:** minimalista premium, editorial, flat vector 2D, B2B educacional brasileiro
- **Tipografia:** Poppins — ExtraBold 800 títulos, SemiBold 600 subtítulos, Regular 400 corpo
- **Paleta:**
  - Roxo principal: #4B3786
  - Aquamarine: #55FCB9 (destaque/acento)
  - Amarelo: #FCEE21 (acento alternativo)
  - Cinza escuro: #424242
  - Branco: #FFFFFF
  - Lilás suave: #F5F0FF (fundo capa/fechamento)
- **Personagens:** flat vector 2D, traços limpos, sem fotorrealismo
- **Espaço:** generoso nas bordas, máximo 3 elementos visuais principais por área
- **Logo:** rodapé de TODOS os slides — "gamefik" Poppins SemiBold roxo #4B3786 com ícone circular roxo à esquerda, centralizado

---

## Anti-Padrões — Erros já cometidos, não repetir

1. **Capa pesada ou escura** — slide 1 é sempre leve e convidativo como Duolingo
2. **Mesma estrutura em slides seguidos** — cada slide tem identidade própria
3. **Slide de fechamento com fundo escuro** — o slide final deve ser tão clean quanto a capa
4. **Slides sem ilustração** — cria sensação de apresentação de texto puro
5. **Excesso de elementos visuais** — mais de 3–4 elementos por área polui o slide
6. **Conteúdo em inglês** — todo texto visível deve estar em português do Brasil
7. **Label de slide dentro do prompt** — nunca "SLIDE 1 DE 6" ou "1080x1080px" no texto
8. **Travessões (—) em textos visíveis** — usar vírgula no lugar (o modelo renderiza literalmente)
9. **Palavras sem acento** — texto sem acentuação aparece assim na imagem
10. **Neon excessivo** — aquamarine e amarelo são acentos pontuais, não estilo de base
11. **Slide de dado desconectado** — o número deve fluir logicamente da história anterior
12. **Medidas em pixels nos prompts** — NUNCA escrever "48px", "24pt", "600px" ou qualquer unidade de medida nos prompts: o Gemini renderiza literalmente como texto visível na imagem. Descreva espaçamento em termos relativos ("margem generosa", "espaço amplo entre elementos")
13. **Dado sem contexto explicativo** — um número sozinho ("55%") não conta a história; sempre acompanhe com o contexto ("Escolas com gamificação: -55% de ocorrências em 1 semestre"). O slide deve ser compreensível sem depender da legenda do post
14. **Texto do slide omitido no prompt** — o prompt deve incluir TODOS os textos planejados para o slide (título, subtítulo, corpo, destaque) com instrução explícita de onde posicioná-los. Sem isso, o Gemini inventa conteúdo diferente do planejado

---

## Geração de Imagens

### Modelo Gemini

```
gemini-3-pro-image-preview
```

Alternativas:
- `gemini-3.1-flash-image-preview` (mais rápido)
- `gemini-2.5-flash-image-preview` (versão anterior)

### Formato dos arquivos

As imagens são salvas como `.jpeg` (não `.jpg`, não `.png`).
Nomeação: `slide-01.jpeg`, `slide-02.jpeg`, ... `slide-06.jpeg`

### Upload para Instagram

O Agent 4 usa **Facebook Page CDN** (não ImgBB, não Cloudinary):
1. Upload para `/{PAGE_ID}/photos` com `published=false` usando **Page access token**
2. Obter URL fbcdn.net via `/{photo_id}?fields=images`
3. Criar container Instagram com essa URL (Meta nunca bloqueia o próprio CDN)

Page ID da Gamefik: `324076098182264`

---

## Execução Manual (quando necessário)

Se precisar rodar os agentes manualmente fora da agenda:

```bash
cd /sessions/compassionate-dazzling-cori/mnt/social-engine

# Rodar apenas pesquisa de temas
node agents/agent1_research.mjs

# Processar aprovações pendentes no Telegram
node agents/agent2_approval.mjs

# Produzir imagens do próximo carrossel aprovado
node agents/agent3_production.mjs

# Publicar próximo carrossel aprovado visualmente
node agents/agent4_publish.mjs
```

---

## Checklist Antes de Escrever os Prompts (modo manual)

**Mapear o arco narrativo:**
1. Qual frase para o scroll? → Título do Slide 1
2. Qual problema específico o público reconhece em si mesmo? → Slide 2
3. Quais 3-4 princípios/insights explicam a causa? → Slide 3
4. Qual número ancora a solução com credibilidade? → Slide 4
5. Como o produto Gamefik resolve especificamente? → Slide 5
6. Qual frase resume tudo e o educador vai querer salvar? → Slide 6

**Ao escrever cada prompt de imagem, verificar:**
- [ ] Slide 1 leve e convidativo (fundo branco/lilás suave)
- [ ] Layout único e diferente entre slides consecutivos
- [ ] Fundo claro ou permitido (nunca degradê escuro dominante)
- [ ] Tipografia Poppins com pesos corretos especificados
- [ ] Todo texto em português do Brasil com acentuação correta
- [ ] Máximo 3 elementos visuais principais por área
- [ ] Ilustração flat vector presente
- [ ] Nenhum label de slide no texto do prompt
- [ ] Nenhum travessão (—) em textos visíveis
- [ ] Rodapé com logo gamefik em todos os slides
