// 007 匹配规则：纯规则、可解释。必要条件做硬性过滤；资料未载明视为“未确认”，不算满足。
// 排序只依据匹配情况与套餐数据，不使用编辑推荐顺序。
import type { Airport, Plan, ThirdParty } from './types.ts';

export type Billing = 'month' | 'year' | 'once';
export type LinePref = '' | 'dedicated' | 'IEPL' | 'IPLC';

export interface Criteria {
  budget: number | null;       // month：元/月；year：折合元/月；once：一次性总价
  traffic: number | null;      // month/year：GB/月；once：总 GB
  billing: Billing;
  platforms: string[];
  clients: string[];           // 必须点名支持的第三方客户端
  protocols: string[];
  regions: string[];
  line: LinePref;
  subscription: boolean;       // 需要第三方订阅
  refundInfo: boolean;
  fullDaySupport: boolean;
  usage: string[];             // 偏好项：ai / streaming / commerce / multiDevice
}

export const emptyCriteria: Criteria = { budget: null, traffic: null, billing: 'month', platforms: [], clients: [], protocols: [], regions: [], line: '', subscription: false, refundInfo: false, fullDaySupport: false, usage: [] };

export type MatchAirport = Pick<Airport, 'slug' | 'nameZh' | 'plans' | 'platforms' | 'namedClients' | 'protocols' | 'regions' | 'lineTypes' | 'lineText' | 'refund' | 'support' | 'supportHours' | 'aiTools' | 'streaming' | 'affiliateUrl' | 'officialUrl' | 'thirdParty' | 'thirdPartyText' | 'devices' | 'cons'>;

export interface MatchResult {
  airport: MatchAirport;
  plan: Plan | null;
  price: number | null;
  confirmed: string[];
  unmet: string[];
  preferences: string[];
  limits: string[];
  full: boolean;
}

const THIRD: Record<ThirdParty, string> = { supported: '资料支持', conditional: '需向客服确认', discouraged: '官方不推荐', unsupported: '不支持', unknown: '资料未说明' };

export function planPrice(p: Plan, billing: Billing): number | null {
  if (billing === 'once') return p.kind === 'data' ? (p.prices.once ?? null) : null;
  if (p.kind === 'data') return null;
  if (billing === 'month') return p.prices.month ?? null;
  return p.prices.year ?? null;
}

export function pickPlan(plans: Plan[], c: Criteria): { plan: Plan; price: number } | null {
  const options = plans
    .map((plan) => ({ plan, price: planPrice(plan, c.billing) }))
    .filter((x): x is { plan: Plan; price: number } => x.price !== null)
    .filter(({ plan, price }) => {
      if (c.traffic !== null && (plan.trafficGB === null || plan.trafficGB < c.traffic)) return false;
      if (c.budget !== null && (c.billing === 'year' ? price / 12 : price) > c.budget + 1e-9) return false;
      return true;
    })
    .sort((a, b) => a.price - b.price || (b.plan.trafficGB ?? 0) - (a.plan.trafficGB ?? 0));
  return options[0] ?? null;
}

const refundOffered = (text: string | null) => Boolean(text) && !/不支持|未见|未公布/.test(text!) && /退款|申请|可|支持|提供|客服|工单|订单|条款/.test(text!);

