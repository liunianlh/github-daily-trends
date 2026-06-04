import { CATEGORY_LABELS } from "./categories";
import { buildChineseProjectDescription, buildRecommendationReason } from "./content";
import type { GithubRepository } from "./github";
import { aggregateCategoryMetrics } from "./metrics";
import type {
  CategoryMetric,
  DailyReport,
  RepositoryCategoryInput,
  RepositoryMetric,
  RepositorySummary
} from "./types";

export interface BuildDailyReportInput {
  dataDate: string;
  generatedAt: string;
  repositories: GithubRepository[];
  repositoryIdsByGithubId: Map<number, number>;
  metrics: RepositoryMetric[];
  archiveDates: string[];
  categoryMetrics?: CategoryMetric[];
}

export function buildDailyReportFromRepositories(input: BuildDailyReportInput): DailyReport {
  const summaries = buildRepositorySummaries(input);
  const growthRanking = [...summaries].sort(sortByGrowth).slice(0, 10);
  const topStarRanking = [...summaries].sort((a, b) => b.stars - a.stars).slice(0, 100);
  const trendInsights = input.categoryMetrics ?? buildCategoryMetrics(input, summaries);
  const topGrowth = growthRanking[0];

  return {
    dataDate: input.dataDate,
    title: `GitHub 开源日报：${buildTitleSuffix(growthRanking, trendInsights)}`,
    status: "published",
    generatedAt: input.generatedAt,
    publishedAt: input.generatedAt,
    summary: {
      headline: buildHeadline(growthRanking, trendInsights),
      bullets: buildSummaryBullets(growthRanking, trendInsights),
      metrics: [
        { label: "收录项目", value: `${summaries.length}`, detail: "今日候选池" },
        {
          label: "最高日增",
          value: `+${topGrowth?.metrics.starsAdded1d ?? 0}`,
          detail: topGrowth?.fullName ?? "暂无"
        },
        { label: "分类数", value: `${trendInsights.length}`, detail: "AI + 开发者工具" }
      ]
    },
    aiColumn: {
      aiProjects: summaries.filter((repo) => repo.categories.includes("ai_llm")).slice(0, 8),
      skillProjects: summaries
        .filter((repo) =>
          repo.categories.some((category) =>
            ["agent_automation", "mcp_tools", "skills_prompt_workflow", "devtools_cli_ide"].includes(category)
          )
        )
        .slice(0, 8),
      observation: buildAiObservation(trendInsights)
    },
    trendInsights,
    growthRanking,
    topStarRanking,
    archiveDates: Array.from(new Set([input.dataDate, ...input.archiveDates])).sort((a, b) => b.localeCompare(a))
  };
}

function buildRepositorySummaries(input: BuildDailyReportInput): RepositorySummary[] {
  const metricsByRepositoryId = new Map(input.metrics.map((metric) => [metric.repositoryId, metric]));

  return input.repositories.flatMap((repo) => {
    const id = input.repositoryIdsByGithubId.get(repo.githubId);
    if (!id) {
      return [];
    }

    const metric =
      metricsByRepositoryId.get(id) ??
      ({
        repositoryId: id,
        metricDate: input.dataDate,
        starsToday: repo.stars,
        starsAdded1d: 0,
        starsAdded7d: 0,
        starsAdded30d: 0
      } satisfies RepositoryMetric);
    const descriptionZh = buildChineseProjectDescription({
      description: repo.description,
      categories: repo.categories,
      primaryLanguage: repo.primaryLanguage
    });

    return [
      {
        id,
        githubId: repo.githubId,
        owner: repo.owner,
        name: repo.name,
        fullName: repo.fullName,
        htmlUrl: repo.htmlUrl,
        description: repo.description,
        descriptionZh,
        primaryLanguage: repo.primaryLanguage,
        topics: repo.topics,
        categories: repo.categories,
        firstSeenAt: input.dataDate,
        lastSeenAt: input.dataDate,
        stars: metric.starsToday,
        forks: repo.forks,
        openIssues: repo.openIssues,
        metrics: metric,
        recommendationReason: buildRecommendationReason({
          name: repo.name,
          descriptionZh,
          categories: repo.categories,
          starsAdded1d: metric.starsAdded1d,
          starsAdded7d: metric.starsAdded7d
        })
      }
    ];
  });
}

function buildCategoryMetrics(input: BuildDailyReportInput, summaries: RepositorySummary[]): CategoryMetric[] {
  const repositories: RepositoryCategoryInput[] = summaries.map((repo) => ({
    repositoryId: repo.id,
    categories: repo.categories,
    firstSeenAt: repo.firstSeenAt
  }));

  return aggregateCategoryMetrics({
    metricDate: input.dataDate,
    repositories,
    metrics: input.metrics
  });
}

function buildTitleSuffix(growthRanking: RepositorySummary[], trendInsights: CategoryMetric[]): string {
  const topRepo = growthRanking[0]?.fullName;
  const topCategory = trendInsights[0]?.category ? CATEGORY_LABELS[trendInsights[0].category] : null;

  if (topRepo && topCategory) {
    return `${topCategory} 方向升温，${topRepo} 领跑日增`;
  }

  return "今日趋势已更新";
}

function buildHeadline(growthRanking: RepositorySummary[], trendInsights: CategoryMetric[]): string {
  const topCategory = trendInsights[0]?.category ? CATEGORY_LABELS[trendInsights[0].category] : "AI + 开发者工具";
  const topRepo = growthRanking[0]?.fullName ?? "候选项目";

  return `${topCategory} 今日热度最高，${topRepo} 是当前增长最明显的项目。`;
}

function buildSummaryBullets(growthRanking: RepositorySummary[], trendInsights: CategoryMetric[]): string[] {
  const topCategory = trendInsights[0];
  const topRepo = growthRanking[0];

  return [
    topCategory
      ? `${CATEGORY_LABELS[topCategory.category]} 近 7 日新增 ${topCategory.starsAdded7dTotal} Star，候选项目 ${topCategory.repositoryCount} 个。`
      : "今日候选池已更新，暂无显著分类趋势。",
    topRepo
      ? `${topRepo.fullName} 今日新增 ${topRepo.metrics.starsAdded1d} Star，适合继续观察其近期社区关注度。`
      : "今日暂无可展示增长项目。",
    "Star 增长代表热度变化，不直接等同于项目质量，建议结合 issue、文档和实际场景判断。"
  ];
}

function buildAiObservation(trendInsights: CategoryMetric[]): string {
  const topCategory = trendInsights[0]?.category;
  if (!topCategory) {
    return "AI 专栏今日暂无明显分类趋势，先保留基础榜单观察。";
  }

  return `${CATEGORY_LABELS[topCategory]} 今天更值得关注。工具调用、上下文连接和工程落地仍是 AI 开源项目的主要增长线索。`;
}

function sortByGrowth(a: RepositorySummary, b: RepositorySummary): number {
  if (b.metrics.starsAdded1d !== a.metrics.starsAdded1d) {
    return b.metrics.starsAdded1d - a.metrics.starsAdded1d;
  }

  return b.metrics.starsAdded7d - a.metrics.starsAdded7d;
}
