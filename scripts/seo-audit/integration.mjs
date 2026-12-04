// @ts-check
// 构建完成后扫描 dist：只有未标记 noindex 的页面进入 sitemap.xml，
// 同时输出 page-hashes.json 供 IndexNow 判断页面是否真的变化。
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @param {string} dir @returns {Promise<string[]>} */
async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name === 'index.html') out.push(full);
  }
  return out;
}

const escapeXml = (/** @type {string} */ s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** @param {{ siteUrl: string }} options @returns {import('astro').AstroIntegration} */
export function seoArtifacts({ siteUrl }) {
  return {
    name: 'airport007:seo-artifacts',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const urls = [];
        /** @type {Record<string,string>} */
        const hashes = {};
        for (const file of (await htmlFiles(root)).sort()) {
          const html = await readFile(file, 'utf8');
          if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
          const rel = relative(root, file).split(sep).slice(0, -1).join('/');
          const path = rel ? `/${rel}/` : '/';
          const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? html;
          const stable = main.replace(/\/_astro\/[^"' )]+/g, '/_astro/x').replace(/\suid="[^"]*"/g, '');
          hashes[path] = createHash('sha256').update(stable).digest('hex').slice(0, 20);
          const lastmod = /<meta property="article:modified_time" content="([^"]+)"/.exec(html)?.[1];
          urls.push({ path, lastmod });
        }
        if (!siteUrl || urls.length === 0) {
          logger.info('未配置 SITE_URL 或未开放索引：不生成 sitemap.xml。');
          return;
        }
        const body = urls
          .map((u) => `<url><loc>${escapeXml(siteUrl + u.path)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
          .join('\n');
        await writeFile(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
        await writeFile(join(root, 'page-hashes.json'), JSON.stringify(hashes, null, 2));
        logger.info(`sitemap.xml：${urls.length} 个可索引页面`);
      },
    },
  };
}
