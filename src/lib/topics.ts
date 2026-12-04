// 专题规则：每个专题说明入选条件与排序方式，全部由资料字段计算。
import type { Airport, Benchmark } from './types.ts';
import { annualPerGB, bestPerGB, entryAnnual, entryMonthly, yuan } from './pricing.ts';

export interface TopicRow { airport: Airport; stat: string; cells: string[] }
export interface Topic {
  slug: string; code: string; label: string; rule: string; caveat: string; columns: string[];
  rows: (airports: Airport[], benchmarks: Benchmark[]) => TopicRow[];
}

const foundedYear = (a: Airport) => Number(/(\d{4})/.exec(a.founded ?? '')?.[1] ?? NaN);
const byNum = <T>(f: (x: T) => number) => (a: T, b: T) => f(a) - f(b);

export const TOPICS: Topic[] = [
  {
    slug: 'stable', code: '007-R1', label: '稳定机场', columns: ['测试日期与时段', '响应情况', '延迟区间', '均值'],
    rule: '仅收录拥有“分时段节点延迟记录”的品牌，按站长编辑顺序排列。',
    caveat: '每条记录只代表一个时间点；各品牌测试时段不同，响应率与延迟不能横向排名，也不代表长期在线率。',
    rows: (airports, benchmarks) => airports.flatMap((a) => {
      const b = benchmarks.find((x) => x.airport === a.slug && x.type === 'latency');
      if (!b || b.summary.total === null || b.summary.responded === null) return [];
      const rate = `${b.summary.responded}/${b.summary.total}`;
      return [{ airport: a, stat: `响应 ${rate}`, cells: [`${b.dateText} ${b.time}`, rate, `${b.summary.min}–${b.summary.max} ms`, `${b.summary.avg} ms`] }];
    }),
  },
  {
    slug: 'budget', code: '007-R2', label: '便宜机场', columns: ['最低周期月付', '对应流量', '最低年付小包', '小包流量'],
    rule: '按周期套餐最低月付价从低到高排列，同时给出最低年付小包。节假日限时档照资料列出。',
    caveat: '低价档通常流量少或限购条件多；下单前请核对套餐备注与优惠码适用范围。',
    rows: (airports) => airports.filter((a) => entryMonthly(a)).sort(byNum((a) => entryMonthly(a)!.prices.month!)).map((a) => {
      const m = entryMonthly(a)!; const y = entryAnnual(a);
      return { airport: a, stat: `${yuan(m.prices.month!)}/月`, cells: [`${yuan(m.prices.month!)}（${m.name}${m.note ? `，${m.note}` : ''}）`, `${m.trafficGB} GB/月`, y ? `${yuan(y.prices.year!)}/年（${y.name}）` : '无', y?.trafficGB ? `${y.trafficGB} GB/月` : '—'] };
    }),
  },
  {
    slug: 'value', code: '007-R3', label: '性价比机场', columns: ['月付最低单价', '对应套餐', '该套餐月付', '该套餐年付单价'],
    rule: '取各品牌周期套餐中“月付价 ÷ 每月流量”最低的一档排序；有年付价的另算年付口径。',
    caveat: '只有当你能用完流量时，低单价才成立；用量少的人应按总价选择。',
    rows: (airports) => airports.filter((a) => bestPerGB(a)).sort(byNum((a) => bestPerGB(a)!.value)).map((a) => {
      const best = bestPerGB(a)!; const y = annualPerGB(best.plan);
      return { airport: a, stat: `¥${best.value.toFixed(3)}/GB`, cells: [`¥${best.value.toFixed(3)}/GB`, `${best.plan.name}（${best.plan.trafficGB} GB）`, yuan(best.plan.prices.month!), y ? `¥${y.toFixed(3)}/GB` : '无年付价'] };
    }),
  },
  {
    slug: 'dedicated', code: '007-R4', label: '专线机场', columns: ['资料载明线路', '专线类型', '协议'],
    rule: '品牌资料载明 IEPL 或 IPLC 的品牌，按站长编辑顺序排列；线路原文照录。',
    caveat: '线路类型来自品牌资料，本站没有独立核验物理线路；节点名称带 IEPL 字样也不等于已核验。',
    rows: (airports) => airports.filter((a) => a.lineTypes.includes('IEPL') || a.lineTypes.includes('IPLC')).map((a) => ({ airport: a, stat: a.lineTypes.filter((t) => t.startsWith('I')).join(' / '), cells: [a.lineText ?? '—', a.lineTypes.join(' / '), a.protocols.join(' / ')] })),
  },
  {
    slug: 'premium', code: '007-R5', label: '高端机场', columns: ['独享 / 定制套餐', '流量', '月费', '资料说明'],
    rule: '提供独享带宽、独立 IP 或定制线路套餐的品牌，按站长编辑顺序排列。',
    caveat: '定制方案的实际配置与交付周期以客服书面确认为准。',
    rows: (airports) => airports.flatMap((a) => a.plans.filter((p) => p.kind === 'custom').map((p) => ({ airport: a, stat: p.prices.month ? `${yuan(p.prices.month)}/月` : '询价', cells: [p.name, p.trafficGB ? `${p.trafficGB} GB/月` : '按需', p.prices.month ? `${yuan(p.prices.month)}/月` : '询价', p.note ?? '细节咨询客服'] }))),
  },
  {
    slug: 'established', code: '007-R6', label: '老牌机场', columns: ['成立时间（资料记载）', '节点规模', '入门月付'],
    rule: '资料记载成立时间在 2025 年及以前的品牌，按时间从早到晚排列。未记载时间的品牌不收录。',
    caveat: '成立时间来自品牌资料，本站未独立核验；运营时间长短不能替代对当前服务质量的判断。',
    rows: (airports) => airports.filter((a) => foundedYear(a) <= 2025).sort(byNum(foundedYear)).map((a) => { const m = entryMonthly(a); return { airport: a, stat: a.founded!, cells: [a.founded!, a.nodeCount ? `${a.nodeCount}${a.nodeCountApprox ? '+' : ''} 个` : '未列', m ? `${yuan(m.prices.month!)}/月` : '—'] }; }),
  },
  {
    slug: 'high-traffic', code: '007-R7', label: '大流量机场', columns: ['套餐', '每月流量', '月付', '每 GB'],
    rule: '周期套餐中每月流量不低于 1000 GB 的档位，按月付口径每 GB 单价从低到高排列。',
    caveat: '大流量档请确认倍率规则与是否限速；资料未说明的项目需要向客服确认。',
    rows: (airports) => airports.flatMap((a) => a.plans.filter((p) => p.kind === 'cycle' && (p.trafficGB ?? 0) >= 1000 && p.prices.month).map((p) => ({ a, p, unit: p.prices.month! / p.trafficGB! })))
      .sort((x, y) => x.unit - y.unit).map(({ a, p, unit }) => ({ airport: a, stat: `${p.trafficGB} GB`, cells: [p.name, `${p.trafficGB} GB`, yuan(p.prices.month!), `¥${unit.toFixed(3)}`] })),
  },
];

export const topic = (slug: string) => TOPICS.find((t) => t.slug === slug)!;
