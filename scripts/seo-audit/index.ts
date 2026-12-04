// 构建产物 SEO 审计。分别构建“预览模式”和“模拟正式模式”两份产物后逐一检查。
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse } from 'node-html-parser';
import { KEYWORDS } from '../../src/data/keywords.ts';

const root = process.cwd();
const FAKE = 'https://audit.invalid';

function build(outDir: string, env: Record<string, string>) {
  execSync('npx astro build', { stdio: 'pipe', env: { ...process.env, OUT_DIR: outDir, ...env } });
}
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
}

interface Page { path: string; title: string; description: string; robots: string; canonical: string | null; textLength: number; h1: string[]; ids: Set<string>; links: string[] }

const errors: string[] = [];
const warnings: string[] = [];

function inspect(dir: string, mode: 'preview' | 'production') {
  const base = join(root, dir);
  const files = walk(base);
  const pages: Page[] = [];
  const fail = (path: string, message: string) => errors.push(`[${mode}] ${path} ${message}`);
  for (const file of files.filter((f) => f.endsWith('.html'))) {
    const rel = relative(base, file).split(sep).join('/');
    const path = rel === '404.html' ? '/404/' : `/${rel.replace(/index\.html$/, '')}`;
    const html = readFileSync(file, 'utf8');
    const doc = parse(html);
    const meta = (name: string) => doc.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? '';
    const main = doc.querySelector('main');
    const levels = (main?.querySelectorAll('h1,h2,h3,h4') ?? []).map((h) => Number(h.tagName[1]));
    for (const img of doc.querySelectorAll('img')) {
      if (!img.getAttribute('alt')) fail(path, '图片缺少 alt');
      if (!img.getAttribute('width') || !img.getAttribute('height')) fail(path, '图片缺少宽高');
      const src = img.getAttribute('src') ?? '';
      if (src.startsWith('/') && !existsSync(join(base, src))) fail(path, `图片不存在 ${src}`);
    }
    for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try { JSON.parse(script.textContent); } catch { fail(path, 'JSON-LD 无法解析'); }
      if (/AggregateRating|"Review"|ratingValue/.test(script.textContent)) fail(path, '包含评分类结构化数据');
    }
    if (html.includes('�')) fail(path, '含乱码字符');
    if (/>\s*(undefined|NaN|null)\s*</.test(html) || /¥(NaN|undefined)/.test(html)) fail(path, '页面出现 undefined / NaN / null');
    for (let i = 1; i < levels.length; i++) if (levels[i]! - levels[i - 1]! > 1) { warnings.push(`[${mode}] ${path} 标题层级跳跃 h${levels[i - 1]}→h${levels[i]}`); break; }
    pages.push({
      path, title: doc.querySelector('title')?.textContent ?? '', description: meta('description'), robots: meta('robots'),
      canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      textLength: (main?.textContent ?? '').replace(/\s+/g, '').length,
      h1: doc.querySelectorAll('h1').map((h) => h.textContent.trim()),
      ids: new Set(doc.querySelectorAll('[id]').map((e) => e.getAttribute('id')!)),
      links: doc.querySelectorAll('a[href]').map((a) => a.getAttribute('href')!),
    });
  }

  const byPath = new Map(pages.map((p) => [p.path, p]));
  const dup = (label: string, pick: (p: Page) => string) => {
    const seen = new Map<string, string>();
    for (const p of pages) { const v = pick(p); if (seen.has(v)) fail(p.path, `${label}与 ${seen.get(v)} 重复：${v}`); else seen.set(v, p.path); }
  };
  dup('Title ', (p) => p.title);
  dup('Description ', (p) => p.description);
  dup('H1 ', (p) => p.h1[0] ?? p.path);

  for (const p of pages) {
    if (!p.title) fail(p.path, '缺少 Title');
    if (!p.description) fail(p.path, '缺少 Description');
    if (p.h1.length !== 1) fail(p.path, `H1 数量为 ${p.h1.length}`);
    const noindex = p.robots.includes('noindex');
    if (mode === 'preview') {
      if (!noindex) fail(p.path, '预览模式页面未 noindex');
      if (p.canonical) fail(p.path, '预览模式不应输出 canonical');
    } else if (!noindex) {
      if (p.canonical !== FAKE + encodeURI(p.path)) fail(p.path, `canonical 错误：${p.canonical}`);
      if (p.textLength < 300) fail(p.path, `可索引页面正文过少（${p.textLength} 字符）`);
    }
    for (const href of p.links) {
      if (/^(https?:|mailto:)/.test(href)) continue;
      const [pathAndQuery, hash] = href.split('#') as [string, string?];
      const target = pathAndQuery.split('?')[0] || p.path;
      const asset = !target.endsWith('/') && existsSync(join(base, target));
      const found = byPath.get(target);
      if (!found && !asset) fail(p.path, `无效内部链接 ${href}`);
      else if (hash && found && !found.ids.has(hash)) fail(p.path, `锚点不存在 ${href}`);
    }
  }
  for (const k of KEYWORDS) if (!byPath.has(k.url)) fail(k.url, '关键词映射的 URL 未生成');

  const robots = readFileSync(join(base, 'robots.txt'), 'utf8');
  const sitemapFile = join(base, 'sitemap.xml');
  if (mode === 'preview') {
    if (!/Disallow: \/\n/.test(robots)) fail('/robots.txt', '预览模式应禁止抓取');
    if (existsSync(sitemapFile)) fail('/sitemap.xml', '预览模式不应生成');
  } else {
    if (!robots.includes(`Sitemap: ${FAKE}/sitemap.xml`)) fail('/robots.txt', '缺少 Sitemap 声明');
    if (!existsSync(sitemapFile)) fail('/sitemap.xml', '未生成');
    else {
      const locs = [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(FAKE, ''));
      const expected = pages.filter((p) => !p.robots.includes('noindex')).map((p) => p.path);
      if (new Set(locs).size !== locs.length) fail('/sitemap.xml', '存在重复 URL');
      for (const u of expected) if (!locs.includes(u)) fail('/sitemap.xml', `缺少 ${u}`);
      for (const u of locs) if (!expected.includes(u)) fail('/sitemap.xml', `包含不应收录的 ${u}`);
    }
    for (const must of ['/404/', '/search/', '/contact/']) if (byPath.get(must) && !byPath.get(must)!.robots.includes('noindex')) fail(must, '应为 noindex');
  }
  return pages;
}

