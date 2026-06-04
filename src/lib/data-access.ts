import { executeWrite, hasDatabaseConfig, queryRows } from "./db";
import { listMockProjectsByCategory, findMockProject, mockDailyReport, mockRepositories } from "./mock-data";
import { buildChineseProjectDescription, buildRecommendationReason } from "./content";
import type {
  CategoryId,
  CategoryMetric,
  AiColumn,
  DailyReport,
  ProjectDetail,
  RepositoryMetric,
  RepositorySnapshot,
  RepositorySummary
} from "./types";

export interface DataAccessOptions {
  dataSource?: "auto" | "mock" | "mysql";
}

export async function getLatestDailyReport(options: DataAccessOptions = {}): Promise<DailyReport> {
  if (shouldUseMock(options)) {
    return mockDailyReport;
  }

  return (await getDailyReportFromDatabase()) ?? mockDailyReport;
}

export async function getDailyReportByDate(date: string, options: DataAccessOptions = {}): Promise<DailyReport | null> {
  if (shouldUseMock(options)) {
    return mockDailyReport.archiveDates.includes(date) ? { ...mockDailyReport, dataDate: date } : null;
  }

  return (await getDailyReportFromDatabase(date)) ?? null;
}

export async function getGrowthRanking(
  date: string | null,
  options: DataAccessOptions = {}
): Promise<RepositorySummary[]> {
  const report = date ? await getDailyReportByDate(date, options) : await getLatestDailyReport(options);
  return report?.growthRanking ?? [];
}

export async function getTopStarRanking(
  date: string | null,
  options: DataAccessOptions = {}
): Promise<RepositorySummary[]> {
  const report = date ? await getDailyReportByDate(date, options) : await getLatestDailyReport(options);
  return report?.topStarRanking ?? [];
}

export async function getProjectsByCategory(
  category: CategoryId,
  options: DataAccessOptions = {}
): Promise<RepositorySummary[]> {
  if (shouldUseMock(options)) {
    return listMockProjectsByCategory(category);
  }

  return getProjectsByCategoryFromDatabase(category);
}

export async function getProjectBySlug(
  owner: string,
  repo: string,
  options: DataAccessOptions = {}
): Promise<ProjectDetail | null> {
  if (shouldUseMock(options)) {
    return findMockProject(owner, repo);
  }

  return (await getProjectFromDatabase(owner, repo)) ?? findMockProject(owner, repo);
}

export async function getAllArchiveDates(options: DataAccessOptions = {}): Promise<string[]> {
  if (shouldUseMock(options)) {
    return mockDailyReport.archiveDates;
  }

  const rows = await queryRows<{ report_date: string }>(
    "select report_date from daily_reports where status = 'published' order by report_date desc limit 60"
  );

  return rows.map((row) => String(row.report_date));
}

export async function saveDailyReport(report: DailyReport): Promise<void> {
  await executeWrite(
    `insert into daily_reports (
       report_date, title, summary_json, ai_column_json, trend_insights_json,
       top_growth_repo_ids, top_star_repo_ids, status, generated_at, published_at
     )
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     on duplicate key update
       title = values(title),
       summary_json = values(summary_json),
       ai_column_json = values(ai_column_json),
       trend_insights_json = values(trend_insights_json),
       top_growth_repo_ids = values(top_growth_repo_ids),
       top_star_repo_ids = values(top_star_repo_ids),
       status = values(status),
       generated_at = values(generated_at),
       published_at = values(published_at)`,
    [
      report.dataDate,
      report.title,
      JSON.stringify(report.summary),
      JSON.stringify(report.aiColumn),
      JSON.stringify(report.trendInsights),
      JSON.stringify(report.growthRanking.map((repo) => repo.id)),
      JSON.stringify(report.topStarRanking.map((repo) => repo.id)),
      report.status,
      toMysqlDateTime(report.generatedAt),
      toMysqlDateTime(report.publishedAt)
    ]
  );
}

function toMysqlDateTime(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.replace("T", " ").replace(/\.\d+Z?$/, "").replace(/Z$/, "");
  }

  return date.toISOString().slice(0, 19).replace("T", " ");
}

function shouldUseMock(options: DataAccessOptions): boolean {
  return options.dataSource === "mock" || options.dataSource !== "mysql" && !hasDatabaseConfig();
}

