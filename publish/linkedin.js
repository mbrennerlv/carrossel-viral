/**
 * GAMEFIK — Publisher LinkedIn (LinkedIn API v2)
 * Suporta: Posts de texto, imagem e artigos
 *
 * Pré-requisitos:
 * - LinkedIn App com permissões: w_member_social, r_liteprofile
 * - Para Company Page: w_organization_social, r_organization_social
 * - Access Token OAuth 2.0
 */

const LINKEDIN_API = "https://api.linkedin.com/v2";

/**
 * Publica um post de texto ou imagem no LinkedIn
 * Funciona para perfil pessoal ou página da empresa
 */
export async function publishLinkedInPost({ text, imageFilePath, imageUrl }) {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
  const authorId = process.env.LINKEDIN_AUTHOR_ID; // "urn:li:person:ID" ou "urn:li:organization:ID"

  if (!accessToken || !authorId) {
    throw new Error("LINKEDIN_ACCESS_TOKEN ou LINKEDIN_AUTHOR_ID não configurados");
  }

  console.log("💼 Publicando post no LinkedIn...");

  let mediaAsset = null;

  // Se há imagem, fazer upload primeiro
  if (imageFilePath || imageUrl) {
    try {
      mediaAsset = await uploadLinkedInImage(accessToken, authorId, imageFilePath, imageUrl);
      console.log(`✅ Imagem enviada para LinkedIn: ${mediaAsset}`);
    } catch (err) {
      console.warn(`⚠️  Falha ao enviar imagem, publicando só texto: ${err.message}`);
    }
  }

  // Construir payload do post
  const postBody = buildPostPayload(authorId, text, mediaAsset);

  const res = await fetch(`${LINKEDIN_API}/ugcPosts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(postBody),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LinkedIn post erro ${res.status}: ${err}`);
  }

  const data = await res.json();
  const postId = data.id || res.headers.get("x-restli-id");

  console.log(`✅ Post publicado no LinkedIn: ${postId}`);
  return { postId, platform: "linkedin", type: "post" };
}

/**
 * Upload de imagem para LinkedIn (necessário antes de publicar)
 */
async function uploadLinkedInImage(accessToken, authorId, imageFilePath, imageUrl) {
  // Step 1: Registrar upload
  const registerBody = {
    registerUploadRequest: {
      recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
      owner: authorId,
      serviceRelationships: [
        {
          relationshipType: "OWNER",
          identifier: "urn:li:userGeneratedContent",
        },
      ],
    },
  };

  const registerRes = await fetch(`${LINKEDIN_API}/assets?action=registerUpload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(registerBody),
  });

  if (!registerRes.ok) {
    const err = await registerRes.text();
    throw new Error(`LinkedIn register upload erro: ${err}`);
  }

  const registerData = await registerRes.json();
  const uploadUrl =
    registerData.value?.uploadMechanism?.[
      "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
    ]?.uploadUrl;
  const assetId = registerData.value?.asset;

  if (!uploadUrl || !assetId) {
    throw new Error("LinkedIn não retornou uploadUrl ou assetId");
  }

  // Step 2: Fazer upload da imagem
  let imageBuffer;

  if (imageFilePath) {
    const { readFileSync } = await import("fs");
    imageBuffer = readFileSync(imageFilePath);
  } else if (imageUrl) {
    const res = await fetch(imageUrl);
    const arrayBuffer = await res.arrayBuffer();
    imageBuffer = Buffer.from(arrayBuffer);
  } else {
    throw new Error("imageFilePath ou imageUrl necessário");
  }

  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "image/png",
    },
    body: imageBuffer,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.text();
    throw new Error(`LinkedIn image upload erro: ${err}`);
  }

  return assetId;
}

function buildPostPayload(authorId, text, mediaAsset) {
  const base = {
    author: authorId,
    lifecycleState: "PUBLISHED",
    specificContent: {
      "com.linkedin.ugc.ShareContent": {
        shareCommentary: {
          text: text,
        },
        shareMediaCategory: mediaAsset ? "IMAGE" : "NONE",
      },
    },
    visibility: {
      "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
    },
  };

  if (mediaAsset) {
    base.specificContent["com.linkedin.ugc.ShareContent"].media = [
      {
        status: "READY",
        description: { text: "Gamefik — Engajamento Escolar" },
        media: mediaAsset,
        title: { text: "Gamefik" },
      },
    ];
  }

  return base;
}

/**
 * Busca métricas de um post do LinkedIn
 */
export async function getLinkedInPostMetrics(postId) {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;

  const res = await fetch(
    `${LINKEDIN_API}/organizationalEntityShareStatistics?` +
      new URLSearchParams({
        q: "organizationalEntity",
        ugcPosts: postId,
      }),
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LinkedIn metrics erro: ${err}`);
  }

  const data = await res.json();
  const stats = data.elements?.[0]?.totalShareStatistics || {};

  return {
    impressions: stats.impressionCount || 0,
    clicks: stats.clickCount || 0,
    likes: stats.likeCount || 0,
    comments: stats.commentCount || 0,
    shares: stats.shareCount || 0,
    engagementRate: stats.engagement || 0,
  };
}
