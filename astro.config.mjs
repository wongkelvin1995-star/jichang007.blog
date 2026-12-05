// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { seoArtifacts } from './scripts/seo-audit/integration.mjs';

// .env 与系统环境变量统一合并到 process.env，供构建期代码读取（见 src/lib/site.ts）。
const fileEnv = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
for (const [key, value] of Object.entries(fileEnv)) process.env[key] ??= value;
// 正式域名默认值。正式站默认开放收录（生成 sitemap.xml）；Cloudflare 的非 main 分支预览默认不收录。
// 显式设置 ALLOW_INDEXING 时以环境变量为准。
process.env.SITE_URL ??= 'https://jichang007.blog';
const branch = process.env.CF_PAGES_BRANCH ?? process.env.WORKERS_CI_BRANCH;
process.env.ALLOW_INDEXING ??= branch && branch !== 'main' ? 'false' : 'true';

const siteUrl = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl || undefined,
  output: 'static',
  trailingSlash: 'always',
  outDir: process.env.OUT_DIR || 'dist',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [react(), mdx(), seoArtifacts({ siteUrl })],
  vite: { plugins: [tailwindcss()] },
});
