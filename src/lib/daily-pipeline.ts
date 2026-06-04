import { buildDailyReportFromRepositories } from "./report-builder";
import type { GithubRepository } from "./github";
import type { CategoryMetric, DailyReport, RepositoryMetric } from "./types";

export interface SavedRepositoryBatch {
  repositoryIdsByGithubId: Map<number, number>;
  metrics: RepositoryMetric[];
  categoryMetrics: CategoryMetric[];
}

export interface DailyPipelineStore {
  saveRepositories(repositories: GithubRepository[], dataDate: string): Promise<SavedRepositoryBatch>;
  saveCategoryMetrics(metrics: CategoryMetric[]): Promise<void>;
  saveDailyReport(report: DailyReport): Promise<void>;
  getArchiveDates(): Promise<string[]>;
}

export interface RunCollectedRepositoryPipelineInput {
  repositories: GithubRepository[];
  dataDate: string;
  generatedAt: string;
  store: DailyPipelineStore;
}

export interface RunCollectedRepositoryPipelineResult {
  report: DailyReport;
  collectedRepositoryCount: number;
  persisted: boolean;
}

export async function runCollectedRepositoryPipeline(
  input: RunCollectedRepositoryPipelineInput
): Promise<RunCollectedRepositoryPipelineResult> {
  const saved = await input.store.saveRepositories(input.repositories, input.dataDate);
  const archiveDates = await input.store.getArchiveDates();
  const report = buildDailyReportFromRepositories({
    dataDate: input.dataDate,
    generatedAt: input.generatedAt,
    repositories: input.repositories,
    repositoryIdsByGithubId: saved.repositoryIdsByGithubId,
    metrics: saved.metrics,
    categoryMetrics: saved.categoryMetrics,
    archiveDates
  });

  await input.store.saveCategoryMetrics(saved.categoryMetrics);
  await input.store.saveDailyReport(report);

  return {
    report,
    collectedRepositoryCount: input.repositories.length,
    persisted: true
  };
}
