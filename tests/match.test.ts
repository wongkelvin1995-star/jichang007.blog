import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { emptyCriteria, match, matchOne } from '../src/lib/match.ts';
import type { Airport } from '../src/lib/types.ts';

const airports = readdirSync('src/content/airports').map((f) => JSON.parse(readFileSync(`src/content/airports/${f}`, 'utf8')) as Airport).filter((a) => a.status === 'published');
const get = (slug: string) => airports.find((a) => a.slug === slug)!;

test('要求 VLESS + REALITY 时，只列 Shadowsocks 或仅 VLESS 的品牌不算完全符合', () => {
  const full = match(airports, { ...emptyCriteria, protocols: ['VLESS', 'REALITY'] }).filter((r) => r.full).map((r) => r.airport.slug);
  assert.deepEqual(full, ['invisible']);
  assert.equal(matchOne(get('flyv'), { ...emptyCriteria, protocols: ['VLESS'] }).full, false);
});

test('客户端为硬性条件：不支持或未确认的品牌不通过', () => {
  const full = match(airports, { ...emptyCriteria, clients: ['sing-box'] }).filter((r) => r.full).map((r) => r.airport.slug);
  assert.deepEqual(full, ['laddercloud']);
  assert.equal(match(airports, { ...emptyCriteria, clients: ['v2rayN'] }).some((r) => r.full), false);
});

test('预算与流量同时过滤，返回满足条件的最低价套餐', () => {
  const r = matchOne(get('lingdongyun'), { ...emptyCriteria, budget: 50, traffic: 200 });
  assert.equal(r.plan?.name, '驭浪');
  assert.equal(r.price, 50);
  assert.equal(matchOne(get('lingdongyun'), { ...emptyCriteria, budget: 49, traffic: 200 }).full, false);
});

test('年付预算按折合月费计算，一次性只匹配流量包', () => {
  const year = matchOne(get('lingdongyun'), { ...emptyCriteria, billing: 'year', budget: 9, traffic: 70 });
  assert.equal(year.plan?.name.startsWith('穿云'), true);
  const once = matchOne(get('lingdongyun'), { ...emptyCriteria, billing: 'once', budget: 500, traffic: 300 });
  assert.equal(once.plan?.kind, 'data');
  assert.equal(matchOne(get('kuajie'), { ...emptyCriteria, billing: 'once' }).full, false);
});

test('退款条件：写明不支持或未见政策的品牌不通过', () => {
  const c = { ...emptyCriteria, refundInfo: true };
  assert.equal(matchOne(get('sogoyun'), c).full, false);
  assert.equal(matchOne(get('laddercloud'), c).full, false);
  assert.equal(matchOne(get('civet'), c).full, false);
  assert.equal(matchOne(get('flycat'), c).full, false);
  assert.equal(matchOne(get('invisible'), c).full, true);
});

test('匹配结果与传入顺序（编辑推荐顺序）无关', () => {
  const c = { ...emptyCriteria, budget: 50, traffic: 100 };
  assert.deepEqual(match(airports, c).map((r) => r.airport.slug), match([...airports].reverse(), c).map((r) => r.airport.slug));
  const firsts = new Set([c, { ...emptyCriteria, traffic: 1000 }, { ...emptyCriteria, protocols: ['REALITY'] }].map((x) => match(airports, x)[0]!.airport.slug));
  assert.ok(firsts.size > 1);
});

test('订阅与线路为硬性条件', () => {
  const sub = match(airports, { ...emptyCriteria, subscription: true }).filter((r) => r.full).map((r) => r.airport.slug).sort();
  assert.deepEqual(sub, ['dalaoyun', 'flycat', 'laddercloud']);
  assert.equal(matchOne(get('sogoyun'), { ...emptyCriteria, line: 'IPLC' }).full, false);
  assert.equal(matchOne(get('sogoyun'), { ...emptyCriteria, line: 'IEPL' }).full, true);
});

test('设备条件：资料未列支持系统视为未确认', () => {
  assert.equal(matchOne(get('flycat'), { ...emptyCriteria, platforms: ['Windows'] }).full, false);
  assert.equal(matchOne(get('invisible'), { ...emptyCriteria, platforms: ['Linux'] }).full, true);
});

test('全天客服：回复时限不算全天客服', () => {
  const c = { ...emptyCriteria, fullDaySupport: true };
  assert.equal(matchOne(get('invisible'), c).full, true);
  assert.equal(matchOne(get('twilight'), c).full, true);
  assert.equal(matchOne(get('lingdongyun'), c).full, false);
  assert.equal(matchOne(get('flashleap'), c).full, false);
});

