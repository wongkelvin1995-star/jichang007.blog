// 用法：npm run import:airports
// 读取 imports/airport-md/*.md → src/content/airports、src/data/benchmarks、src/data/rankings
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseAirport, parseBenchmarks, splitBrands, type Override } from './parser.ts';
import { normalizeManual, type ManualRecord } from './manual.ts';
import type { Airport, Benchmark, NodeReading } from '../../src/lib/types.ts';

const root = process.cwd();
const readJson = <T>(path: string, fallback: T): T => (existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : fallback);
const overrides = readJson<Record<string, Override>>(join(root, 'imports/overrides.json'), {});
const images = readJson<Record<string, NonNullable<Benchmark['image']>>>(join(root, 'imports/image-manifest.json'), {});
const readings = readJson<Record<string, Record<string, (number | null)[]>>>(join(root, 'imports/benchmark-images/node-readings.json'), {});

const airports = new Map<string, { airport: Airport; rank: number; benchmarks: Benchmark[] }>();
const warnings: string[] = [];
const dir = join(root, 'imports/airport-md');
// 含“更新日期”的汇总库优先；同名品牌只保留第一次出现的记录
const files = readdirSync(dir).filter((f) => f.endsWith('.md'))
  .map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') }))
  .sort((a, b) => Number(b.text.includes('更新日期')) - Number(a.text.includes('更新日期')));

for (const file of files) {
  const verifiedAt = /更新日期：(\d{4}-\d{2}-\d{2})/.exec(file.text)?.[1] ?? '';
  for (const block of splitBrands(file.text)) {
    const { airport, rank, tests } = parseAirport(block, overrides, verifiedAt, `站长提供的品牌资料（${file.name}）`);
    if (airports.has(airport.nameZh)) { warnings.push(`重复品牌已忽略：${airport.nameZh}（${file.name}）`); continue; }
    const benchmarks = parseBenchmarks(tests, airport);
    for (const b of benchmarks) {
      b.image = images[b.slug] ?? (b.type === 'latency' ? (images[airport.slug] ?? null) : null);
      if (b.type !== 'latency') continue;
      const perNode = readings[b.slug];
      if (perNode) b.nodes = Object.entries(perNode).flatMap(([region, list]): NodeReading[] => list.map((ms, i) => ({ region, name: `${region}${String(i + 1).padStart(2, '0')}`, ms })));
    }
    airports.set(airport.nameZh, { airport, rank, benchmarks });
  }
}

const sorted = [...airports.values()].sort((a, b) => a.rank - b.rank);
const ranks = new Set<number>();
const slugs = new Set<string>();
for (const { airport, rank } of sorted) {
  if (ranks.has(rank) || slugs.has(airport.slug)) throw new Error(`排序或 slug 重复：${airport.nameZh}`);
  ranks.add(rank); slugs.add(airport.slug);
  if (!airport.plans.length) warnings.push(`${airport.nameZh}：没有解析到套餐`);
}

function emit(folder: string, items: { slug: string }[]) {
  const target = join(root, folder);
  mkdirSync(target, { recursive: true });
  for (const f of readdirSync(target)) if (f.endsWith('.json')) rmSync(join(target, f));
  for (const item of items) writeFileSync(join(target, `${item.slug}.json`), `${JSON.stringify(item, null, 2)}\n`);
}
// 手动录入的测试记录；以下划线开头的文件是模板
const manualDir = join(root, 'imports/tests');
for (const name of existsSync(manualDir) ? readdirSync(manualDir).filter((f) => f.endsWith('.json') && !f.startsWith('_')) : []) {
  const input = JSON.parse(readFileSync(join(manualDir, name), 'utf8')) as ManualRecord;
  const target = sorted.find((x) => x.airport.slug === input.airport);
  if (!target) throw new Error(`imports/tests/${name}：未知品牌 ${input.airport}`);
  const record = normalizeManual(input, target.airport.nameZh, name);
  record.image = images[record.slug] ?? null;
  if (target.benchmarks.some((b) => b.slug === record.slug)) throw new Error(`测试记录重复：${record.slug}`);
  target.benchmarks.push(record);
}

const published = sorted.filter((x) => x.airport.status === 'published');
emit('src/content/airports', sorted.map((x) => x.airport));
emit('src/data/benchmarks', published.flatMap((x) => x.benchmarks));
mkdirSync(join(root, 'src/data/rankings'), { recursive: true });
writeFileSync(join(root, 'src/data/rankings/editorial.json'), `${JSON.stringify({ type: 'editorial', note: '站长指定的编辑推荐顺序，不是测速排名。', order: sorted.map((x) => x.airport.slug) }, null, 2)}\n`);

console.log(`品牌 ${sorted.length}（发布 ${published.length}，草稿 ${sorted.length - published.length}），测试记录 ${published.reduce((n, x) => n + x.benchmarks.length, 0)}`);
for (const w of warnings) console.warn(`警告：${w}`);
