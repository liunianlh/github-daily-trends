import Link from "next/link";
import { getAllArchiveDates } from "@/lib/data-access";
import { SectionHeader } from "../ui";

export default async function ArchivePage() {
  const dates = await getAllArchiveDates();

  return (
    <main className="page">
      <section className="headline-panel">
        <div className="eyebrow">Archive</div>
        <h1>历史日报归档</h1>
        <p className="lead">按日期回看每日趋势摘要、AI 专栏、增长榜和分类趋势摘要。</p>
      </section>

      <section className="section">
        <SectionHeader title="日报日期" detail="第一版按日期列表展示，后续可增加搜索和分页。" />
        <div className="rank-list">
          {dates.map((date, index) => (
            <Link className="rank-row" href={`/archive/${date}`} key={date}>
              <span className="rank-no">{String(index + 1).padStart(2, "0")}</span>
              <span className="rank-name">{date}</span>
              <span className="rank-stat">查看日报</span>
              <span className="rank-stat">published</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

