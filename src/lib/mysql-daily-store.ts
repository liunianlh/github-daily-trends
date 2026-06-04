import { executeWrite as defaultExecuteWrite, queryRows as defaultQueryRows } from "./db";
import type { SavedRepositoryBatch, DailyPipelineStore } from "./daily-pipeline";
import type { GithubRepository } from "./github";
import { aggregateCategoryMetrics, calculateRepositoryMetrics } from "./metrics";
import type { CategoryMetric, CategoryId, DailyReport, RepositoryCategoryInput, RepositorySnapshot } from "./types";

interface ResultLike {
  insertId?: number;
}

export type ExecuteWrite = (sql: string, values?: unknown[]) => Promise<ResultLike>;
export type QueryRows = <T>(sql: string, values?: unknown[]) => Promise<T[]>;

interface MysqlDailyStoreDependencies {
  executeWrite?: ExecuteWrite;
  queryRows?: QueryRows;
}

export function createMysqlDailyStore(dependencies: MysqlDailyStoreDependencies = {}): DailyPipelineStore {
  const executeWrite = dependencies.executeWrite ?? defaultExecuteWrite;
  const queryRows = dependencies.queryRows ?? defaultQueryRows;

  return {
    async saveRepositories(repositories: GithubRepository[], dataDate: string): Promise<SavedRepositoryBatch> {
      const repositoryIdsByGithubId = new Map<number, number>();
      const categoryInputs: RepositoryCategoryInput[] = [];
      const metrics = [];

      for (const repository of repositories) {
        const repositoryId = await upsertRepository(executeWrite, repository, dataDate);
        repositoryIdsByGithubId.set(repository.githubId, repositoryId);

        await upsertSnapshot(executeWrite, repository, repositoryId, dataDate);

        for (const category of repository.categories) {
          await upsertCategory(executeWrite, repositoryId, category);
        }

        const snapshots = await loadSnapshots(queryRows, repositoryId);
        const metric = calculateRepositoryMetrics({
          repositoryId,
          metricDate: dataDate,
          snapshots
        });
        await upsertRepositoryMetric(executeWrite, metric);
        metrics.push(metric);

        categoryInputs.push({
          repositoryId,
          categories: repository.categories,
          firstSeenAt: dataDate
        });
      }

      return {
        repositoryIdsByGithubId,
        metrics,
        categoryMetrics: aggregateCategoryMetrics({
          metricDate: dataDate,
          repositories: categoryInputs,
          metrics
        })
      };
    },

    async saveCategoryMetrics(metrics: CategoryMetric[]): Promise<void> {
      for (const metric of metrics) {
        await executeWrite(
          `insert into category_metrics (
             category, metric_date, stars_added_1d_total, stars_added_7d_total, stars_added_30d_total,
             repository_count, new_entry_count, rank_today, rank_change_1d
           )
           values (?, ?, ?, ?, ?, ?, ?, ?, ?)
           on duplicate key update
             stars_added_1d_total = values(stars_added_1d_total),
             stars_added_7d_total = values(stars_added_7d_total),
             stars_added_30d_total = values(stars_added_30d_total),
             repository_count = values(repository_count),
             new_entry_count = values(new_entry_count),
             rank_today = values(rank_today),
             rank_change_1d = values(rank_change_1d)`,
          [
            metric.category,
            metric.metricDate,
            metric.starsAdded1dTotal,
            metric.starsAdded7dTotal,
            metric.starsAdded30dTotal,
            metric.repositoryCount,
            metric.newEntryCount,
            metric.rankToday,
            metric.rankChange1d
          ]
        );
      }
    },

    async saveDailyReport(report: DailyReport): Promise<void> {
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
    },

    async getArchiveDates(): Promise<string[]> {
      const rows = await queryRows<{ report_date: string }>(
        "select report_date from daily_reports where status = 'published' order by report_date desc limit 60"
      );

      return rows.map((row) => normalizeDate(row.report_date));
    }
  };
}

