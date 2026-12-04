// 年度成本计算。原则：只用资料标价；优惠码只在资料写明力度与范围时计算，且保守地只计首笔订单。
import type { Airport, Plan, PriceKey } from './types.ts';

export type CostAirport = Pick<Airport, 'slug' | 'nameZh' | 'plans' | 'coupon'>;

export interface CouponRule {
  code: string;
  factor: number | null;
  /** cycle：全部周期套餐；all：全部套餐；names：点名套餐；assumed：资料只列排除项，按周期套餐试算；unstated：范围未说明，不试算 */
  scope: 'cycle' | 'all' | 'names' | 'assumed' | 'unstated';
  names: string[];
  excludes: string[];
  excludePeriods: PriceKey[];
  note: string;
}

const baseName = (n: string) => n.replace(/（.*?）/g, '').trim().split(' ')[0]!;

export function couponRule(a: CostAirport): CouponRule | null {
  const c = a.coupon;
  if (!c) return null;
  const m = /^(\d{1,2})\s*折/.exec(c.discount ?? '');
  const factor = m ? Number(m[1]) / (m[1]!.length === 2 ? 100 : 10) : null;
  const applies = c.applies ?? '';
  const excluded = c.excludes ?? '';
  const names = a.plans.map((p) => p.name).filter((n) => applies.includes(baseName(n)) && baseName(n).length > 1);
  let scope: CouponRule['scope'] = 'unstated';
  if (/所有套餐/.test(applies)) scope = 'all';
  else if (/周期套餐/.test(applies)) scope = 'cycle';
  else if (names.length) scope = 'names';
  else if (!applies && excluded) scope = 'assumed';
  const excludes = a.plans.map((p) => p.name).filter((n) => excluded.includes(baseName(n)));
  const excludePeriods: PriceKey[] = /季付及以上/.test(applies) || /^月付/.test(excluded) ? ['month'] : [];
  const parts = [
    factor === null ? '资料未写明折扣力度，不试算' : '',
    scope === 'unstated' ? '资料未写明适用范围，不试算' : '',
    scope === 'assumed' ? '资料只列出排除项，按周期套餐试算，须以结算页为准' : '',
    c.limit ? `${c.limit}，只计首笔订单` : '续费能否再次使用资料未说明，只计首笔订单',
  ].filter(Boolean);
  return { code: c.code, factor, scope, names, excludes, excludePeriods, note: parts.join('；') };
}

export function couponApplies(rule: CouponRule | null, plan: Plan, period: PriceKey): boolean {
  if (!rule || rule.factor === null || rule.scope === 'unstated') return false;
  if (rule.excludes.includes(plan.name) || rule.excludePeriods.includes(period)) return false;
  if (rule.scope === 'all') return true;
  if (rule.scope === 'names') return rule.names.includes(plan.name);
  return plan.kind === 'cycle';
}

export type Cycle = 'month' | 'quarter' | 'half' | 'year' | 'twoYear' | 'threeYear' | 'pack';
export const CYCLE_LABEL: Record<Cycle, string> = { month: '月付 ×12', quarter: '季付 ×4', half: '半年付 ×2', year: '年付', twoYear: '两年付（折合每年）', threeYear: '三年付（折合每年）', pack: '一次性流量包' };
const PER_YEAR: Record<Exclude<Cycle, 'pack'>, number> = { month: 12, quarter: 4, half: 2, year: 1, twoYear: 0.5, threeYear: 1 / 3 };

export interface CostOption {
  slug: string; airport: string; plan: string; kind: Plan['kind']; cycle: Cycle;
  /** 单次需支付金额 */
  upfront: number;
  /** 首年（或折合每年）标价成本 */
  annual: number;
  /** 首笔订单使用优惠码后的首年成本；null 表示不适用或无法计算 */
  discounted: number | null;
  trafficGB: number;
  /** 元 / GB：周期类为年成本 ÷ 12 个月流量；流量包为包价 ÷ 总量 */
  perGB: number;
  packs: number | null;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** usageGB 为 null 时不过滤流量，且不推算流量包数量 */
export function costOptions(a: CostAirport, usageGB: number | null): CostOption[] {
  const rule = couponRule(a);
  const out: CostOption[] = [];
  for (const plan of a.plans) {
    if (!plan.trafficGB) continue;
    const base = { slug: a.slug, airport: a.nameZh, plan: plan.name, kind: plan.kind, trafficGB: plan.trafficGB };
    if (plan.kind === 'data') {
      const price = plan.prices.once;
      if (price === undefined) continue;
      const packs = usageGB ? Math.ceil((usageGB * 12) / plan.trafficGB - 1e-9) : 1;
      const annual = price * packs;
      out.push({ ...base, cycle: 'pack', upfront: price, annual: round(annual), packs: usageGB ? packs : null, perGB: price / plan.trafficGB, discounted: couponApplies(rule, plan, 'once') ? round(annual - price * (1 - rule!.factor!)) : null });
      continue;
    }
    if (usageGB !== null && plan.trafficGB < usageGB) continue;
    for (const cycle of Object.keys(PER_YEAR) as Exclude<Cycle, 'pack'>[]) {
      const price = plan.prices[cycle];
      if (price === undefined) continue;
      const times = PER_YEAR[cycle];
      const annual = price * times;
      const saving = couponApplies(rule, plan, cycle) ? price * (1 - rule!.factor!) * Math.min(times, 1) : null;
      out.push({ ...base, cycle, upfront: price, annual: round(annual), packs: null, perGB: annual / (plan.trafficGB * 12), discounted: saving === null ? null : round(annual - saving) });
    }
  }
  return out;
}

export const effectiveCost = (o: CostOption, useCoupon: boolean) => (useCoupon && o.discounted !== null ? o.discounted : o.annual);
