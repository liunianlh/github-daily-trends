import { hasDatabaseConfig } from "./db";
import { runCollectedRepositoryPipeline } from "./daily-pipeline";
import { fetchCandidateRepositories } from "./github";
import { mockDailyReport } from "./mock-data";
import { createMysqlDailyStore } from "./mysql-daily-store";
import type { DailyReport } from "./types";

export interface DailyJobResult {
  report: DailyReport;
  collectedRepositoryCount: number;
  persisted: boolean;
}

export async function runDailyJob(): Promise<DailyJobResult> {
  if (!hasDatabaseConfig()) {
    return {
      report: mockDailyReport,
      collectedRepositoryCount: mockDailyReport.growthRanking.length,
      persisted: false
    };
  }

  const repositories = await fetchCandidateRepositories();
  const result = await runCollectedRepositoryPipeline({
    repositories,
    dataDate: getShanghaiDate(),
    generatedAt: new Date().toISOString(),
    store: createMysqlDailyStore()
  });

  return {
    report: result.report,
    collectedRepositoryCount: result.collectedRepositoryCount,
    persisted: true
  };
}

function getShanghaiDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}
