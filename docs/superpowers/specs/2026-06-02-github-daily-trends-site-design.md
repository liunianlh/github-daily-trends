# GitHub 开源日报与趋势网站设计

日期：2026-06-02

## 1. 背景

本项目从“获取 GitHub Star 前 100 和每日增长榜”的脚本需求，升级为一个可公开发布的日报网站。网站面向中文读者，帮助他们每天快速了解 GitHub 上正在升温的开源项目，尤其关注 AI、Agent、MCP、Skills 和开发者工具生态。

第一版产品不只展示榜单，还要提供中文摘要、推荐理由、AI 专栏和分类趋势数据面板。系统每天自动抓取、计算、生成内容并发布，不走人工审核。

## 2. 产品定位

产品定位为：面向中文用户的 GitHub 开源日报与趋势雷达。

核心价值：

- 每天自动发现 GitHub 热门和增长最快的项目。
- 用中文解释项目是什么、为什么值得关注。
- 突出 AI 项目与 Skills / Agent 能力生态。
- 通过分类趋势帮助读者判断哪些技术方向正在升温。
- 提供历史归档和项目详情，支持持续追踪。

## 3. 目标用户

第一版优先服务公开媒体型访问场景，读者不需要登录。

主要用户包括：

- 普通开发者：快速查看今天 GitHub 有什么值得关注的新项目。
- 技术内容创作者：获取可转发、可引用的中文开源日报内容。
- 技术负责人：观察 AI 和开发者工具生态趋势。
- 开源项目关注者：追踪项目增长、排名变化和分类趋势。

## 4. 第一版范围

第一版采用“日报 + 趋势数据产品”的克制版本。

包含：

- 公开访问的网站。
- 首页 / 今日日报。
- AI 专栏。
- 趋势页。
- 历史归档。
- 项目详情页。
- 每日自动抓取 GitHub 数据。
- MySQL 长期存储。
- 日增长、7 日增长、30 日增长。
- 分类趋势聚合。
- 中文项目介绍、推荐理由和日报摘要。
- 自有服务器部署。

暂不包含：

- 用户登录和账号系统。
- 订阅、邮件推送、消息提醒。
- 复杂后台编辑器。
- 人工审核发布流程。
- 完整 BI 式自定义报表。
- 全技术领域大而全分类。
- 闭源 SaaS 收录。

## 5. 信息架构

第一版包含 5 个核心页面入口。

### 5.1 首页 / 今日日报

首页展示最新一天的公开日报，是网站主入口。

内容包括：

- 今日趋势摘要。
- 今日关键指标。
- AI 项目推荐。
- Skills / Agent 能力推荐。
- 分类趋势简版。
- 每日增长榜 Top 10。
- 总 Star 榜入口。
- 历史日报入口。

首页排序原则：

- 顶部先给结论，方便快速阅读和传播。
- AI 专栏放在首屏附近，形成网站特色。
- 每日增长榜优先于总 Star 榜，因为增长更能体现“今天发生了什么”。
- 总 Star 前 100 作为权威榜单入口，不在首页完整铺开。

### 5.2 AI 专栏

AI 专栏是第一版差异化模块，首页重点展示，并提供独立入口。

内容分为两栏：

- AI 项目推荐。
- Skills / Agent 能力推荐。

候选池关键词覆盖：

- AI / LLM。
- Agent / Automation。
- MCP / Tools。
- Skills / Prompt / Workflow。
- DevTools / CLI / IDE。

每个推荐项展示：

- 项目名。
- GitHub 链接。
- 当前 Star。
- Star 增长。
- 中文介绍。
- 推荐理由。
- 所属标签。

推荐逻辑：

- 优先看日增长、7 日增长和新进入候选池的项目。
- 项目必须有足够可读的信息才进入重点推荐。
- GitHub 原始描述为空的项目可以进入榜单，但不优先进入推荐位。
- 推荐理由强调用途、亮点和适合谁关注。

### 5.3 趋势页

趋势页是小型数据面板，用于展示 AI + 开发者工具生态的分类趋势。

支持：

- 7 天 / 30 天时间范围切换。
- 分类筛选。
- 分类热度趋势图。
- 分类排行榜。
- 选中分类下的项目列表。
- 中文趋势解释。

第一版指标：

- 分类 Star 增长：分类下候选项目在 1 / 7 / 30 天内新增 Star 合计。
- 分类候选项目数：分类当天进入候选池的项目数量。
- 新进项目数：当天首次进入候选池或分类榜的项目数量。
- 分类排名变化：分类热度排名相对前一日的变化。

