/**
 * GAMEFIK — Analytics & Relatório de Performance
 * Coleta métricas de Instagram e LinkedIn e gera relatórios
 */

import fs from "fs";
import path from "path";
import { getPostMetrics } from "../publish/instagram.js";
import { getLinkedInPostMetrics } from "../publish/linkedin.js";

const ANALYTICS_FILE = "./output/analytics.json";

/**
 * Registra um post publicado para tracking posterior
 */
export function trackPost(postData) {
  const analytics = loadAnalytics();

  const entry = {
    id: `post_${Date.now()}`,
    publishedAt: new Date().toISOString(),
    platform: postData.platform,
    type: postData.type,
    postId: postData.postId,
    pillar: postData.pillar,
    tema: postData.tema,
    caption: postData.caption?.substring(0, 100) + "...",
    metrics: null,
    metricsUpdatedAt: null,
  };

  analytics.posts.push(entry);
  saveAnalytics(analytics);

  console.log(`📊 Post registrado para tracking: ${entry.id}`);
  return entry.id;
}

/**
 * Atualiza métricas de todos os posts registrados
 */
export async function updateAllMetrics() {
  const analytics = loadAnalytics();
  let updated = 0;

  for (const post of analytics.posts) {
    if (!post.postId) continue;

    try {
      let metrics;

      if (post.platform === "instagram") {
        metrics = await getPostMetrics(post.postId);
      } else if (post.platform === "linkedin") {
        metrics = await getLinkedInPostMetrics(post.postId);
      }

      if (metrics) {
        post.metrics = metrics;
        post.metricsUpdatedAt = new Date().toISOString();
        updated++;
      }

      await delay(500); // Rate limit
    } catch (err) {
      console.warn(`⚠️  Erro ao buscar métricas de ${post.postId}: ${err.message}`);
    }
  }

  saveAnalytics(analytics);
  console.log(`📊 Métricas atualizadas: ${updated}/${analytics.posts.length} posts`);
  return analytics;
}

/**
 * Gera relatório semanal de performance
 */
export function generateWeeklyReport() {
  const analytics = loadAnalytics();
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const recentPosts = analytics.posts.filter(
    (p) => new Date(p.publishedAt) >= oneWeekAgo && p.metrics
  );

  if (recentPosts.length === 0) {
    return { message: "Nenhum post com métricas na última semana" };
  }

  // Agrupar por plataforma
  const byPlatform = {};
  for (const post of recentPosts) {
    if (!byPlatform[post.platform]) byPlatform[post.platform] = [];
    byPlatform[post.platform].push(post);
  }

  // Agrupar por pilar
  const byPillar = {};
  for (const post of recentPosts) {
    if (!byPillar[post.pillar]) byPillar[post.pillar] = [];
    byPillar[post.pillar].push(post);
  }

  // Calcular totais e médias
  const report = {
    periodo: {
      inicio: oneWeekAgo.toISOString().split("T")[0],
      fim: new Date().toISOString().split("T")[0],
    },
    totalPosts: recentPosts.length,
    porPlataforma: {},
    porPilar: {},
    topPosts: [],
    insights: [],
  };

  // Métricas por plataforma
  for (const [platform, posts] of Object.entries(byPlatform)) {
    const totals = aggregateMetrics(posts);
    report.porPlataforma[platform] = {
      posts: posts.length,
      ...totals,
      mediaEngajamento: calcEngagement(totals),
    };
  }

  // Métricas por pilar
  for (const [pillar, posts] of Object.entries(byPillar)) {
    const totals = aggregateMetrics(posts);
    report.porPilar[pillar] = {
      posts: posts.length,
      ...totals,
    };
  }

  // Top posts por engajamento
  const sortedPosts = recentPosts
    .filter((p) => p.metrics)
    .sort((a, b) => calcEngagement(b.metrics) - calcEngagement(a.metrics))
    .slice(0, 5);

  report.topPosts = sortedPosts.map((p) => ({
    postId: p.postId,
    platform: p.platform,
    tipo: p.type,
    pilar: p.pillar,
    tema: p.tema,
    metrics: p.metrics,
    engajamento: calcEngagement(p.metrics),
  }));

  // Insights automáticos
  report.insights = generateInsights(report);

  // Salvar relatório
  const reportPath = `./output/report_${new Date().toISOString().split("T")[0]}.json`;
  fs.mkdirSync("./output", { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log(`📊 Relatório semanal gerado: ${reportPath}`);
  return report;
}

function aggregateMetrics(posts) {
  const totals = { impressions: 0, likes: 0, comments: 0, shares: 0, clicks: 0, reach: 0 };

  for (const post of posts) {
    const m = post.metrics || {};
    totals.impressions += m.impressions || m.impressionCount || 0;
    totals.likes += m.likes || m.likeCount || m.likes_count || 0;
    totals.comments += m.comments || m.commentCount || m.comments_count || 0;
    totals.shares += m.shares || m.shareCount || 0;
    totals.clicks += m.clicks || m.clickCount || 0;
    totals.reach += m.reach || 0;
  }

  return totals;
}

function calcEngagement(metrics) {
  if (!metrics) return 0;
  const likes = metrics.likes || metrics.likeCount || metrics.likes_count || 0;
  const comments = metrics.comments || metrics.commentCount || metrics.comments_count || 0;
  const shares = metrics.shares || metrics.shareCount || 0;
  const impressions = metrics.impressions || metrics.impressionCount || 1;
  return ((likes + comments + shares) / impressions) * 100;
}

function generateInsights(report) {
  const insights = [];

  // Qual pilar performou melhor?
  const pillarEngagement = Object.entries(report.porPilar)
    .map(([pillar, data]) => ({ pillar, engagement: calcEngagement(data) }))
    .sort((a, b) => b.engagement - a.engagement);

  if (pillarEngagement.length > 0) {
    insights.push(`Pilar de maior engajamento: "${pillarEngagement[0].pillar}" (${pillarEngagement[0].engagement.toFixed(2)}%)`);
  }

  // Qual plataforma performou melhor?
  const platformEngagement = Object.entries(report.porPlataforma)
    .map(([platform, data]) => ({ platform, engagement: data.mediaEngajamento || 0 }))
    .sort((a, b) => b.engagement - a.engagement);

  if (platformEngagement.length > 1) {
    insights.push(`Melhor plataforma da semana: ${platformEngagement[0].platform}`);
  }

  return insights;
}

function loadAnalytics() {
  try {
    if (fs.existsSync(ANALYTICS_FILE)) {
      return JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf-8"));
    }
  } catch (e) {}
  return { posts: [], createdAt: new Date().toISOString() };
}

function saveAnalytics(data) {
  fs.mkdirSync(path.dirname(ANALYTICS_FILE), { recursive: true });
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
