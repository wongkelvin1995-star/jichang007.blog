// 品牌档案的派生内容：全部由资料字段推导，缺失项如实写“资料未载明”。
import type { Airport, Benchmark } from './types.ts';
import { entryAnnual, entryMonthly, maxCycleTraffic, yuan, THIRD_PARTY_LABEL, PRICE_LABEL } from './pricing.ts';
import { couponRule } from './cost.ts';
import type { PriceKey } from './types.ts';

export const SYSTEMS = ['Windows', 'macOS', 'Android', 'iOS', 'Linux', '路由器'] as const;

export function systemSupport(a: Airport, system: string): string {
  const key = system === '路由器' ? '路由' : system;
  const hit = a.platforms.find((p) => p.toLowerCase().includes(key.toLowerCase()));
  if (!hit) return '资料未列';
  const note = /（(.+)）/.exec(hit)?.[1];
  return note ? `列出（${note}）` : '资料列出';
}

export function billingPeriods(a: Airport): string[] {
  const keys: PriceKey[] = ['month', 'quarter', 'half', 'year', 'twoYear', 'threeYear', 'once'];
  return keys.filter((k) => a.plans.some((p) => p.prices[k] !== undefined)).map((k) => PRICE_LABEL[k]);
}

export const refundDenied = (a: Airport) => Boolean(a.refund) && /不支持|未见|未公布/.test(a.refund!);

export function overview(a: Airport): string[] {
  const m = entryMonthly(a); const y = entryAnnual(a);
  const kinds = [['cycle', '周期套餐'], ['annual', '年付小包'], ['data', '不限时流量包'], ['custom', '独享或定制方案']]
    .map(([k, label]) => { const n = a.plans.filter((p) => p.kind === k).length; return n ? `${n} 个${label}` : ''; }).filter(Boolean);
  const dist = Object.entries(a.regionNodes).map(([k, v]) => `${k} ${v}`).join('、');
  return [
    `资料中${a.nameZh}共列出 ${a.plans.length} 个在售档位：${kinds.join('、')}。可见的付款周期有${billingPeriods(a).join('、')}。${m ? `周期套餐月付最低 ${yuan(m.prices.month!)}，` : ''}${maxCycleTraffic(a) ? `最高档每月 ${maxCycleTraffic(a)} GB。` : ''}${y ? `年付小包最低 ${yuan(y.prices.year!)}（每月 ${y.trafficGB} GB）。` : ''}`,
    `节点方面，覆盖${a.regions.join('、')}${a.nodeCount ? `，节点数量记为 ${a.nodeCount}${a.nodeCountApprox ? '+' : ''} 个` : ''}${dist ? `（${dist}）` : ''}。线路写作“${a.lineText ?? '资料未列'}”，协议为 ${a.protocols.join('、') || '资料未列'}${a.multiplier ? `，倍率说明：${a.multiplier}` : ''}。`,
    `使用方式上，第三方客户端政策归类为“${THIRD_PARTY_LABEL[a.thirdParty]}”${a.namedClients.length ? `，资料点名 ${a.namedClients.join('、')}` : ''}；支持系统${a.platforms.length ? `列出 ${a.platforms.join('、')}` : '资料未逐一列出'}；设备数量：${a.devices ?? '资料未载明'}。`,
  ];
}

export function beforeBuying(a: Airport, tests: Benchmark[]): string[] {
  const rule = couponRule(a);
  const out: string[] = [];
  if (a.thirdParty !== 'supported') out.push(`第三方客户端：${a.thirdPartyText ?? '资料未说明'}。依赖自选客户端请先确认。`);
  else out.push(`第三方客户端：${a.thirdPartyText}。订阅说明：${a.subscription ?? '资料未载明'}。`);
  if (refundDenied(a)) out.push(`退款：${a.refund}。付款前请按“可能无法退款”评估金额。`);
  else if (a.refund) out.push(`退款：${a.refund}。可联系官方客服提交退款申请，结果以官方条款为准。`);
  else out.push('退款政策资料未载明，付款前先向官方客服问清。');
  if (!a.paymentText && !a.payments.length) out.push('付款方式资料未载明。');
  else out.push(`付款方式：${a.paymentText ?? a.payments.join('、')}。`);
  if (rule) out.push(`优惠码 ${rule.code}：${rule.note || '以结算页为准'}。`);
  if (a.trafficRules.length) out.push(`流量规则：${a.trafficRules.join('；')}。`);
  const latest = tests.map((t) => t.dateEnd ?? t.date).filter(Boolean).sort().at(-1);
  out.push(latest ? `现有最近一条测试记录日期为 ${latest}，购买前仍应在自己的网络和时段验证。` : '该品牌没有测试记录，建议从最短周期或最小档开始验证。');
  out.push(...a.dataNotes);
  return out;
}

export function brandFaq(a: Airport, tests: Benchmark[]): { q: string; a: string }[] {
  const m = entryMonthly(a);
  const n = a.nameZh;
  const rule = couponRule(a);
  const out = [
    { q: `${n}最低多少钱可以开始使用？`, a: m ? `按 ${a.verifiedAt} 核查的资料，周期套餐月付最低 ${yuan(m.prices.month!)}（${m.name}，每月 ${m.trafficGB} GB）${m.note ? `，备注：${m.note}` : ''}。实付以结算页为准。` : '资料未列周期套餐月付价，请查看套餐表。' },
    { q: `${n}可以导入 Clash 或小火箭吗？`, a: `资料原文：${a.thirdPartyText ?? a.subscription ?? '未说明'}。本站归类为“${THIRD_PARTY_LABEL[a.thirdParty]}”${a.namedClients.length ? `，点名客户端：${a.namedClients.join('、')}` : ''}。` },
    { q: `${n}支持哪些系统，能几台设备同时用？`, a: `支持系统：${a.platforms.join('、') || '资料未逐一列出'}。设备限制：${a.devices ?? '资料未载明'}。` },
    { q: `${n}的流量会结转吗？`, a: a.trafficRules.length ? `${a.trafficRules.join('；')}。` : '资料未载明流量重置与结转规则。' },
    { q: `${n}能退款吗？`, a: a.refund ? (refundDenied(a) ? `资料记载：${a.refund}。` : `资料记载：${a.refund}。可联系官方客服提交退款申请，是否受理以官方答复为准。`) : '资料未载明退款政策，付款前请向官方客服确认。' },
    { q: `${n}有测试数据吗？`, a: tests.length ? `本站归档 ${tests.length} 条记录，其中站长提供 ${tests.filter((t) => t.providedBy === 'webmaster').length} 条、品牌方提供 ${tests.filter((t) => t.providedBy === 'vendor').length} 条。均为历史记录，不是实时状态。` : '目前没有测试记录。本站不以估计值代替实测。' },
  ];
  if (a.coupon) out.push({ q: `${n}的优惠码怎么用？`, a: `优惠码 ${a.coupon.code}${a.coupon.discount ? `，${a.coupon.discount}` : '，折扣力度资料未写明'}${a.coupon.applies ? `；适用：${a.coupon.applies}` : ''}${a.coupon.excludes ? `；不适用：${a.coupon.excludes}` : ''}${a.coupon.limit ? `；限制：${a.coupon.limit}` : ''}。${rule?.scope === 'unstated' ? '适用范围未说明，' : ''}以结算页显示为准。` });
  return out;
}
