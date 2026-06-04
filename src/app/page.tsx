import Link from "next/link";
import { getLatestDailyReport } from "@/lib/data-access";
import { MetricGrid, RankingList, RepoCard, SectionHeader, TrendBars } from "./ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const report = await getLatestDailyReport();

  return (
    <main className="page">
      <section className="hero-grid">
        <div className="headline-panel">
          <div className="eyebrow">Daily Report · {report.dataDate}</div>
          <h1>{report.summary.headline}</h1>
          <p className="lead">{report.title}</p>
          <ul className="bullet-list">
            {report.summary.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <MetricGrid metrics={report.summary.metrics} />
        </div>
        <aside className="dark-panel">
          <span className="date-chip">当前数据日期</span>
          <div>
            <strong>{report.dataDate}</strong>
            <span>任务失败时会回退到最近一次成功日报，页面不会留空。</span>
          </div>
          <Link className="pill-link" href="/archive">
            查看历史日报
          </Link>
        </aside>
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="AI Column"
          title="AI 项目推荐"
          detail={report.aiColumn.observation}
          href="/ai"
          linkText="进入 AI 专栏"
        />
        <div className="repo-grid">
          {report.aiColumn.aiProjects.slice(0, 4).map((repo) => (
            <RepoCard repo={repo} key={repo.fullName} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="Skills / Agent"
          title="能力与工作流推荐"
          detail="优先展示 Agent、MCP、Skills 和开发者工具链方向的近期增长项目。"
        />
        <div className="repo-grid">
          {report.aiColumn.skillProjects.slice(0, 4).map((repo) => (
            <RepoCard repo={repo} key={repo.fullName} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="Trend Radar"
          title="分类趋势简版"
          detail="分类热度按候选项目的 Star 增长聚合，不直接代表项目质量。"
          href="/trends"
          linkText="打开趋势页"
        />
        <TrendBars trends={report.trendInsights} range="7d" />
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="Growth Ranking"
          title="每日增长榜 Top 10"
          detail="增长榜优先展示今天正在发生的热度变化。"
        />
        <RankingList repos={report.growthRanking.slice(0, 10)} mode="growth" />
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="Top Stars"
          title="总 Star 榜入口"
          detail="总榜适合作为权威参考，首页只保留入口和前几项。"
        />
        <RankingList repos={report.topStarRanking.slice(0, 5)} mode="stars" />
      </section>
    </main>
  );
}
