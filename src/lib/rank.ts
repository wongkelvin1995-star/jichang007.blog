// 客观排序：只使用资料字段与测试记录的事实属性，不使用编辑推荐顺序。
import type { Airport, Benchmark, ThirdParty } from './types.ts';
import { bestPerGB, entryMonthly, maxCycleTraffic } from './pricing.ts';
import { costOptions } from './cost.ts';

export interface RankRow {
  slug: string; name: string; entry: number | null; perGB: number | null; maxTraffic: number;
  thirdParty: ThirdParty; thirdLabel: string; clients: string[]; platforms: number; dedicated: boolean;
  tests: number; ownTests: number; latestTest: string | null; testNote: string;
  options: { annual: number; traffic: number; plan: string }[];
}

export function rankRows(airports: Airport[], benchmarks: Benchmark[], thirdLabel: (t: ThirdParty) => string): RankRow[] {
  return airports.map((a) => {
    const tests = benchmarks.filter((b) => b.airport === a.slug);
    const latency = tests.find((b) => b.type === 'latency');
    return {
      slug: a.slug, name: a.nameZh,
      entry: entryMonthly(a)?.prices.month ?? null, perGB: bestPerGB(a)?.value ?? null, maxTraffic: maxCycleTraffic(a),
      thirdParty: a.thirdParty, thirdLabel: thirdLabel(a.thirdParty), clients: a.namedClients, platforms: a.platforms.length,
      dedicated: a.lineTypes.includes('IEPL') || a.lineTypes.includes('IPLC'),
      tests: tests.length, ownTests: tests.filter((t) => t.providedBy === 'webmaster').length,
      latestTest: tests.map((t) => t.dateEnd ?? t.date).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null,
      testNote: latency ? `${latency.time} 响应 ${latency.summary.responded}/${latency.summary.total}` : '无分时段记录',
      options: costOptions(a, null).filter((o) => o.kind !== 'data').map((o) => ({ annual: o.annual, traffic: o.trafficGB, plan: o.plan })),
    };
  });
}

export type SortKey = 'cost' | 'entry' | 'perGB' | 'traffic' | 'clients' | 'evidence';
export const SORTS: [SortKey, string][] = [['cost', '满足用量的最低首年成本'], ['entry', '入门月付价'], ['perGB', '最低月付单价'], ['traffic', '最大周期流量'], ['clients', '客户端兼容范围'], ['evidence', '测试证据（站长记录数、总数、日期）']];

const THIRD_RANK: Record<ThirdParty, number> = { supported: 4, conditional: 3, discouraged: 2, unknown: 1, unsupported: 0 };

export const cheapest = (r: RankRow, usage: number) => r.options.filter((o) => o.traffic >= usage).sort((a, b) => a.annual - b.annual)[0] ?? null;

export function sortRows(rows: RankRow[], key: SortKey, usage: number): RankRow[] {
  const n = (v: number | null | undefined) => v ?? Infinity;
  const cmp: Record<SortKey, (a: RankRow, b: RankRow) => number> = {
    cost: (a, b) => n(cheapest(a, usage)?.annual) - n(cheapest(b, usage)?.annual),
    entry: (a, b) => n(a.entry) - n(b.entry),
    perGB: (a, b) => n(a.perGB) - n(b.perGB),
    traffic: (a, b) => b.maxTraffic - a.maxTraffic,
    clients: (a, b) => THIRD_RANK[b.thirdParty] - THIRD_RANK[a.thirdParty] || b.clients.length - a.clients.length || b.platforms - a.platforms,
    evidence: (a, b) => b.ownTests - a.ownTests || b.tests - a.tests || (b.latestTest ?? '').localeCompare(a.latestTest ?? ''),
  };
  return [...rows].sort((a, b) => cmp[key](a, b) || a.slug.localeCompare(b.slug));
}
