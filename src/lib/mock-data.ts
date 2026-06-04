import { buildRecommendationReason } from "./content";
import { aggregateCategoryMetrics, calculateRepositoryMetrics } from "./metrics";
import type {
  CategoryId,
  DailyReport,
  ProjectDetail,
  RepositoryCategoryInput,
  RepositorySnapshot,
  RepositorySummary
} from "./types";

const DATA_DATE = "2026-06-02";

const repositorySeeds = [
  {
    id: 1,
    githubId: 800001,
    owner: "modelcontextprotocol",
    name: "servers",
    fullName: "modelcontextprotocol/servers",
    htmlUrl: "https://github.com/modelcontextprotocol/servers",
    description: "Model Context Protocol servers",
    descriptionZh: "收集 MCP 服务器实现，帮助 Agent 连接文件、数据库、浏览器和开发工具。",
    primaryLanguage: "TypeScript",
    topics: ["mcp", "agent", "tools"],
    categories: ["mcp_tools", "agent_automation"] as CategoryId[],
    firstSeenAt: "2026-05-28",
    lastSeenAt: DATA_DATE,
    forks: 5100,
    openIssues: 118
  },
  {
    id: 2,
    githubId: 800002,
    owner: "vercel",
    name: "ai",
    fullName: "vercel/ai",
    htmlUrl: "https://github.com/vercel/ai",
    description: "Build AI-powered applications with React, Svelte, Vue, and Solid",
    descriptionZh: "面向 Web 应用的 AI SDK，适合快速接入流式对话、工具调用和生成式 UI。",
    primaryLanguage: "TypeScript",
    topics: ["ai", "sdk", "llm"],
    categories: ["ai_llm", "devtools_cli_ide"] as CategoryId[],
    firstSeenAt: "2026-05-20",
    lastSeenAt: DATA_DATE,
    forks: 7200,
    openIssues: 221
  },
  {
    id: 3,
    githubId: 800003,
    owner: "openai",
    name: "openai-agents-js",
    fullName: "openai/openai-agents-js",
    htmlUrl: "https://github.com/openai/openai-agents-js",
    description: "Agent building blocks for JavaScript",
    descriptionZh: "为 JavaScript 开发者提供 Agent 编排、工具调用和运行时管理能力。",
    primaryLanguage: "TypeScript",
    topics: ["agent", "workflow", "javascript"],
    categories: ["agent_automation", "skills_prompt_workflow"] as CategoryId[],
    firstSeenAt: DATA_DATE,
    lastSeenAt: DATA_DATE,
    forks: 880,
    openIssues: 34
  },
  {
    id: 4,
    githubId: 800004,
    owner: "cline",
    name: "cline",
    fullName: "cline/cline",
    htmlUrl: "https://github.com/cline/cline",
    description: "Autonomous coding agent right in your IDE",
    descriptionZh: "在 IDE 内运行的开发代理，能够读取上下文、执行命令并辅助完成代码任务。",
    primaryLanguage: "TypeScript",
    topics: ["ide", "coding-agent", "automation"],
    categories: ["devtools_cli_ide", "agent_automation"] as CategoryId[],
    firstSeenAt: "2026-05-18",
    lastSeenAt: DATA_DATE,
    forks: 6200,
    openIssues: 420
  }
];

const snapshots: RepositorySnapshot[] = [
  { repositoryId: 1, snapshotDate: "2026-05-03", stars: 69000 },
  { repositoryId: 1, snapshotDate: "2026-05-26", stars: 71400 },
  { repositoryId: 1, snapshotDate: "2026-06-01", stars: 71950 },
  { repositoryId: 1, snapshotDate: DATA_DATE, stars: 72380 },
  { repositoryId: 2, snapshotDate: "2026-05-03", stars: 84200 },
  { repositoryId: 2, snapshotDate: "2026-05-26", stars: 85880 },
  { repositoryId: 2, snapshotDate: "2026-06-01", stars: 86120 },
  { repositoryId: 2, snapshotDate: DATA_DATE, stars: 86340 },
  { repositoryId: 3, snapshotDate: "2026-05-03", stars: 5200 },
  { repositoryId: 3, snapshotDate: "2026-05-26", stars: 6100 },
  { repositoryId: 3, snapshotDate: "2026-06-01", stars: 6890 },
  { repositoryId: 3, snapshotDate: DATA_DATE, stars: 7360 },
  { repositoryId: 4, snapshotDate: "2026-05-03", stars: 38200 },
  { repositoryId: 4, snapshotDate: "2026-05-26", stars: 39800 },
  { repositoryId: 4, snapshotDate: "2026-06-01", stars: 40420 },
  { repositoryId: 4, snapshotDate: DATA_DATE, stars: 40980 }
];

