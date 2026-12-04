import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyThirdParty, parsePlanLine, parseRegionLine, splitList } from '../scripts/import-airports/parser.ts';
import { diffHashes } from '../scripts/seo-audit/diff.ts';
import { compareBilling, effectiveUnitCost, monthlyTraffic } from '../src/lib/calc.ts';

test('套餐行解析：多周期价格与半年付、两年付不串位', () => {
  const p = parsePlanLine('  拂风：100 GB/月，月付 ¥20｜季付 ¥57｜半年付 ¥108｜年付 ¥204｜两年付 ¥384｜三年付 ¥540', 'cycle')!;
  assert.deepEqual(p.prices, { month: 20, quarter: 57, half: 108, year: 204, twoYear: 384, threeYear: 540 });
  assert.equal(p.trafficGB, 100);
});

test('套餐行解析：TB 换算、流量包、定制无流量', () => {
  assert.equal(parsePlanLine('  商业方案：1.8 TB/月，¥190/月', 'cycle')!.trafficGB, 1800);
  assert.deepEqual(parsePlanLine('  不限时套餐：1000 GB，¥680（用完可付费重置，¥612）', 'data')!.prices, { once: 680 });
  const custom = parsePlanLine('  大流量定制（直播、电商专线）：¥999/月，细节以客服报价为准', 'custom')!;
  assert.equal(custom.trafficGB, null);
  assert.equal(custom.name, '大流量定制（直播、电商专线）');
});

test('地区行解析：超时地区没有均值', () => {
  const r = parseRegionLine('  日本（1 个，0 个响应）：超时')!;
  assert.equal(r.responded, 0);
  assert.equal(r.avg, null);
});

test('客户端政策分类与列表切分', () => {
  assert.equal(classifyThirdParty('不支持导入 Clash、小火箭等', null), 'unsupported');
  assert.equal(classifyThirdParty('不推荐导入 Clash、小火箭等', null), 'discouraged');
  assert.equal(classifyThirdParty(null, null), 'unknown');
  assert.deepEqual(splitList('美国、欧洲（英国、德国、法国）'), ['美国', '欧洲（英国、德国、法国）']);
});

test('IndexNow 只提交新增、变化与删除', () => {
  assert.deepEqual(diffHashes({ '/a/': '1', '/b/': '2', '/c/': '3' }, { '/a/': '1', '/b/': '9', '/d/': '4' }), ['/b/', '/c/', '/d/']);
});

test('计算器', () => {
  assert.equal(effectiveUnitCost(50, 300, 100), 0.5);
  assert.equal(compareBilling(25, 240, 12).saving, 60);
  assert.equal(compareBilling(25, 240, 13).byYear, 480);
  assert.deepEqual(monthlyTraffic({ hd: 2 }), { base: 150, recommended: 180 });
});
