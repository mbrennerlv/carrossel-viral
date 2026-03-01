/**
 * GAMEFIK — Publisher Instagram (Meta Graph API v21.0)
 * Suporta: Feed posts, Carrosséis, Reels
 *
 * Pré-requisitos:
 * - Instagram Business Account
 * - Facebook Page conectada
 * - Meta App com permissões: instagram_basic, instagram_content_publish,
 *   instagram_manage_insights, pages_read_engagement
 * - Access Token de longa duração (Long-lived token)
 */

const GRAPH_API = "https://graph.facebook.com/v21.0";

/**
 * Publica um post de imagem única no feed do Instagram
 */
export async function publishInstagramPost({ imageUrl, caption }) {
  const igAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!igAccountId || !accessToken) {
    throw new Error("INSTAGRAM_ACCOUNT_ID ou META_ACCESS_TOKEN não configurados");
  }

  console.log("📱 Publicando post no Instagram...");

  // Step 1: Criar media container
  const containerRes = await fetch(
    `${GRAPH_API}/${igAccountId}/media?` +
      new URLSearchParams({
        image_url: imageUrl,
        caption: caption,
        access_token: accessToken,
      }),
    { method: "POST" }
  );

  const container = await containerRes.json();
  if (container.error) throw new Error(`Container erro: ${container.error.message}`);

  const containerId = container.id;
  console.log(`✅ Container criado: ${containerId}`);

  // Aguardar processamento
  await waitForContainer(igAccountId, containerId, accessToken);

  // Step 2: Publicar
  const publishRes = await fetch(
    `${GRAPH_API}/${igAccountId}/media_publish?` +
      new URLSearchParams({
        creation_id: containerId,
        access_token: accessToken,
      }),
    { method: "POST" }
  );

  const published = await publishRes.json();
  if (published.error) throw new Error(`Publish erro: ${published.error.message}`);

  console.log(`✅ Post publicado no Instagram: ${published.id}`);
  return { postId: published.id, platform: "instagram", type: "post" };
}

/**
 * Publica um carrossel no Instagram
 * @param {Array} slides - Array de { imageUrl, caption? }
 * @param {string} caption - Caption do carrossel completo
 */
export async function publishInstagramCarousel({ slides, caption }) {
  const igAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!igAccountId || !accessToken) {
    throw new Error("INSTAGRAM_ACCOUNT_ID ou META_ACCESS_TOKEN não configurados");
  }

  console.log(`📱 Publicando carrossel com ${slides.length} slides no Instagram...`);

  // Step 1: Criar containers individuais para cada slide
  const childIds = [];

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const params = new URLSearchParams({
      image_url: slide.imageUrl,
      is_carousel_item: "true",
      access_token: accessToken,
    });

    const res = await fetch(`${GRAPH_API}/${igAccountId}/media?${params}`, {
      method: "POST",
    });

    const data = await res.json();
    if (data.error) throw new Error(`Slide ${i + 1} container erro: ${data.error.message}`);

    childIds.push(data.id);
    console.log(`✅ Slide ${i + 1}/${slides.length} container: ${data.id}`);

    await delay(1000); // Evitar rate limit
  }

  // Step 2: Criar container do carrossel
  const carouselParams = new URLSearchParams({
    media_type: "CAROUSEL",
    children: childIds.join(","),
    caption: caption,
    access_token: accessToken,
  });

  const carouselRes = await fetch(`${GRAPH_API}/${igAccountId}/media?${carouselParams}`, {
    method: "POST",
  });

  const carousel = await carouselRes.json();
  if (carousel.error) throw new Error(`Carousel container erro: ${carousel.error.message}`);

  const carouselId = carousel.id;
  console.log(`✅ Carousel container criado: ${carouselId}`);

  // Aguardar processamento
  await waitForContainer(igAccountId, carouselId, accessToken);

  // Step 3: Publicar
  const publishRes = await fetch(
    `${GRAPH_API}/${igAccountId}/media_publish?` +
      new URLSearchParams({
        creation_id: carouselId,
        access_token: accessToken,
      }),
    { method: "POST" }
  );

  const published = await publishRes.json();
  if (published.error) throw new Error(`Publish carousel erro: ${published.error.message}`);

  console.log(`✅ Carrossel publicado: ${published.id}`);
  return { postId: published.id, platform: "instagram", type: "carousel" };
}

/**
 * Publica um Reels no Instagram
 */
export async function publishInstagramReels({ videoUrl, caption, thumbnailUrl }) {
  const igAccountId = process.env.INSTAGRAM_ACCOUNT_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  console.log("📱 Publicando Reels no Instagram...");

  const params = new URLSearchParams({
    media_type: "REELS",
    video_url: videoUrl,
    caption: caption,
    access_token: accessToken,
  });

  if (thumbnailUrl) params.append("thumb_offset", "0");

  const containerRes = await fetch(`${GRAPH_API}/${igAccountId}/media?${params}`, {
    method: "POST",
  });

  const container = await containerRes.json();
  if (container.error) throw new Error(`Reels container erro: ${container.error.message}`);

  const containerId = container.id;
  console.log(`✅ Reels container criado: ${containerId}`);

  // Reels requerem mais tempo de processamento
  await waitForContainer(igAccountId, containerId, accessToken, 60, 10000);

  const publishRes = await fetch(
    `${GRAPH_API}/${igAccountId}/media_publish?` +
      new URLSearchParams({
        creation_id: containerId,
        access_token: accessToken,
      }),
    { method: "POST" }
  );

  const published = await publishRes.json();
  if (published.error) throw new Error(`Reels publish erro: ${published.error.message}`);

  console.log(`✅ Reels publicado: ${published.id}`);
  return { postId: published.id, platform: "instagram", type: "reels" };
}

/**
 * Busca métricas de um post
 */
export async function getPostMetrics(postId) {
  const accessToken = process.env.META_ACCESS_TOKEN;

  const metrics = ["likes_count", "comments_count", "reach", "impressions", "saved", "shares"];

  const res = await fetch(
    `${GRAPH_API}/${postId}/insights?` +
      new URLSearchParams({
        metric: metrics.join(","),
        access_token: accessToken,
      })
  );

  const data = await res.json();
  if (data.error) throw new Error(`Metrics erro: ${data.error.message}`);

  const result = {};
  for (const item of data.data || []) {
    result[item.name] = item.values?.[0]?.value ?? item.value ?? 0;
  }

  return result;
}

// ── HELPERS ────────────────────────────────────────────────────────────────

async function waitForContainer(
  igAccountId,
  containerId,
  accessToken,
  maxAttempts = 20,
  intervalMs = 3000
) {
  console.log(`⏳ Aguardando processamento do container...`);

  for (let i = 0; i < maxAttempts; i++) {
    await delay(intervalMs);

    const res = await fetch(
      `${GRAPH_API}/${containerId}?` +
        new URLSearchParams({
          fields: "status_code,status",
          access_token: accessToken,
        })
    );

    const data = await res.json();
    const status = data.status_code || data.status;

    console.log(`   Status: ${status}`);

    if (status === "FINISHED" || status === "READY") return;
    if (status === "ERROR" || status === "EXPIRED") {
      throw new Error(`Container falhou com status: ${status}`);
    }
  }

  throw new Error(`Timeout aguardando container ${containerId}`);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
