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
// 正式域名默认值；是否开放索引仍由 ALLOW_INDEXING 单独控制
process.env.SITE_URL ??= 'https://jichang007.blog';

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
