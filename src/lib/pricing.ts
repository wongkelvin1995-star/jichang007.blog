import type { Airport, Plan, PriceKey } from './types.ts';

export const PRICE_LABEL: Record<PriceKey, string> = { month: '月付', quarter: '季付', half: '半年付', year: '年付', twoYear: '两年付', threeYear: '三年付', once: '一次性' };
export const KIND_LABEL: Record<Plan['kind'], string> = { cycle: '周期套餐', annual: '年付小包', data: '不限时流量包', custom: '独享 / 定制' };
export const THIRD_PARTY_LABEL: Record<Airport['thirdParty'], string> = { supported: '资料支持', conditional: '需向客服确认', discouraged: '官方不推荐', unsupported: '不支持', unknown: '资料未说明' };

export const yuan = (n: number) => `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`;

/** 周期套餐月付最低价 */
export function entryMonthly(a: Airport): Plan | undefined {
  return a.plans.filter((p) => p.kind === 'cycle' && p.prices.month !== undefined).sort((x, y) => x.prices.month! - y.prices.month!)[0];
}

export function entryAnnual(a: Airport): Plan | undefined {
  return a.plans.filter((p) => p.kind === 'annual' && p.prices.year !== undefined).sort((x, y) => x.prices.year! - y.prices.year!)[0];
}

/** 月付口径每 GB 单价（元） */
export function perGB(p: Plan): number | null {
  if (!p.trafficGB) return null;
  if (p.kind === 'data') return p.prices.once ? p.prices.once / p.trafficGB : null;
  return p.prices.month ? p.prices.month / p.trafficGB : null;
}

/** 年付口径每 GB 单价（元）：年付价 ÷（每月流量 × 12） */
export function annualPerGB(p: Plan): number | null {
  return p.kind !== 'data' && p.trafficGB && p.prices.year ? p.prices.year / (p.trafficGB * 12) : null;
}

export function bestPerGB(a: Airport): { plan: Plan; value: number } | undefined {
  return a.plans.filter((p) => p.kind === 'cycle')
    .map((plan) => ({ plan, value: perGB(plan) }))
    .filter((x): x is { plan: Plan; value: number } => x.value !== null)
    .sort((x, y) => x.value - y.value)[0];
}

export const maxCycleTraffic = (a: Airport) => Math.max(0, ...a.plans.filter((p) => p.kind === 'cycle').map((p) => p.trafficGB ?? 0));

export function buyUrl(a: Airport): string | null {
  return a.affiliateUrl ?? a.officialUrl;
}