// 关键词冲突：主词唯一、次级词不跨页、其他页面 Title 不以某主词开头
const owner = new Map<string, string>();
for (const k of KEYWORDS) for (const word of [k.primary, ...k.secondary]) {
  const key = word.toLowerCase();
  if (owner.has(key)) errors.push(`关键词“${word}”同时归属 ${owner.get(key)} 与 ${k.url}`);
  owner.set(key, k.url);
}
const home = KEYWORDS.find((k) => k.url === '/')!;

build('dist-audit', { SITE_URL: '', ALLOW_INDEXING: 'false' });
inspect('dist-audit', 'preview');
build('dist-audit', { SITE_URL: FAKE, ALLOW_INDEXING: 'true' });
const pages = inspect('dist-audit', 'production');

const compact = (s: string) => s.replace(/\s/g, '');
for (const p of pages) if (p.path !== '/' && [home.primary, ...home.secondary].some((w) => w !== '机场007' && compact(p.title).startsWith(compact(w)))) errors.push(` 的 Title 以主攻词开头`);
for (const p of pages) for (const k of KEYWORDS) {
  if (p.path !== k.url && !p.path.startsWith(k.url === '/' ? '/__none__' : k.url) && p.title.toLowerCase().startsWith(k.primary.toLowerCase())) errors.push(`${p.path} 的 Title 以主词“${k.primary}”开头，与 ${k.url} 冲突`);
}

const indexable = pages.filter((p) => !p.robots.includes('noindex'));
const report = [
  '# SEO 审计结果（自动生成）', '',
  `生成时间：${new Date().toISOString()}`, '',
  '检查对象：本地构建产物。分别以“预览模式（无 SITE_URL）”与“模拟正式模式（SITE_URL=https://audit.invalid）”构建。模拟域名仅用于检查，不是正式域名。', '',
  `- HTML 页面：${pages.length}`, `- 模拟正式模式下可索引页面：${indexable.length}`, `- 覆盖关键词：${owner.size}`,
  `- 错误：${errors.length}`, `- 提示：${warnings.length}`, '',
  '## 检查项', '', 'Title / Description / H1 唯一性与数量、Canonical、robots、sitemap 与可索引页面一致性、内部链接与锚点、图片存在性及 alt/宽高、JSON-LD 可解析且无评分类数据、可索引页面最低正文长度、乱码与 undefined/NaN、关键词归属冲突。', '',
  '## 错误', '', errors.length ? errors.map((e) => `- ${e}`).join('\n') : '无', '',
  '## 提示', '', warnings.length ? [...new Set(warnings)].map((e) => `- ${e}`).join('\n') : '无', '',
  '## 未在本地验证', '', '- Bing / Google 实际收录与排名、搜索富摘要展示', '- 正式域名下的 Canonical、IndexNow 提交与站长平台验证', '',
].join('\n');
mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs/SEO-AUDIT.md'), report);
console.log(`页面 ${pages.length}，可索引 ${indexable.length}，错误 ${errors.length}，提示 ${warnings.length}`);
if (errors.length) { console.error(errors.slice(0, 60).join('\n')); process.exit(1); }
if (warnings.length) console.warn([...new Set(warnings)].slice(0, 20).join('\n'));
