# AIRPORT007 升级报告（2026-12-04）

本次在现有项目上升级，未重建，未删除任何页面或文件。均为本地结果，尚未部署。

## 一、审计结论

- 线上现状：`https://jichang007.blog/` 及其 robots.txt、sitemap.xml、BingSiteAuth.xml 当时均无法解析域名（DNS 查询失败）。因此没有可核查的收录页面和已部署的 Bing 验证配置，也没有历史 URL 需要迁移或重定向。
- 项目内 Bing 验证原本就是环境变量方式（`BING_SITE_VERIFICATION`），本次保留。
- 首页原定位同为 2027 年，无年份迁移问题。

## 二、完成模块

| 指令项 | 实现 |
| --- | --- |
| 首页 24 区 | 全部建成，按表格、编辑式列表、档案网格、规则专区、嵌入计算器、时间表、日志等不同形式呈现；保留全站搜索 |
| 品牌详情页（20） | 定位与介绍、基础资料、优势、限制、适合与不适合、系统矩阵、订阅与设备条件、套餐、优惠条件、年度成本表、购买前注意、付款退款服务、测试记录、服务入口、品牌问答、来源与日期 |
| 编辑推荐顺序 | 按新指定调整（唯兔 13、灵猫 14、闪跃 15），档案编号保持不变 |
| 匹配系统 | 新增订阅需求、IEPL/IPLC 线路偏好、多设备用途、“可能存在的限制”；排序不再使用编辑顺序 |
| 对比 | 2–4 家；18 个对比项；价格/流量排序与三项筛选；窄屏改为逐项卡片 |
| 年度成本 | `/tools/annual-cost/`：月/季/半年/年/两年/三年/流量包、用量过滤、年预算、每 GB、首单优惠 |
| 客观排序 | `/rankings/`：成本、入门价、单价、流量、客户端兼容、测试证据 |
| 研究中心 | 40 篇（原 20 篇保留，新增 20 篇），分 5 个方向 |
| FAQ | `/faq/` 62 条，8 组；品牌类答案由档案数据生成 |
| 可信度页面 | 新增作者与内容制作、编辑推荐原则、测试方法、资料来源、更新日志；原有关于、商业合作、纠错、隐私保留 |
| 测试接入 | `imports/tests/*.json` 手动录入，新增丢包率与样本数字段 |
| 域名与 SEO | Canonical、OG 默认使用 `https://jichang007.blog`；索引开关仍默认关闭 |
| 字体与移动端 | 按指定字体栈；标题 600–700；正文 16px；移动端内容文字调整到 15px 以上 |

## 三、新增页面

`/rankings/`、`/tools/annual-cost/`、`/author/`、`/selection-criteria/`、`/testing-method/`、`/sources/`、`/changelog/`，以及 20 篇研究文章。

## 四、内容数量

| 项目 | 数量 |
| --- | --- |
| HTML 页面 | 133（模拟正式模式可索引 130） |
| 品牌档案 | 20 |
| 套餐 | 152 |
| 测试记录 | 21（图片 6 张） |
| 研究文章 | 40（正文汉字约 1010–1280，不含标点） |
| 情报 | 3 |

### 30 个选题对应关系

| # | slug | # | slug | # | slug |
| --- | --- | --- | --- | --- | --- |
| 1 | choose-for-2027 | 11 | data-pack-vs-monthly | 21 | subscription-conditions |
| 2 | budget-tiers-2027 | 12 | before-yearly-plan | 22 | os-compatibility |
| 3 | first-purchase-checklist | 13 | read-speed-report | 23 | device-limits |
| 4 | long-term-suitability | 14 | latency-not-speed | 24 | service-by-client-need |
| 5 | evaluation-method | 15 | ranking-by-time-of-day | 25 | price-vs-quality |
| 6 | match-brand-to-needs | 16 | dedicated-vs-normal-line | 26 | coupon-real-cost |
| 7 | monthly-vs-yearly | 17 | packet-loss-and-stability | 27 | after-sales-and-long-term-cost |
| 8 | who-needs-100gb | 18 | single-test-limits | 28 | common-buying-mistakes |
| 9 | is-300gb-necessary | 19 | multi-device-plans | 29 | annual-budget-plan |
| 10 | value-calculation | 20 | official-vs-third-party-client | 30 | choose-through-007 |

已有文章覆盖的选题沿用原文（标题措辞与清单略有差异），没有另写重复稿。新增 20 篇由两个子任务撰写；品牌数值引用经抽查，未逐条全部复核。

## 五、关键词映射

唯一主攻词“机场推荐 2027”只归首页。完整映射见 `docs/KEYWORD-MAP.md`。

| URL | 调整 |
| --- | --- |
| `/` | Title、H1、Description 改为指令建议文案 |
| `/faq/` | 不再以“梯子推荐”等同义词为目标，改为常见问题库 |
| `/clients/*` | 由“某客户端机场推荐”改为兼容性与导入知识 |
| `/protocols/*` | 改为协议说明 |
| `/recommendations/*` | 保留原有细分意图 |

