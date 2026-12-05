# 部署指南（GitHub + Cloudflare Pages）

以下步骤尚未实际执行过。

## 1. 推送到 GitHub

本地提交后推送到你的仓库。`imports/` 内含推广链接与原始资料，建议使用**私有仓库**。

## 2. 创建 Pages 项目

- 构建命令：`npm run build`
- 输出目录：`dist`
- 环境变量：`NODE_VERSION=22.23.4`

## 3. 环境变量

| 变量 | Production | Preview |
| --- | --- | --- |
| `SITE_URL` | `https://jichang007.blog`（代码已设为默认值） | 留空 |
| `ALLOW_INDEXING` | 不设置即开放收录；设 `false` 关闭 | 非 main 分支默认关闭 |
| `BING_SITE_VERIFICATION` | 可选 | — |
| `GOOGLE_SITE_VERIFICATION` | 可选 | — |
| `INDEXNOW_KEY` | 8–128 位字母数字 | — |
| `PUBLIC_CONTACT_EMAIL` | 对外邮箱 | — |
| `PUBLIC_IP_API` | 可选 | — |

`*.pages.dev` 默认域名在生产环境也会提供同样内容；绑定正式域名后建议在 Cloudflare 将其重定向到正式域名。

## 4. 上线前清单

- [x] 大佬云、梯子云、飞猫云节点情况：站长确认以品牌资料为准（2026-12-05）
- [ ] 确认是否存在自有品牌，如有须在品牌页与编辑政策中披露
- [ ] 复核年付折扣异常的套餐（微风御风、灵猫 Small / Big）
- [ ] 填写联系邮箱
- [ ] 抽查品牌价格与优惠码
- [ ] `npm run verify` 通过

## 5. 上线后

1. 访问 `/robots.txt`、`/sitemap.xml`、首页源码中的 canonical。
2. 访问 `/tools/ip-check/` 确认同源 `/cdn-cgi/trace` 可用。
3. 在 Bing Webmaster Tools 与 Google Search Console 验证并提交 sitemap。如用文件验证，把验证文件放入 `public/`。
4. IndexNow：在 GitHub 设置变量 `SITE_URL`、密钥 `INDEXNOW_KEY`，部署成功后手动触发 `indexnow` 工作流。脚本先检查线上密钥文件，只提交新增、变化、删除的 URL。首次运行会提交全部 URL。状态保存在 Actions 缓存中，缓存被清除后会再次全量提交。

## 说明

关键词排名与收录结果无法由代码保证，需要持续的内容更新与外部信号。
