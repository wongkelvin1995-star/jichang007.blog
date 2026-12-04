import { useState } from 'react';
import { monthlyTraffic, USAGE_RATES } from '../lib/calc.ts';

export default function TrafficCalculator() {
  const [values, setValues] = useState<Record<string, string>>({});
  const numbers = Object.fromEntries(USAGE_RATES.map((r) => [r.key, Number(values[r.key] || 0)]));
  const errors = USAGE_RATES.filter((r) => numbers[r.key]! < 0 || numbers[r.key]! > r.max);
  const video = ['web', 'sd', 'hd', 'uhd', 'meet'].reduce((s, k) => s + numbers[k]!, 0);
  const result = monthlyTraffic(numbers);
  return (
    <div className="grid12">
      <div className="span-7 form-grid content-start">
        {USAGE_RATES.map((r) => (
          <div className="field" key={r.key}>
            <label htmlFor={r.key}>{r.label}</label>
            <input id={r.key} className="input" type="number" min="0" max={r.max} step="0.5" inputMode="decimal" value={values[r.key] ?? ''} onChange={(e) => setValues({ ...values, [r.key]: e.target.value })} placeholder="0" />
            <span className="muted">按约 {r.gb} GB 估算</span>
          </div>
        ))}
      </div>
      <div className="span-5 panel" aria-live="polite">
        {errors.length > 0 || video > 24 ? <p className="error" role="alert">请检查输入：数值不能为负，各项使用时长合计不能超过每天 24 小时。</p>
          : result.base === 0 ? <p className="muted">填写任意一项后显示估算。</p>
          : <><p className="code">预计每月流量</p><p className="figure">{result.base} GB</p><p className="mt-3">加 20% 余量后建议选择 <strong>≥ {result.recommended} GB/月</strong> 的套餐。</p><div className="actions"><a className="btn" href={`/finder/?traffic=${result.recommended}`}>按这个流量匹配</a></div></>}
      </div>
    </div>
  );
}
