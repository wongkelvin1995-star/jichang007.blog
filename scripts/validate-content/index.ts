// 内容一致性检查（Schema 本身由 astro check / build 校验）
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Airport, Benchmark } from '../../src/lib/types.ts';

const root = process.cwd();
const readDir = <T>(dir: string) => readdirSync(join(root, dir)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(root, dir, f), 'utf8')) as T);
const errors: string[] = [];
const warnings: string[] = [];
const airports = readDir<Airport>('src/content/airports');
const benchmarks = readDir<Benchmark>('src/data/benchmarks');
const order = (JSON.parse(readFileSync(join(root, 'src/data/rankings/editorial.json'), 'utf8')) as { order: string[] }).order;

const unique = (label: string, values: string[]) => { const seen = new Set<string>(); for (const v of values) { if (seen.has(v)) errors.push(`${label}重复：${v}`); seen.add(v); } };
unique('品牌 slug', airports.map((a) => a.slug));
unique('品牌 ID', airports.map((a) => a.id));
unique('品牌名称', airports.map((a) => a.nameZh));
unique('测试记录 slug', benchmarks.map((b) => b.slug));

for (const a of airports) {
  if (!order.includes(a.slug)) errors.push(`${a.nameZh} 不在编辑排序中`);
  if (a.status !== 'published') continue;
  if (!a.verifiedAt) errors.push(`${a.nameZh} 缺少核查日期`);
  if (!a.affiliateUrl && !a.officialUrl) errors.push(`${a.nameZh} 缺少官方或推广链接`);
  if (!a.protocols.length) errors.push(`${a.nameZh} 缺少协议`);
  for (const p of a.plans) {
    const v = p.prices;
    if (!Object.keys(v).length) errors.push(`${a.nameZh}/${p.name} 没有价格`);
    if (v.month && v.year && v.year > v.month * 12) errors.push(`${a.nameZh}/${p.name} 年付高于 12 个月付`);
    if (v.month && v.year && v.year < v.month * 12 * 0.7) warnings.push(`${a.nameZh}/${p.name} 年付折扣超过 3 折幅度，请向站长复核`);
  }
}

for (const b of benchmarks) {
  if (!airports.some((a) => a.slug === b.airport && a.status === 'published')) errors.push(`${b.slug} 关联的品牌未发布`);
  if (b.image && !existsSync(join(root, 'public', b.image.src))) errors.push(`${b.slug} 图片缺失：${b.image.src}`);
  if (b.type !== 'latency') continue;
  const { total, responded, avg } = b.summary;
  const nodes = b.regions.reduce((n, r) => n + r.nodes, 0);
  const ok = b.regions.reduce((n, r) => n + (r.responded ?? 0), 0);
  if (nodes !== total) errors.push(`${b.slug} 地区节点合计 ${nodes} ≠ 总数 ${total}`);
  if (ok !== responded) errors.push(`${b.slug} 地区响应合计 ${ok} ≠ 响应数 ${responded}`);
  const weighted = b.regions.reduce((n, r) => n + (r.avg ?? 0) * (r.responded ?? 0), 0) / ok;
  if (avg === null || Math.abs(weighted - avg) > 0.15) errors.push(`${b.slug} 加权均值 ${weighted.toFixed(2)} 与记录 ${avg} 不符`);
  if (b.nodes.length) {
    for (const r of b.regions) {
      const list = b.nodes.filter((n) => n.region === r.region && n.ms !== null).map((n) => n.ms!);
      const mean = list.reduce((x, y) => x + y, 0) / list.length;
      if (list.length !== r.responded || Math.abs(mean - r.avg!) > 0.06 || Math.min(...list) !== r.min || Math.max(...list) !== r.max) errors.push(`${b.slug} ${r.region} 逐节点读数与地区统计不一致`);
    }
  }
}

// 敏感信息扫描：发布数据中不得出现订阅链接、邮箱或 IPv4 地址
for (const item of [...airports, ...benchmarks]) {
  const text = JSON.stringify(item);
  if (/\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(text)) errors.push(`${item.slug} 含疑似 IP 地址`);
  if (/(ss|vmess|vless|trojan):\/\/|\/api\/v1\/client\/subscribe|token=/i.test(text)) errors.push(`${item.slug} 含疑似订阅链接或令牌`);
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) errors.push(`${item.slug} 含邮箱地址`);
  if (text.includes('�')) errors.push(`${item.slug} 含乱码字符`);
}

for (const w of warnings) console.warn(`警告：${w}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`内容检查通过：品牌 ${airports.length}，测试记录 ${benchmarks.length}，警告 ${warnings.length}`);