const repositoryCategories: RepositoryCategoryInput[] = repositorySeeds.map((repo) => ({
  repositoryId: repo.id,
  categories: repo.categories,
  firstSeenAt: repo.firstSeenAt
}));

const metrics = repositorySeeds.map((repo) =>
  calculateRepositoryMetrics({
    repositoryId: repo.id,
    metricDate: DATA_DATE,
    snapshots
  })
);

export const mockRepositories: ProjectDetail[] = repositorySeeds.map((repo) => {
  const metric = metrics.find((item) => item.repositoryId === repo.id);
  if (!metric) {
    throw new Error(`Missing metric for ${repo.fullName}`);
  }

  return {
    ...repo,
    stars: metric.starsToday,
    metrics: metric,
    recommendationReason: buildRecommendationReason({
      name: repo.name,
      descriptionZh: repo.descriptionZh,
      categories: repo.categories,
      starsAdded1d: metric.starsAdded1d,
      starsAdded7d: metric.starsAdded7d
    }),
    snapshots: snapshots.filter((snapshot) => snapshot.repositoryId === repo.id)
  };
});

const trendInsights = aggregateCategoryMetrics({
  metricDate: DATA_DATE,
  repositories: repositoryCategories,
  metrics
});

const growthRanking = [...mockRepositories].sort(
  (a, b) => b.metrics.starsAdded1d - a.metrics.starsAdded1d
);

const topStarRanking = [...mockRepositories].sort((a, b) => b.stars - a.stars);

export const mockDailyReport: DailyReport = {
  dataDate: DATA_DATE,
  title: "GitHub 开源日报：Agent 工具链继续升温",
  status: "published",
  generatedAt: `${DATA_DATE}T08:00:00.000Z`,
  publishedAt: `${DATA_DATE}T08:10:00.000Z`,
  summary: {
    headline: "今天的新增热度集中在 Agent、MCP 工具连接和 AI Web SDK。",
    bullets: [
      "MCP / Tools 与 Agent / Automation 同时进入增长前列，说明工具调用生态仍在扩张。",
      "Web AI SDK 的增长更稳，适合关注实际应用落地的团队。",
      "IDE 内 Agent 项目保持高活跃，但仍要结合 issue 和使用场景判断成熟度。"
    ],
    metrics: [
      { label: "收录项目", value: `${mockRepositories.length}`, detail: "今日候选池" },
      { label: "最高日增", value: `+${growthRanking[0]?.metrics.starsAdded1d ?? 0}`, detail: growthRanking[0]?.fullName ?? "" },
      { label: "分类数", value: `${trendInsights.length}`, detail: "AI + 开发者工具" }
    ]
  },
  aiColumn: {
    aiProjects: mockRepositories.filter((repo) => repo.categories.includes("ai_llm")),
    skillProjects: mockRepositories.filter(
      (repo) =>
        repo.categories.includes("agent_automation") ||
        repo.categories.includes("skills_prompt_workflow") ||
        repo.categories.includes("mcp_tools")
    ),
    observation: "AI 专栏今天更偏向可执行工具链：模型能力本身仍重要，但连接上下文、调用工具和落到 IDE 工作流的项目更容易形成持续关注。"
  },
  trendInsights,
  growthRanking,
  topStarRanking,
  archiveDates: [DATA_DATE, "2026-06-01", "2026-05-31"]
};

export function findMockProject(owner: string, repo: string): ProjectDetail | null {
  const ownerLower = owner.toLowerCase();
  const repoLower = repo.toLowerCase();

  return (
    mockRepositories.find(
      (project) => project.owner.toLowerCase() === ownerLower && project.name.toLowerCase() === repoLower
    ) ?? null
  );
}

export function listMockProjectsByCategory(category: CategoryId): RepositorySummary[] {
  return mockRepositories.filter((project) => project.categories.includes(category));
}
