import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { costOptions, couponRule } from '../src/lib/cost.ts';
import { normalizeManual } from '../scripts/import-airports/manual.ts';
import type { Airport } from '../src/lib/types.ts';

const get = (slug: string) => JSON.parse(readFileSync(`src/content/airports/${slug}.json`, 'utf8')) as Airport;
const find = (slug: string, plan: string, cycle: string, usage: number | null = null) => costOptions(get(slug), usage).find((o) => o.plan.startsWith(plan) && o.cycle === cycle)!;

test('月付、季付、年付、三年付折合年度成本', () => {
  assert.equal(find('lingdongyun', '拂风', 'month').annual, 240);
  assert.equal(find('lingdongyun', '拂风', 'quarter').annual, 228);
  assert.equal(find('lingdongyun', '拂风', 'year').annual, 204);
  assert.equal(find('lingdongyun', '拂风', 'threeYear').annual, 180);
});

test('优惠码只计首笔订单', () => {
  assert.equal(find('lingdongyun', '拂风', 'month').discounted, 236);   // 首月 20 → 16
  assert.equal(find('lingdongyun', '拂风', 'year').discounted, 163.2);
});

test('优惠码适用条件：排除项、周期限制、未说明范围', () => {
  assert.equal(find('lingdongyun', '穿云', 'year').discounted, null);
  assert.equal(find('flycat', '星耀版', 'month').discounted, null);
  assert.equal(find('flycat', '星耀版', 'year').discounted, 192);
  assert.equal(find('onlyrabbit', '节假日限时', 'month').discounted, null);
  assert.equal(find('worryfree', 'MINI', 'year').discounted, null);
  for (const slug of ['wavenet', 'kuajie', 'sogoyun', 'invisible', 'laddercloud', 'lightspeed']) {
    assert.ok(costOptions(get(slug), null).every((o) => o.discounted === null), slug);
  }
  assert.equal(couponRule(get('dalaoyun'))!.scope, 'all');
  assert.equal(couponRule(get('dalaoyun'))!.factor, 0.7);
});

test('一次性流量包按用量推算数量，周期套餐按月流量过滤', () => {
  const pack = find('lingdongyun', '闲云', 'pack', 30);                // 全年 360 GB，150 GB 包需 3 个
  assert.equal(pack.packs, 3);
  assert.equal(pack.annual, 597);
  assert.ok(costOptions(get('lingdongyun'), 200).filter((o) => o.kind !== 'data').every((o) => o.trafficGB >= 200));
});

test('手动测试记录：缺必填字段或丢包超界时报错', () => {
  const ok = normalizeManual({ airport: 'flyv', type: 'single', date: '2026-12-01', providedBy: 'webmaster', tool: 't', sourceText: 's' }, '飞V', 'a.json');
  assert.equal(ok.summary.loss, null);
  assert.throws(() => normalizeManual({ airport: 'flyv', type: 'single', date: '12-01', providedBy: 'webmaster', tool: 't', sourceText: 's' }, '飞V', 'a.json'));
  assert.throws(() => normalizeManual({ airport: 'flyv', type: 'single', date: '2026-12-01', providedBy: 'webmaster', tool: 't', sourceText: 's', summary: { loss: 120 } }, '飞V', 'a.json'));
});