export function matchOne(a: MatchAirport, c: Criteria): MatchResult {
  const confirmed: string[] = [];
  const unmet: string[] = [];
  const preferences: string[] = [];
  const check = (ok: boolean, yes: string, no: string) => (ok ? confirmed : unmet).push(ok ? yes : no);

  const picked = pickPlan(a.plans, c);
  const billingText = { month: '月付', year: '年付', once: '一次性流量包' }[c.billing];
  check(picked !== null,
    picked ? `${billingText}套餐「${picked.plan.name}」满足预算与流量条件` : '',
    `没有同时满足${billingText}、预算与流量要求的套餐`);

  for (const p of c.protocols) check(a.protocols.includes(p), `协议支持 ${p}`, `资料未列 ${p} 协议`);
  for (const cl of c.clients) check(a.namedClients.includes(cl), `资料点名支持 ${cl}`, `${cl} 未确认（第三方客户端：${THIRD[a.thirdParty]}）`);
  if (c.subscription) check(a.thirdParty === 'supported', `第三方订阅：${a.thirdPartyText}`, `第三方订阅未确认（${THIRD[a.thirdParty]}）`);
  for (const os of c.platforms) check(a.platforms.some((x) => x.toLowerCase().includes(os.toLowerCase())), `支持系统含 ${os}`, `资料未确认支持 ${os}`);
  for (const r of c.regions) check(a.regions.includes(r), `节点地区含${r}`, `资料节点地区未列${r}`);
  if (c.line) {
    const wanted = c.line === 'dedicated' ? ['IEPL', 'IPLC'] : [c.line];
    const label = wanted.join(' / ');
    const has = wanted.some((w) => a.lineTypes.includes(w));
    check(has, `线路资料载明 ${label}：${a.lineText}`, `资料未载明 ${label} 线路`);
  }
  if (c.refundInfo) check(refundOffered(a.refund), `退款：${a.refund}`, a.refund ? `退款：${a.refund}` : '资料未载明退款渠道');
  if (c.fullDaySupport) {
    const hours = [a.supportHours, a.support].filter(Boolean).join('；');
    check(/7×24|24 小时在线|24 小时客服|全天|^24 小时($|；)/.test(hours), `客服：${hours}`, hours ? `未载明全天客服（资料：${hours}）` : '资料未载明客服时间');
  }

  if (c.usage.includes('ai') && a.aiTools.length) preferences.push(`品牌说明列出 AI 工具：${a.aiTools.join('、')}`);
  if (c.usage.includes('streaming') && a.streaming.length) preferences.push(`品牌说明列出流媒体：${a.streaming.slice(0, 5).join('、')}`);
  if (c.usage.includes('commerce')) {
    const custom = a.plans.find((p) => p.kind === 'custom');
    if (custom) preferences.push(`另有独享 / 定制档：${custom.name}`);
  }
  if (c.usage.includes('multiDevice') && /不限/.test(a.devices ?? '')) preferences.push(`设备数量：${a.devices}`);

  const limits = [...a.cons];
  if (picked && a.lineText?.includes('基础中转')) limits.unshift('部分档位为中转线路，请确认所选套餐的线路');

  return { airport: a, plan: picked?.plan ?? null, price: picked?.price ?? null, confirmed, unmet, preferences, limits, full: unmet.length === 0 };
}

const unit = (r: MatchResult) => (r.price !== null && r.plan?.trafficGB ? r.price / r.plan.trafficGB : Infinity);

/** 排序：完全符合优先 → 未满足项少 → 偏好命中多 → 价格低 → 单价低 → slug（中性兜底，与编辑顺序无关） */
export function match(list: MatchAirport[], c: Criteria): MatchResult[] {
  return list.map((a) => matchOne(a, c))
    .sort((x, y) => Number(y.full) - Number(x.full)
      || x.unmet.length - y.unmet.length
      || y.preferences.length - x.preferences.length
      || (x.price ?? Infinity) - (y.price ?? Infinity)
      || unit(x) - unit(y)
      || x.airport.slug.localeCompare(y.airport.slug));
}

export const toMatchAirport = (a: Airport): MatchAirport => ({ slug: a.slug, nameZh: a.nameZh, plans: a.plans, platforms: a.platforms, namedClients: a.namedClients, protocols: a.protocols, regions: a.regions, lineTypes: a.lineTypes, lineText: a.lineText, refund: a.refund, support: a.support, supportHours: a.supportHours, aiTools: a.aiTools, streaming: a.streaming, affiliateUrl: a.affiliateUrl, officialUrl: a.officialUrl, thirdParty: a.thirdParty, thirdPartyText: a.thirdPartyText, devices: a.devices, cons: a.cons });