## 六、测试结果

- `npm run verify` 通过：内容检查（3 条价格警告）、ESLint、astro check 0 错误、20 个单元测试、构建、SEO 审计 0 错误 0 提示（重复 Title/Description/H1、Canonical、链接与锚点、图片、结构化数据、sitemap）。
- 响应式：320/375/390/768/1024/1280/1440/1920 对 132 个页面脚本检查，无页面横向溢出和表格裁切；唯一命中项是对比页仅供读屏的隐藏标题。之后只做了首页标题换行、搜索按钮与灵动云系统字段的小改动。
- 浏览器交互：年度成本（含优惠码）、匹配（订阅条件）、客观排序切换、窄屏对比正常，抽查页面无控制台错误。
- Lighthouse（本机无头浏览器，非线上）：

| 页面 | 移动性能 | 桌面性能 | 可访问性 | SEO |
| --- | --- | --- | --- | --- |
| 首页 | 89 | 100 | 100 | 100 |
| 品牌页（灵动云） | 86 | 100 | 100 | 100 |
| 对比 | 99 | 100 | 100 | 100 |
| 年度成本 | 92 | 100 | 100 | 100 |
| FAQ | 91 | 100 | 100 | 100 |

移动端有 4 个页面低于 95。LCP 0.2–1.3 秒，CLS ≤0.002；主要耗时为样式布局计算。INP 未测。

## 七、仍缺少的真实资料

1. 自营或关联品牌清单（填入 `src/data/relations.ts` 后页面自动披露）。目前只披露推广返利。
2. 真实作者信息。现署名“机场007编辑部”，并写明制作中使用 AI 辅助，请确认措辞。
3. 联系邮箱（缺失时联系页 noindex，纠错渠道实际不可用）。
4. Bing 站长验证码、IndexNow 密钥。
5. 丢包率：现有记录没有。上传下载仅部分单节点记录有。
6. 浪网 22:00–23:00 节点图。另有 13 个品牌没有站长提供的测试记录：微风网络、大佬云、无忧连接、Firefly、全球云、唯兔云、灵猫网络、闪跃、跨界云、Sogo云、U1S1、光速云、星岛梦。
7. 灵动云系统支持（Windows、macOS、Android、iOS）取自资料正文段落，已人工录入。
8. 资料目录中另有 3 张较早的灵动云图片，尚未复核隐私信息，未导入。
9. 品牌 LOGO。
10. 资料冲突：梯子云节点分布、飞猫云节点数、大佬云韩国节点、唯兔云节点结构；微风御风与灵猫年付折扣异常。
11. 节点整理图带有 `jichangjiedian.blog` 字样。本指令要求不做站群互链，页面没有链接到该站，但图片水印会让两站产生关联，请决定是否更换。

## 八、未实现

- 时段趋势图：没有品牌拥有多个时段记录。
- 按实测速度的客观排名：现有数据不可比，刻意不做。
- 部署、正式收录、IndexNow 实际提交。

## 九、后续建议

按优先级：补联系邮箱与品牌关系声明；同一品牌补测多个时段（含晚高峰与丢包）；部署后先保持 `ALLOW_INDEXING=false` 复核，再开放并提交 sitemap；上线后按搜索数据合并表现弱且主题相近的文章（客户端兼容类较密集）。

## 十、实际修改文件（与升级前快照比较）

### 新增文件（40）

- `imports/tests/_template.json`
- `scripts/import-airports/manual.ts`
- `src/components/AnnualCost.tsx`
- `src/components/CostTable.astro`
- `src/components/Disclosure.astro`
- `src/components/Rankings.tsx`
- `src/content/articles/annual-budget-plan.md`
- `src/content/articles/before-yearly-plan.md`
- `src/content/articles/budget-tiers-2027.md`
- `src/content/articles/choose-through-007.md`
- `src/content/articles/common-buying-mistakes.md`
- `src/content/articles/coupon-real-cost.md`
- `src/content/articles/data-pack-vs-monthly.md`
- `src/content/articles/device-limits.md`
- `src/content/articles/is-300gb-necessary.md`
- `src/content/articles/long-term-suitability.md`
- `src/content/articles/match-brand-to-needs.md`
- `src/content/articles/multi-device-plans.md`
- `src/content/articles/official-vs-third-party-client.md`
- `src/content/articles/os-compatibility.md`
- `src/content/articles/packet-loss-and-stability.md`
- `src/content/articles/ranking-by-time-of-day.md`
- `src/content/articles/service-by-client-need.md`
- `src/content/articles/single-test-limits.md`
- `src/content/articles/subscription-conditions.md`
- `src/content/articles/who-needs-100gb.md`
- `src/data/changelog.ts`
- `src/data/relations.ts`
- `src/data/research.ts`
- `src/lib/brand.ts`
- `src/lib/cost.ts`
- `src/lib/rank.ts`
- `src/pages/author.astro`
- `src/pages/changelog.astro`
- `src/pages/rankings.astro`
- `src/pages/selection-criteria.astro`
- `src/pages/sources.astro`
- `src/pages/testing-method.astro`
- `src/pages/tools/annual-cost.astro`
- `tests/cost.test.ts`

