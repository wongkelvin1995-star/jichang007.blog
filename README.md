# 机场007（Airport 007）

Astro 静态站：品牌档案、套餐价格、节点实测档案、规则匹配工具、网络工具箱与知识文章。

## 本地运行

需要 Node.js ≥ 22.23.4。

```powershell
npm install
```

```powershell
npm run dev
```

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 构建到 `dist/` |
| `npm run preview` | 预览构建产物 |
| `npm run import:benchmarks` | 测试图片转 WebP 并记录尺寸 |
| `npm run import:airports` | 品牌 MD → 结构化数据（会覆盖生成目录中的 JSON） |
| `npm run docs:keywords` | 生成关键词映射文档 |
| `npm run verify` | 内容检查、ESLint、Astro/TS 检查、单元测试、构建、SEO 审计 |
| `npm run indexnow` | IndexNow 演练；加 `-- --submit` 才提交 |

## 目录

- `imports/` 原始资料（品牌 MD、测试图片、人工维护的 `overrides.json`）
- `src/content/airports/`、`src/data/benchmarks/` **自动生成，请勿手改**
- `src/content/{articles,intelligence,protocols,clients,guides}/` 手写内容
- `src/data/keywords.ts` 关键词、Title、Description、H1 的唯一来源
- `src/data/rankings/editorial.json` 编辑推荐顺序（由 `overrides.json` 的 rank 生成）

## 索引开关

默认全站 `noindex`、robots 全禁、不输出 Canonical 与 sitemap。只有同时设置 `SITE_URL` 与 `ALLOW_INDEXING=true` 才开放。见 `.env.example` 与 `docs/DEPLOYMENT-GUIDE.md`。