### 5.4 历史归档

历史归档按日期展示每日生成的日报。

每个归档页展示：

- 当日趋势摘要。
- 当日 AI 专栏。
- 当日增长榜。
- 当日总 Star 榜入口。
- 当日分类趋势摘要。

### 5.5 项目详情

项目详情页用于追踪单个仓库。

内容包括：

- 项目名。
- GitHub 链接。
- Owner。
- 当前 Star。
- 原始描述。
- 中文介绍。
- 推荐理由。
- 所属分类。
- 日增长、7 日增长、30 日增长。
- 历史 Star 趋势。

## 6. 数据来源

第一版数据来自 GitHub。

抓取范围：

- GitHub 总 Star Top 100。
- AI / LLM 关键词候选池。
- Agent / Automation 关键词候选池。
- MCP / Tools 关键词候选池。
- Skills / Prompt / Workflow 关键词候选池。
- DevTools / CLI / IDE 关键词候选池。

核心数据字段：

- 仓库唯一标识。
- Owner。
- 仓库名。
- GitHub 链接。
- Star 数。
- Fork 数。
- 主要语言。
- 原始 description。
- 中文 description。
- Topics。
- 抓取日期。
- 所属分类。

## 7. 数据存储

第一版使用 MySQL 作为核心长期存储，部署在用户自己的服务器上。

建议数据表：

### 7.1 repositories

存仓库基础信息。

关键字段：

- id。
- github_id。
- owner。
- name。
- full_name。
- html_url。
- description。
- description_zh。
- primary_language。
- topics。
- first_seen_at。
- last_seen_at。
- created_at。
- updated_at。

### 7.2 repo_snapshots

存每日仓库快照。

关键字段：

- id。
- repository_id。
- snapshot_date。
- stars。
- forks。
- open_issues。
- rank_global。
- source_type。
- created_at。

source_type 用于标记来源，例如 top100、ai_keyword、skills_keyword。

### 7.3 repo_categories

存仓库分类标签。

关键字段：

- id。
- repository_id。
- category。
- confidence。
- reason。
- created_at。
- updated_at。

分类范围：

- ai_llm。
- agent_automation。
- mcp_tools。
- skills_prompt_workflow。
- devtools_cli_ide。

### 7.4 repo_metrics

存项目增长指标。

关键字段：

- id。
- repository_id。
- metric_date。
- stars_today。
- stars_added_1d。
- stars_added_7d。
- stars_added_30d。
- rank_growth_1d。
- rank_growth_7d。
- rank_growth_30d。
- created_at。

### 7.5 category_metrics

存分类趋势聚合结果。

关键字段：

- id。
- category。
- metric_date。
- stars_added_1d_total。
- stars_added_7d_total。
- stars_added_30d_total。
- repository_count。
- new_entry_count。
- rank_today。
- rank_change_1d。
- created_at。

### 7.6 daily_reports

存每日中文日报内容。

关键字段：

- id。
- report_date。
- title。
- summary_json。
- ai_column_json。
- trend_insights_json。
- top_growth_repo_ids。
- top_star_repo_ids。
- status。
- generated_at。
- published_at。

status 可取 generated、published、failed。

## 8. 每日自动发布流程

每日任务在自有服务器上定时运行。

流程：

1. 抓取 GitHub 总 Star Top 100。
2. 抓取 AI / Skills / DevTools 关键词候选池。
3. Upsert 仓库基础信息到 repositories。
4. 写入当日 repo_snapshots。
5. 根据历史快照计算 repo_metrics。
6. 根据分类和项目指标计算 category_metrics。
7. 生成中文介绍、推荐理由、今日摘要和趋势解释。
8. 写入 daily_reports。
9. 网站通过 API 读取最新 published 报告。

失败处理：

- GitHub 抓取失败时，不覆盖已有日报。
- AI 内容生成失败时，仍可发布基础榜单和已有中文介绍。
- 分类置信度低的项目不进入重点推荐。
- 每日任务失败时，网站继续展示最近一次成功发布的日报，并显示数据日期。

## 9. 技术架构

第一版采用 Next.js + Node.js + MySQL，前后端一体。

部署假设：

- 网站部署在用户自己的服务器上。
- MySQL 部署在同一台服务器或同一内网环境。
- 定时任务在同一项目内运行。
- 后端 API 读取 MySQL。
- 前端页面通过 API 或服务端渲染读取数据。

