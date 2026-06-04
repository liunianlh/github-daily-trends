import { notFound } from "next/navigation";
import { getDailyReportByDate } from "@/lib/data-access";
import { RankingList, RepoCard, SectionHeader, TrendBars } from "../../ui";

export default async function ArchiveDatePage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const report = await getDailyReportByDate(date);

  if (!report) {
    notFound();
  }

  return (
    <main className="page">
      <section className="headline-panel">
        <div className="eyebrow">Daily Archive · {report.dataDate}</div>
        <h1>{report.title}</h1>
        <p className="lead">{report.summary.headline}</p>
      </section>

      <section className="section">
        <SectionHeader title="当日趋势摘要" />
        <ul className="bullet-list">
          {report.summary.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </section>

      <section className="section">
        <SectionHeader title="当日 AI 专栏" />
        <div className="repo-grid">
          {[...report.aiColumn.aiProjects, ...report.aiColumn.skillProjects].slice(0, 4).map((repo) => (
            <RepoCard repo={repo} key={repo.fullName} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader title="当日增长榜" />
        <RankingList repos={report.growthRanking} mode="growth" />
      </section>

      <section className="section">
        <SectionHeader title="当日分类趋势摘要" />
        <TrendBars trends={report.trendInsights} range="7d" />
      </section>
    </main>
  );
}

