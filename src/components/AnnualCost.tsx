import { useEffect, useMemo, useState } from 'react';
import { CYCLE_LABEL, costOptions, couponRule, effectiveCost, type CostAirport, type Cycle } from '../lib/cost.ts';
import { yuan } from '../lib/pricing.ts';

const CYCLES: Cycle[] = ['month', 'quarter', 'half', 'year', 'twoYear', 'threeYear', 'pack'];

export default function AnnualCost({ airports, limit = 30 }: { airports: CostAirport[]; limit?: number }) {
  const [usage, setUsage] = useState('100');
  const [budget, setBudget] = useState('');
  const [brand, setBrand] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>(CYCLES);
  const [coupon, setCoupon] = useState(false);
  const [sort, setSort] = useState<'cost' | 'perGB'>('cost');
  const [all, setAll] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const b = q.get('brand');
    if (b && airports.some((a) => a.slug === b)) setBrand(b);
    if (Number(q.get('usage')) > 0) setUsage(q.get('usage')!);
  }, [airports]);

  const bad = !(Number(usage) > 0) || (budget !== '' && !(Number(budget) > 0));
  const rows = useMemo(() => {
    if (bad) return [];
    return airports.filter((a) => !brand || a.slug === brand)
      .flatMap((a) => costOptions(a, Number(usage)))
      .filter((o) => cycles.includes(o.cycle) && (budget === '' || effectiveCost(o, coupon) <= Number(budget)))
      .sort((x, y) => (sort === 'cost' ? effectiveCost(x, coupon) - effectiveCost(y, coupon) : x.perGB - y.perGB) || x.slug.localeCompare(y.slug));
  }, [airports, usage, budget, brand, cycles, coupon, sort, bad]);
  const shown = all ? rows : rows.slice(0, limit);
  const selected = airports.find((a) => a.slug === brand);

  return (
    <div>
      <div className="form-grid">
        <div className="field"><label htmlFor="c-usage">每月实际用量（GB）</label><input id="c-usage" className="input" type="number" min="1" inputMode="numeric" value={usage} onChange={(e) => setUsage(e.target.value)} /></div>
        <div className="field"><label htmlFor="c-budget">年度预算上限（元，可选）</label><input id="c-budget" className="input" type="number" min="1" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="同等预算比较" /></div>
        <div className="field"><label htmlFor="c-brand">品牌</label><select id="c-brand" className="input" value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">全部品牌</option>{airports.map((a) => <option key={a.slug} value={a.slug}>{a.nameZh}</option>)}</select></div>
        <div className="field"><label htmlFor="c-sort">排序</label><select id="c-sort" className="input" value={sort} onChange={(e) => setSort(e.target.value as 'cost' | 'perGB')}><option value="cost">首年成本从低到高</option><option value="perGB">每 GB 单价从低到高</option></select></div>
      </div>
      <fieldset className="mt-4"><legend>付款周期</legend><div className="checks">{CYCLES.map((c) => <label key={c}><input type="checkbox" checked={cycles.includes(c)} onChange={() => setCycles(cycles.includes(c) ? cycles.filter((x) => x !== c) : [...cycles, c])} />{CYCLE_LABEL[c]}</label>)}</div></fieldset>
      <div className="checks mt-2"><label><input type="checkbox" checked={coupon} onChange={(e) => setCoupon(e.target.checked)} />计入首笔订单优惠码（仅资料写明力度与范围时）</label></div>
      {bad && <p className="error mt-3" role="alert">用量与预算请填写大于 0 的数字。</p>}
      {selected && couponRule(selected) && <p className="muted mt-2">优惠码 {couponRule(selected)!.code}：{couponRule(selected)!.note || '按资料适用范围计算'}。</p>}
      <p className="muted mt-3" role="status">{bad ? '' : rows.length ? `符合条件 ${rows.length} 个方案，显示 ${shown.length} 个` : '没有符合条件的方案，请提高预算、降低用量或增加付款周期。'}</p>
      {shown.length > 0 && (
        <div className="table-wrap mt-2">
          <table className="data stack">
            <thead><tr><th scope="col">品牌 / 套餐</th><th scope="col">周期</th><th scope="col">单次支付</th><th scope="col">首年成本</th><th scope="col">每 GB</th></tr></thead>
            <tbody>{shown.map((o) => (
              <tr key={`${o.slug}-${o.plan}-${o.cycle}-${o.trafficGB}`}>
                <th scope="row"><a href={`/airports/${o.slug}/`}>{o.airport}</a><span className="block font-normal">{o.plan} · {o.trafficGB} GB{o.cycle === 'pack' ? '（总量）' : '/月'}</span></th>
                <td data-label="周期">{CYCLE_LABEL[o.cycle]}{o.packs ? ` × 需 ${o.packs} 个包` : ''}</td>
                <td data-label="单次支付">{yuan(o.upfront)}</td>
                <td data-label="首年成本"><strong>{yuan(effectiveCost(o, coupon))}</strong>{coupon && o.discounted !== null && <span className="muted block">标价 {yuan(o.annual)}</span>}</td>
                <td data-label="每 GB">¥{o.perGB.toFixed(3)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {rows.length > limit && <button type="button" className="btn alt mt-3" onClick={() => setAll(!all)} aria-expanded={all}>{all ? '收起' : `展开全部 ${rows.length} 个方案`}</button>}
    </div>
  );
}
