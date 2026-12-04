import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DOSSIERS } from '../src/data/dossiers.ts';
import type { Airport } from '../src/lib/types.ts';

const get = (slug: string) => JSON.parse(readFileSync(`src/content/airports/${slug}.json`, 'utf8')) as Airport;
const order = (JSON.parse(readFileSync('src/data/rankings/editorial.json', 'utf8')) as { order: string[] }).order;
const han = (text: string) => (text.match(/[一-龥]/g) ?? []).length;

test('九份档案按编辑推荐顺序排列', () => {
  assert.deepEqual(DOSSIERS.map((d) => d.slug), order.slice(0, 9));
});

test('每份 200–350 汉字，总量 2200–3500', () => {
  const sizes = DOSSIERS.map((d) => han(d.paragraphs.join('')));
  sizes.forEach((n, i) => assert.ok(n >= 200 && n <= 350, `${DOSSIERS[i]!.slug}: ${n}`));
  const total = sizes.reduce((a, b) => a + b, 0);
  assert.ok(total >= 2200 && total <= 3500, String(total));
});

test('文中人民币金额都能在该品牌套餐中找到', () => {
  for (const d of DOSSIERS) {
    const prices = new Set(get(d.slug).plans.flatMap((p) => Object.values(p.prices)));
    for (const m of d.paragraphs.join('').matchAll(/¥([\d.]+)/g)) assert.ok(prices.has(Number(m[1])), `${d.slug} ¥${m[1]}`);
  }
});

test('引用的实测报告与延伸文章存在且属于该品牌', () => {
  for (const d of DOSSIERS) {
    for (const r of d.reports) { assert.ok(r.startsWith(`${d.slug}-`), r); assert.ok(existsSync(`src/data/benchmarks/${r}.json`), r); }
    assert.ok(existsSync(`src/content/articles/${d.article.href.split('/')[2]}.md`), d.article.href);
  }
});