async function upsertRepository(
  executeWrite: ExecuteWrite,
  repository: GithubRepository,
  dataDate: string
): Promise<number> {
  const result = await executeWrite(
    `insert into repositories (
       github_id, owner, name, full_name, html_url, description, description_zh,
       primary_language, topics, first_seen_at, last_seen_at
     )
     values (?, ?, ?, ?, ?, ?, ?, ?, cast(? as json), ?, ?)
     on duplicate key update
       id = last_insert_id(id),
       owner = values(owner),
       name = values(name),
       full_name = values(full_name),
       html_url = values(html_url),
       description = values(description),
       description_zh = values(description_zh),
       primary_language = values(primary_language),
       topics = values(topics),
       last_seen_at = values(last_seen_at)`,
    [
      repository.githubId,
      repository.owner,
      repository.name,
      repository.fullName,
      repository.htmlUrl,
      repository.description,
      repository.description,
      repository.primaryLanguage,
      JSON.stringify(repository.topics),
      dataDate,
      dataDate
    ]
  );

  if (!result.insertId) {
    throw new Error(`Could not resolve repository id for ${repository.fullName}`);
  }

  return result.insertId;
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

async function upsertSnapshot(
  executeWrite: ExecuteWrite,
  repository: GithubRepository,
  repositoryId: number,
  dataDate: string
): Promise<void> {
  await executeWrite(
    `insert into repo_snapshots (
       repository_id, snapshot_date, stars, forks, open_issues, rank_global, source_type
     )
     values (?, ?, ?, ?, ?, null, ?)
     on duplicate key update
       stars = values(stars),
       forks = values(forks),
       open_issues = values(open_issues)`,
    [repositoryId, dataDate, repository.stars, repository.forks, repository.openIssues, repository.sourceType]
  );
}

async function upsertCategory(
  executeWrite: ExecuteWrite,
  repositoryId: number,
  category: CategoryId
): Promise<void> {
  await executeWrite(
    `insert into repo_categories (repository_id, category, confidence, reason)
     values (?, ?, 0.800, ?)
     on duplicate key update
       confidence = values(confidence),
       reason = values(reason)`,
    [repositoryId, category, `Matched GitHub keyword source for ${category}`]
  );
}

async function loadSnapshots(queryRows: QueryRows, repositoryId: number): Promise<RepositorySnapshot[]> {
  const rows = await queryRows<{
    repository_id: number;
    snapshot_date: string | Date;
    stars: number;
  }>(
    `select repository_id, snapshot_date, max(stars) as stars
     from repo_snapshots
     where repository_id = ?
     group by repository_id, snapshot_date
     order by snapshot_date asc`,
    [repositoryId]
  );

  return rows.map((row) => ({
    repositoryId: row.repository_id,
    snapshotDate: normalizeDate(row.snapshot_date),
    stars: Number(row.stars)
  }));
}

async function upsertRepositoryMetric(
  executeWrite: ExecuteWrite,
  metric: {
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
): Promise<void> {
  await executeWrite(
    `insert into repo_metrics (
       repository_id, metric_date, stars_today, stars_added_1d, stars_added_7d, stars_added_30d,
       rank_growth_1d, rank_growth_7d, rank_growth_30d
     )
     values (?, ?, ?, ?, ?, ?, ?, ?, ?)
     on duplicate key update
       stars_today = values(stars_today),
       stars_added_1d = values(stars_added_1d),
       stars_added_7d = values(stars_added_7d),
       stars_added_30d = values(stars_added_30d),
       rank_growth_1d = values(rank_growth_1d),
       rank_growth_7d = values(rank_growth_7d),
       rank_growth_30d = values(rank_growth_30d)`,
    [
      metric.repositoryId,
      metric.metricDate,
      metric.starsToday,
      metric.starsAdded1d,
      metric.starsAdded7d,
      metric.starsAdded30d,
      metric.rankGrowth1d ?? null,
      metric.rankGrowth7d ?? null,
      metric.rankGrowth30d ?? null
    ]
  );
}

function normalizeDate(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return String(value).slice(0, 10);
}