async function getDailyReportFromDatabase(date?: string): Promise<DailyReport | null> {
  const where = date ? "where status = 'published' and report_date = ?" : "where status = 'published'";
  const rows = await queryRows<{
    report_date: string | Date;
    title: string;
    summary_json: unknown;
    ai_column_json: unknown;
    trend_insights_json: unknown;
    top_growth_repo_ids: unknown;
    top_star_repo_ids: unknown;
    status: "published";
    generated_at: string | Date;
    published_at: string | Date | null;
  }>(
    `select report_date, title, summary_json, ai_column_json, trend_insights_json,
            top_growth_repo_ids, top_star_repo_ids, status, generated_at, published_at
     from daily_reports
     ${where}
     order by report_date desc
     limit 1`,
    date ? [date] : []
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  const dataDate = normalizeDate(row.report_date);
  const growthIds = parseJson<number[]>(row.top_growth_repo_ids, []);
  const topStarIds = parseJson<number[]>(row.top_star_repo_ids, []);
  const growthRanking = await getRepositorySummariesByIds(growthIds, dataDate);
  const topStarRanking = await getRepositorySummariesByIds(topStarIds, dataDate);

  return {
    dataDate,
    title: row.title,
    status: row.status,
    generatedAt: normalizeDateTime(row.generated_at),
    publishedAt: row.published_at ? normalizeDateTime(row.published_at) : null,
    summary: parseJson(row.summary_json, mockDailyReport.summary),
    aiColumn: buildAiColumnFromSummaries(parseJson(row.ai_column_json, mockDailyReport.aiColumn), topStarRanking),
    trendInsights: parseJson<CategoryMetric[]>(row.trend_insights_json, []),
    growthRanking,
    topStarRanking,
    archiveDates: await getAllArchiveDates({ dataSource: "mysql" })
  };
}

function buildAiColumnFromSummaries(source: AiColumn, summaries: RepositorySummary[]): AiColumn {
  return {
    observation: source.observation,
    aiProjects: summaries.filter((repo) => repo.categories.includes("ai_llm")).slice(0, 8),
    skillProjects: summaries
      .filter((repo) =>
        repo.categories.some((category) =>
          ["agent_automation", "mcp_tools", "skills_prompt_workflow", "devtools_cli_ide"].includes(category)
        )
      )
      .slice(0, 8)
  };
}

async function getProjectFromDatabase(owner: string, repo: string): Promise<ProjectDetail | null> {
  const rows = await queryRows<{
    id: number;
    github_id: number;
    owner: string;
    name: string;
    full_name: string;
    html_url: string;
    description: string | null;
    description_zh: string | null;
    primary_language: string | null;
    topics: string | null;
    first_seen_at: string | Date;
    last_seen_at: string | Date;
  }>(
    `select id, github_id, owner, name, full_name, html_url, description, description_zh, primary_language,
            topics, first_seen_at, last_seen_at
     from repositories
     where lower(owner) = lower(?) and lower(name) = lower(?)
     limit 1`,
    [owner, repo]
  );

  const row = rows[0];
  if (!row) {
    return null;
  }

  const [summary] = await getRepositorySummariesByIds([row.id], undefined);
  const snapshots = await getSnapshotsForRepository(row.id);

  return {
    ...(summary ?? mockRepositories[0]),
    firstSeenAt: normalizeDate(row.first_seen_at),
    lastSeenAt: normalizeDate(row.last_seen_at),
    snapshots
  };
}

async function getProjectsByCategoryFromDatabase(category: CategoryId): Promise<RepositorySummary[]> {
  const rows = await queryRows<{ id: number }>(
    `select r.id
     from repositories r
     join repo_categories rc on rc.repository_id = r.id
     where rc.category = ?
     order by r.last_seen_at desc
     limit 50`,
    [category]
  );

  return getRepositorySummariesByIds(rows.map((row) => row.id), undefined);
}

async function getRepositorySummariesByIds(ids: number[], metricDate?: string): Promise<RepositorySummary[]> {
  if (ids.length === 0) {
    return [];
  }

  const placeholders = ids.map(() => "?").join(", ");
  const rows = await queryRows<RepositorySummaryRow>(
    `select r.id, r.github_id, r.owner, r.name, r.full_name, r.html_url, r.description, r.description_zh,
            r.primary_language, r.topics, r.first_seen_at, r.last_seen_at,
            coalesce(rm.metric_date, latest_metric.metric_date) as metric_date,
            coalesce(rm.stars_today, latest_metric.stars_today, latest_snapshot.stars, 0) as stars_today,
            coalesce(rm.stars_added_1d, latest_metric.stars_added_1d, 0) as stars_added_1d,
            coalesce(rm.stars_added_7d, latest_metric.stars_added_7d, 0) as stars_added_7d,
            coalesce(rm.stars_added_30d, latest_metric.stars_added_30d, 0) as stars_added_30d,
            coalesce(latest_snapshot.forks, 0) as forks,
            coalesce(latest_snapshot.open_issues, 0) as open_issues
     from repositories r
     left join repo_metrics rm on rm.repository_id = r.id and (? is not null and rm.metric_date = ?)
     left join repo_metrics latest_metric on latest_metric.repository_id = r.id
       and latest_metric.metric_date = (
         select max(metric_date) from repo_metrics where repository_id = r.id
       )
     left join repo_snapshots latest_snapshot on latest_snapshot.repository_id = r.id
       and latest_snapshot.snapshot_date = (
         select max(snapshot_date) from repo_snapshots where repository_id = r.id
       )
     where r.id in (${placeholders})`,
    [metricDate ?? null, metricDate ?? null, ...ids]
  );
  const categoriesById = await getCategoryLabelsByRepositoryIds(ids);
  const summaries = rows.map((row) =>
    rowToRepositorySummary({
      ...row,
      categories: categoriesById.get(row.id) ?? null
    })
  );
  const byId = new Map(summaries.map((summary) => [summary.id, summary]));

  return ids.flatMap((id) => {
    const summary = byId.get(id);
    return summary ? [summary] : [];
  });
}

async function getCategoryLabelsByRepositoryIds(ids: number[]): Promise<Map<number, string>> {
  const placeholders = ids.map(() => "?").join(", ");
  const rows = await queryRows<{ repository_id: number; categories: string | null }>(
    `select repository_id, group_concat(distinct category order by category separator ',') as categories
     from repo_categories
     where repository_id in (${placeholders})
     group by repository_id`,
    ids
  );

  return new Map(rows.map((row) => [row.repository_id, row.categories ?? ""]));
}

interface RepositorySummaryRow {
  id: number;
  github_id: number;
  owner: string;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  description_zh: string | null;
  primary_language: string | null;
  topics: unknown;
  first_seen_at: string | Date;
  last_seen_at: string | Date;
  metric_date: string | Date | null;
  stars_today: number | string;
  stars_added_1d: number | string;
  stars_added_7d: number | string;
  stars_added_30d: number | string;
  forks: number | string;
  open_issues: number | string;
  categories: string | null;
}

function rowToRepositorySummary(row: RepositorySummaryRow): RepositorySummary {
  const categories = parseCategories(row.categories);
  const descriptionZh = buildChineseProjectDescription({
    description: row.description_zh ?? row.description,
    categories,
    primaryLanguage: row.primary_language
  });
  const metric: RepositoryMetric = {
    repositoryId: row.id,
    metricDate: row.metric_date ? normalizeDate(row.metric_date) : normalizeDate(row.last_seen_at),
    starsToday: Number(row.stars_today),
    starsAdded1d: Number(row.stars_added_1d),
    starsAdded7d: Number(row.stars_added_7d),
    starsAdded30d: Number(row.stars_added_30d)
  };

  return {
    id: row.id,
    githubId: row.github_id,
    owner: row.owner,
    name: row.name,
    fullName: row.full_name,
    htmlUrl: row.html_url,
    description: row.description,
    descriptionZh,
    primaryLanguage: row.primary_language,
    topics: parseJson<string[]>(row.topics, []),
    categories,
    firstSeenAt: normalizeDate(row.first_seen_at),
    lastSeenAt: normalizeDate(row.last_seen_at),
    stars: metric.starsToday,
    forks: Number(row.forks),
    openIssues: Number(row.open_issues),
    metrics: metric,
    recommendationReason: buildRecommendationReason({
      name: row.name,
      descriptionZh,
      categories,
      starsAdded1d: metric.starsAdded1d,
      starsAdded7d: metric.starsAdded7d
    })
  };
}

async function getSnapshotsForRepository(repositoryId: number): Promise<RepositorySnapshot[]> {
  const rows = await queryRows<{
    repository_id: number;
    snapshot_date: string | Date;
    stars: number | string;
    forks: number | string;
    open_issues: number | string;
  }>(
    `select repository_id, snapshot_date, max(stars) as stars, max(forks) as forks, max(open_issues) as open_issues
     from repo_snapshots
     where repository_id = ?
     group by repository_id, snapshot_date
     order by snapshot_date asc`,
    [repositoryId]
  );

  return rows.map((row) => ({
    repositoryId: row.repository_id,
    snapshotDate: normalizeDate(row.snapshot_date),
    stars: Number(row.stars),
    forks: Number(row.forks),
    openIssues: Number(row.open_issues)
  }));
}

function parseCategories(value: string | null): CategoryId[] {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .filter((category): category is CategoryId =>
      ["ai_llm", "agent_automation", "mcp_tools", "skills_prompt_workflow", "devtools_cli_ide"].includes(category)
    );
}

function parseJson<T>(value: unknown, fallback: T): T {
  if (value == null) {
    return fallback;
  }

  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }

  return value as T;
}

function normalizeDate(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return String(value).slice(0, 10);
}

function normalizeDateTime(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
}
