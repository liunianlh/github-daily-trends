import { getLatestDailyReport, getProjectsByCategory } from "@/lib/data-access";
import { CATEGORY_DESCRIPTIONS, CATEGORY_LABELS } from "@/lib/categories";
import type { CategoryId } from "@/lib/types";
import { RepoCard, SectionHeader, TrendBars } from "../ui";

const categoryIds = Object.keys(CATEGORY_LABELS) as CategoryId[];

export default async function TrendsPage({
  searchParams
}: {
  searchParams: Promise<{ range?: string; category?: string }>;
}) {
  const params = await searchParams;
  const range = params.range === "30d" ? "30d" : "7d";
  const selectedCategory = categoryIds.includes(params.category as CategoryId)
    ? (params.category as CategoryId)
    : categoryIds[0];
  const report = await getLatestDailyReport();
  const projects = await getProjectsByCategory(selectedCategory);

  return (
    <main className="page">
      <section className="headline-panel">
        <div className="eyebrow">Trend Radar · {report.dataDate}</div>
        <h1>AI + 开发者工具分类趋势</h1>
        <p className="lead">
          支持 7 天 / 30 天切换，聚合分类 Star 增长、候选项目数、新进项目数和排名变化。
        </p>
      </section>

      <section className="section">
        <div className="tabs">
          <a className={`tab ${range === "7d" ? "tab-active" : ""}`} href={`/trends?range=7d&category=${selectedCategory}`}>
            7 天
          </a>
          <a className={`tab ${range === "30d" ? "tab-active" : ""}`} href={`/trends?range=30d&category=${selectedCategory}`}>
            30 天
          </a>
        </div>
        <SectionHeader
          title="分类热度趋势"
          detail="条形长度代表当前时间范围内的分类 Star 增长合计。"
        />
        <TrendBars trends={report.trendInsights} range={range} />
      </section>

      <section className="section">
        <SectionHeader title="分类筛选" detail="选择一个分类查看解释和项目列表。" />
        <div className="tabs">
          {categoryIds.map((category) => (
            <a
              className={`tab ${category === selectedCategory ? "tab-active" : ""}`}
              href={`/trends?range=${range}&category=${category}`}
              key={category}
            >
              {CATEGORY_LABELS[category]}
            </a>
          ))}
        </div>
        <p className="lead">{CATEGORY_DESCRIPTIONS[selectedCategory]}</p>
      </section>

      <section className="section">
        <SectionHeader title={`${CATEGORY_LABELS[selectedCategory]} 项目`} detail="按当前候选池展示，后续可接入更完整分页和搜索。" />
        <div className="repo-grid">
          {projects.map((repo) => (
            <RepoCard repo={repo} key={repo.fullName} />
          ))}
        </div>
      </section>
    </main>
  );
}