建议模块：

- Web 页面模块：负责首页、AI 专栏、趋势页、历史页、项目详情页。
- API 模块：负责读取日报、榜单、趋势和项目详情数据。
- Collector 模块：负责 GitHub 数据抓取。
- Metrics 模块：负责增长和分类趋势计算。
- Content 模块：负责中文介绍、推荐理由和日报摘要生成。
- Scheduler 模块：负责每日自动任务。
- Database 模块：负责 MySQL 连接、查询和迁移。

## 10. API 设计方向

第一版 API 只覆盖页面所需数据。

建议接口：

- GET /api/daily/latest：获取最新日报。
- GET /api/daily/:date：获取指定日期日报。
- GET /api/rankings/growth?date=YYYY-MM-DD：获取每日增长榜。
- GET /api/rankings/top?date=YYYY-MM-DD：获取总 Star 榜。
- GET /api/ai-column?date=YYYY-MM-DD：获取 AI 专栏内容。
- GET /api/trends/categories?range=7d|30d：获取分类趋势。
- GET /api/trends/category/:category：获取分类项目列表。
- GET /api/projects/:owner/:repo：获取项目详情。

## 11. 内容生成要求

中文内容需要服务“可发布日报网站”，不能只是直译。

生成内容包括：

- 项目中文介绍。
- 项目推荐理由。
- 今日趋势摘要。
- AI 专栏观察。
- 分类趋势解释。

内容要求：

- 中文表达清晰、短句优先。
- 推荐理由要说明项目用途和关注价值。
- 避免夸大项目能力。
- 不把 Star 增长等同于项目质量。
- 对低置信度分类保持克制表述。

## 12. 测试与验证

第一版需要覆盖数据、内容、页面和每日任务四类验证。

数据层验证：

- GitHub 抓取结果能正确写入 repositories 和 repo_snapshots。
- 同一仓库多次出现时只更新基础信息，不重复创建仓库。
- 日增长、7 日增长、30 日增长计算结果与快照差值一致。
- 分类聚合指标与项目指标合计一致。

内容层验证：

- 中文介绍为空时使用明确占位，不在页面留空。
- 推荐理由包含用途和关注价值。
- AI 内容生成失败时，daily_reports 仍能保存基础榜单内容。
- 低置信度分类不会进入首页重点推荐位。

页面层验证：

- 首页在有最新日报时能展示完整内容。
- 首页在当天任务失败时能回退展示最近一次成功日报。
- 趋势页能切换 7 天 / 30 天范围。
- 历史页能按日期读取日报。
- 项目详情页能展示基础信息和增长趋势。

任务层验证：

- 每日任务能按顺序完成抓取、入库、计算、内容生成和发布状态更新。
- 任一步失败时写入日志，并且不破坏上一份已发布日报。
- 本地或测试环境可用固定 mock 数据复现完整流水线。

## 13. 成功标准

第一版上线成功的标准：

- 每天能自动生成并发布一份最新日报。
- MySQL 中能保存每日仓库快照和历史增长数据。
- 首页能展示今日摘要、AI 专栏、分类趋势简版、增长榜和总榜入口。
- 趋势页能展示 7 / 30 天分类趋势。
- 历史页能按日期回看日报。
- 项目详情页能展示仓库基础信息和增长趋势。
- GitHub 抓取或内容生成失败时，网站不会展示空白页面。
- 中文内容具备基本可读性和发布感。

## 14. 风险与约束

主要风险：

- GitHub API 限流会影响每日抓取完整性。
- GitHub Search API 的结果口径可能变化。
- Star 只能代表热度，不能代表质量。
- 自动分类可能误判，尤其是跨领域项目。
- AI 生成的推荐理由可能过泛，需要通过提示词和数据上下文约束。
- 自有服务器部署需要关注 MySQL 备份、任务日志和失败告警。

控制策略：

- 保留每日抓取和生成日志。
- 关键数据入库后再生成内容。
- 对分类结果保存置信度和原因。
- 页面始终显示数据日期。
- 失败时回退到最近一次成功日报。
- 后续根据实际使用情况再决定是否增加人工审核或后台编辑。

## 15. 后续可扩展方向

第一版稳定后，可以继续扩展：

- 邮件或 RSS 订阅。
- 微信公众号 / X / 微博自动发布。
- 项目收藏和关注。
- 关键词订阅。
- 更多技术分类。
- 人工编辑后台。
- 趋势异常提醒。
- 项目对比。
- 更完整的搜索能力。