### 修改文件（93）

- `.env.example`
- `astro.config.mjs`
- `docs/KEYWORD-MAP.md`
- `docs/SEO-AUDIT.md`
- `docs/seo-keyword-map.md`
- `imports/overrides.json`
- `scripts/import-airports/index.ts`
- `scripts/import-airports/parser.ts`
- `scripts/seo-audit/index.ts`
- `src/components/BrandTile.astro`
- `src/components/Compare.tsx`
- `src/components/Finder.tsx`
- `src/content.config.ts`
- `src/content/airports/breezenet.json`
- `src/content/airports/civet.json`
- `src/content/airports/dalaoyun.json`
- `src/content/airports/firefly.json`
- `src/content/airports/flashleap.json`
- `src/content/airports/flycat.json`
- `src/content/airports/flyv.json`
- `src/content/airports/invisible.json`
- `src/content/airports/kuajie.json`
- `src/content/airports/laddercloud.json`
- `src/content/airports/lightspeed.json`
- `src/content/airports/lingdongyun.json`
- `src/content/airports/onlyrabbit.json`
- `src/content/airports/quanqiuyun.json`
- `src/content/airports/sogoyun.json`
- `src/content/airports/stardream.json`
- `src/content/airports/twilight.json`
- `src/content/airports/u1s1.json`
- `src/content/airports/wavenet.json`
- `src/content/airports/worryfree.json`
- `src/content/articles/after-sales-and-long-term-cost.md`
- `src/content/articles/choose-for-2027.md`
- `src/content/articles/clash-user-guide.md`
- `src/content/articles/dedicated-vs-normal-line.md`
- `src/content/articles/evaluation-method.md`
- `src/content/articles/first-purchase-checklist.md`
- `src/content/articles/latency-not-speed.md`
- `src/content/articles/monthly-vs-yearly.md`
- `src/content/articles/price-vs-quality.md`
- `src/content/articles/read-speed-report.md`
- `src/content/articles/reality-use-cases.md`
- `src/content/articles/refund-check.md`
- `src/content/articles/shadowrocket-user-guide.md`
- `src/content/articles/shadowsocks-vs-vless.md`
- `src/content/articles/stable-vs-cheap.md`
- `src/content/articles/ten-questions-before-buying.md`
- `src/content/articles/traffic-100-300-500.md`
- `src/content/articles/traffic-by-scenario.md`
- `src/content/articles/v2rayn-user-guide.md`
- `src/content/articles/value-calculation.md`
- `src/data/benchmarks/breezenet-vendor-speed-20260719.json`
- `src/data/benchmarks/civet-vendor-speed-20260719.json`
- `src/data/benchmarks/dalaoyun-vendor-speed-20260923.json`
- `src/data/benchmarks/firefly-vendor-speed-20260716.json`
- `src/data/benchmarks/flashleap-vendor-speed-20260718.json`
- `src/data/benchmarks/flycat-latency-20261130.json`
- `src/data/benchmarks/flyv-latency-20261130.json`
- `src/data/benchmarks/flyv-webmaster-20261110.json`
- `src/data/benchmarks/invisible-latency-20261130.json`
- `src/data/benchmarks/invisible-webmaster-20261110.json`
- `src/data/benchmarks/kuajie-vendor-speed-20260719.json`
- `src/data/benchmarks/laddercloud-latency-20261130.json`
- `src/data/benchmarks/lingdongyun-connectivity-20261130.json`
- `src/data/benchmarks/lingdongyun-evening-20261028.json`
- `src/data/benchmarks/lingdongyun-latency-20261129.json`
- `src/data/benchmarks/lingdongyun-webmaster-20261110.json`
- `src/data/benchmarks/onlyrabbit-vendor-speed-20260502.json`
- `src/data/benchmarks/twilight-latency-20261130.json`
- `src/data/benchmarks/u1s1-vendor-speed-20260404.json`
- `src/data/benchmarks/wavenet-webmaster-20261110.json`
- `src/data/benchmarks/worryfree-vendor-speed-20260718.json`
- `src/data/faq.ts`
- `src/data/keywords.ts`
- `src/data/rankings/editorial.json`
- `src/data/tools.ts`
- `src/lib/match.ts`
- `src/lib/site.ts`
- `src/lib/types.ts`
- `src/pages/404.astro`
- `src/pages/airports/[slug].astro`
- `src/pages/articles/index.astro`
- `src/pages/compare.astro`
- `src/pages/faq.astro`
- `src/pages/finder.astro`
- `src/pages/index.astro`
- `src/pages/methodology.astro`
- `src/pages/reports/[slug].astro`
- `src/pages/tools/ip-check.astro`
- `src/styles/global.css`
- `tests/match.test.ts`

### 删除文件（0）


另有 `docs/`、本报告等文档在快照之后更新。
