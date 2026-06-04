export type CategoryId =
  | "ai_llm"
  | "agent_automation"
  | "mcp_tools"
  | "skills_prompt_workflow"
  | "devtools_cli_ide";

export type ReportStatus = "generated" | "published" | "failed";

export interface RepositorySnapshot {
  repositoryId: number;
  snapshotDate: string;
  stars: number;
  forks?: number;
  openIssues?: number;
}

export interface RepositoryMetric {
  repositoryId: number;
  metricDate: string;
  starsToday: number;
  starsAdded1d: number;
  starsAdded7d: number;
  starsAdded30d: number;
  rankGrowth1d?: number | null;
  rankGrowth7d?: number | null;
  rankGrowth30d?: number | null;
}

export interface RepositoryCategoryInput {
  repositoryId: number;
  categories: CategoryId[];
  firstSeenAt: string;
}

export interface CategoryMetric {
  category: CategoryId;
  metricDate: string;
  starsAdded1dTotal: number;
  starsAdded7dTotal: number;
  starsAdded30dTotal: number;
  repositoryCount: number;
  newEntryCount: number;
  rankToday: number;
  rankChange1d: number;
}

export interface RepositorySummary {
  id: number;
  githubId: number;
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  description: string | null;
  descriptionZh: string;
  primaryLanguage: string | null;
  topics: string[];
  categories: CategoryId[];
  firstSeenAt: string;
  lastSeenAt: string;
  stars: number;
  forks: number;
  openIssues: number;
  metrics: RepositoryMetric;
  recommendationReason: string;
}

export interface DailySummary {
  headline: string;
  bullets: string[];
  metrics: Array<{
    label: string;
    value: string;
    detail: string;
  }>;
}

export interface AiColumn {
  aiProjects: RepositorySummary[];
  skillProjects: RepositorySummary[];
  observation: string;
}

export interface DailyReport {
  dataDate: string;
  title: string;
  status: ReportStatus;
  generatedAt: string;
  publishedAt: string | null;
  summary: DailySummary;
  aiColumn: AiColumn;
  trendInsights: CategoryMetric[];
  growthRanking: RepositorySummary[];
  topStarRanking: RepositorySummary[];
  archiveDates: string[];
}

export interface ProjectDetail extends RepositorySummary {
  snapshots: RepositorySnapshot[];
}

