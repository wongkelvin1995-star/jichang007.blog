import { useState } from 'react';
import { compareBilling, effectiveUnitCost, unitCost } from '../lib/calc.ts';

function Num({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const bad = value !== '' && !(Number(value) > 0);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" type="number" min="0" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad} />
      {bad && <span className="error" role="alert">请输入大于 0 的数字</span>}
    </div>
  );
}
const valid = (...v: string[]) => v.every((x) => Number(x) > 0);

export default function CostCalculator() {
  const [price, setPrice] = useState(''); const [quota, setQuota] = useState(''); const [used, setUsed] = useState('');
  const [monthly, setMonthly] = useState(''); const [yearly, setYearly] = useState(''); const [months, setMonths] = useState('12');
  const bill = valid(monthly, yearly, months) ? compareBilling(Number(monthly), Number(yearly), Number(months)) : null;
  return (
    <div className="grid12">
      <section className="span-7 panel">
        <h2 className="!text-xl mb-3">每 GB 流量成本</h2>
        <div className="form-grid"><Num id="price" label="套餐月费（元）" value={price} onChange={setPrice} /><Num id="quota" label="每月流量（GB）" value={quota} onChange={setQuota} /><Num id="used" label="实际每月用量（GB，可选）" value={used} onChange={setUsed} /></div>
        <div className="mt-4" aria-live="polite">
          {valid(price, quota) ? <p>标称单价：<strong className="text-2xl">¥{unitCost(+price, +quota).toFixed(3)}</strong> / GB</p> : <p className="muted">填写月费与流量后显示结果。</p>}
          {valid(price, quota, used) && <p>按实际用量：<strong className="text-2xl">¥{effectiveUnitCost(+price, +quota, +used).toFixed(3)}</strong> / GB{+used > +quota && '（用量超出套餐，需要加购或升档）'}</p>}
        </div>
      </section>
      <section className="span-5 panel">
        <h2 className="!text-xl mb-3">月付与年付比较</h2>
        <div className="form-grid"><Num id="monthly" label="月付价（元）" value={monthly} onChange={setMonthly} /><Num id="yearly" label="年付价（元）" value={yearly} onChange={setYearly} /><Num id="months" label="预计使用月数" value={months} onChange={setMonths} /></div>
        <div className="mt-4" aria-live="polite">
          {bill ? <><p>月付合计 ¥{bill.byMonth.toFixed(2)}，年付合计 ¥{bill.byYear.toFixed(2)}</p><p className="text-lg font-bold">{bill.saving > 0 ? `年付省 ¥${bill.saving.toFixed(2)}` : bill.saving < 0 ? `月付省 ¥${(-bill.saving).toFixed(2)}` : '两者持平'}</p><p className="muted">使用满约 {bill.breakEvenMonths} 个月后年付才不吃亏（未计优惠码与退款）。</p></> : <p className="muted">填写三项后显示结果。</p>}
        </div>
      </section>
    </div>
  );
}
