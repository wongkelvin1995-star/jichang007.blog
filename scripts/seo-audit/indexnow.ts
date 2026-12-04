// 仅在正式部署成功后运行：对比本次构建与上次已提交状态，只提交新增 / 变化 / 删除的 URL。
// 默认演练（不发请求）；加 --submit 才真正提交。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { diffHashes } from './diff.ts';

const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '');
const key = process.env.INDEXNOW_KEY ?? '';
const submit = process.argv.includes('--submit');
if (!siteUrl || !key) { console.error('需要环境变量 SITE_URL 与 INDEXNOW_KEY。'); process.exit(1); }
if (!existsSync('dist/page-hashes.json')) { console.error('缺少 dist/page-hashes.json：请先用 SITE_URL 与 ALLOW_INDEXING=true 构建。'); process.exit(1); }

const statePath = '.indexnow/state.json';
const current = JSON.parse(readFileSync('dist/page-hashes.json', 'utf8')) as Record<string, string>;
const previous = existsSync(statePath) ? (JSON.parse(readFileSync(statePath, 'utf8')) as Record<string, string>) : {};
const changed = diffHashes(previous, current);
if (!changed.length) { console.log('没有变化的 URL，不提交。'); process.exit(0); }
const urlList = changed.map((p) => siteUrl + p);
console.log(`${submit ? '提交' : '演练'} ${urlList.length} 个 URL：\n${urlList.join('\n')}`);
if (!submit) process.exit(0);

// 先确认线上密钥文件可访问，避免对尚未部署成功的站点提交
const probe = await fetch(`${siteUrl}/${key}.txt`);
if (!probe.ok || (await probe.text()).trim() !== key) { console.error('线上密钥文件不可用，部署可能未完成，已中止。'); process.exit(1); }
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(siteUrl).host, key, keyLocation: `${siteUrl}/${key}.txt`, urlList: urlList.slice(0, 10000) }),
});
if (res.status !== 200 && res.status !== 202) { console.error(`提交失败：HTTP ${res.status}`); process.exit(1); }
mkdirSync('.indexnow', { recursive: true });
writeFileSync(statePath, JSON.stringify(current, null, 2));
console.log(`提交成功（HTTP ${res.status}）。请将 ${statePath} 纳入版本管理或缓存。`);
