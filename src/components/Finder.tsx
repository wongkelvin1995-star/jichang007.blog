import { useEffect, useMemo, useState } from 'react';
import { emptyCriteria, match, type Billing, type Criteria, type LinePref, type MatchAirport } from '../lib/match.ts';
import { yuan } from '../lib/pricing.ts';

const CLIENTS = ['Clash', 'Clash Verge', 'Shadowrocket', 'sing-box', 'Mihomo', 'v2rayN'];
const PROTOCOLS = ['Shadowsocks', 'VLESS', 'REALITY', 'Trojan', 'Hysteria2'];
const PLATFORMS = ['Windows', 'macOS', 'iOS', 'Android', 'Linux', '路由'];
const REGIONS = ['香港', '台湾', '日本', '新加坡', '美国', '韩国', '马来西亚', '欧洲', '英国'];
const USAGE = [['ai', 'AI 工具'], ['streaming', '流媒体'], ['commerce', '跨境业务'], ['multiDevice', '多设备']] as const;

const LINES = [['', '不限'], ['dedicated', 'IEPL 或 IPLC 专线'], ['IEPL', '必须 IEPL'], ['IPLC', '必须 IPLC']] as const;

type ListKey = 'clients' | 'protocols' | 'platforms' | 'regions' | 'usage';

function Checks({ legend, options, selected, onToggle }: { legend: string; options: readonly (readonly [string, string])[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="checks">
        {options.map(([value, label]) => (
          <label key={value}><input type="checkbox" checked={selected.includes(value)} onChange={() => onToggle(value)} />{label}</label>
        ))}
      </div>
    </fieldset>
  );
}

const pairs = (list: string[]) => list.map((x) => [x, x] as const);

export default function Finder({ airports }: { airports: MatchAirport[] }) {
  const [budget, setBudget] = useState('');
  const [traffic, setTraffic] = useState('');
  const [form, setForm] = useState<Criteria>(emptyCriteria);
  const [applied, setApplied] = useState<Criteria | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!['budget', 'traffic', 'client'].some((k) => q.get(k))) return;
    const b = Number(q.get('budget')) > 0 ? q.get('budget')! : '';
    const t = Number(q.get('traffic')) > 0 ? q.get('traffic')! : '';
    const client = q.get('client');
    const next: Criteria = { ...emptyCriteria, budget: b ? Number(b) : null, traffic: t ? Number(t) : null, clients: client && CLIENTS.includes(client) ? [client] : [] };
    setBudget(b); setTraffic(t); setForm(next); setApplied(next);
  }, []);

  const toggle = (key: ListKey) => (v: string) => setForm((f) => ({ ...f, [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] }));

  function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    const b = budget === '' ? null : Number(budget);
    const t = traffic === '' ? null : Number(traffic);
    if ((b !== null && !(b > 0)) || (t !== null && !(t > 0))) { setError('预算和流量请填写大于 0 的数字，或留空表示不限。'); return; }
    setError('');
    setApplied({ ...form, budget: b, traffic: t });
  }

  const results = useMemo(() => (applied ? match(airports, applied) : []), [airports, applied]);
  const full = results.filter((r) => r.full);
  const near = results.filter((r) => !r.full).slice(0, 5);
  const billing = applied?.billing ?? 'month';
  const budgetLabel = form.billing === 'once' ? '一次性预算（元）' : form.billing === 'year' ? '折合每月预算（元）' : '每月预算（元）';

  return (
    <div className="grid12">
      <form className="span-5 flex flex-col gap-4" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="billing">付款方式</label>
          <select id="billing" className="input" value={form.billing} onChange={(e) => setForm({ ...form, billing: e.target.value as Billing })}>
            <option value="month">月付</option><option value="year">年付（含年付小包）</option><option value="once">一次性不限时流量包</option>
          </select>
        </div>
        <div className="form-grid">
          <div className="field"><label htmlFor="budget">{budgetLabel}</label><input id="budget" className="input" inputMode="decimal" type="number" min="1" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="留空不限" aria-describedby="finder-error" /></div>
          <div className="field"><label htmlFor="traffic">{form.billing === 'once' ? '总流量（GB）' : '每月流量（GB）'}</label><input id="traffic" className="input" inputMode="numeric" type="number" min="1" value={traffic} onChange={(e) => setTraffic(e.target.value)} placeholder="留空不限" aria-describedby="finder-error" /></div>
        </div>
        {error && <p id="finder-error" className="error" role="alert">{error}</p>}
        <Checks legend="必须支持的第三方客户端" options={pairs(CLIENTS)} selected={form.clients} onToggle={toggle('clients')} />
        <Checks legend="必须支持的协议" options={pairs(PROTOCOLS)} selected={form.protocols} onToggle={toggle('protocols')} />
        <Checks legend="使用设备" options={PLATFORMS.map((p) => [p, p === '路由' ? '路由器' : p] as const)} selected={form.platforms} onToggle={toggle('platforms')} />
        <Checks legend="节点地区" options={pairs(REGIONS)} selected={form.regions} onToggle={toggle('regions')} />
        <div className="field">
          <label htmlFor="line">线路偏好（硬性条件）</label>
          <select id="line" className="input" value={form.line} onChange={(e) => setForm({ ...form, line: e.target.value as LinePref })}>{LINES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
        <fieldset>
          <legend>订阅与售后（硬性条件）</legend>
          <div className="checks">
            <label><input type="checkbox" checked={form.subscription} onChange={(e) => setForm({ ...form, subscription: e.target.checked })} />需要第三方订阅</label>
            <label><input type="checkbox" checked={form.refundInfo} onChange={(e) => setForm({ ...form, refundInfo: e.target.checked })} />有退款申请渠道</label>
            <label><input type="checkbox" checked={form.fullDaySupport} onChange={(e) => setForm({ ...form, fullDaySupport: e.target.checked })} />全天客服</label>
          </div>
        </fieldset>
        <Checks legend="网络用途（偏好，仅影响排序）" options={USAGE} selected={form.usage} onToggle={toggle('usage')} />
        <div className="actions !mt-0">
          <button className="btn" type="submit">开始匹配</button>
          <button className="btn alt" type="button" onClick={() => { setForm(emptyCriteria); setBudget(''); setTraffic(''); setApplied(null); setError(''); }}>清空</button>
        </div>
      </form>

      <section className="span-7 min-w-0" aria-live="polite">
        {!applied && <div className="notice">填写条件后点击“开始匹配”。留空的项目不参与过滤。</div>}
        {applied && (
          <>
            <h2 className="mb-3">完全符合：{full.length} 个品牌</h2>
            {full.length === 0 && <p className="notice mb-4">没有品牌同时满足全部必要条件。下面列出差距最小的品牌，并标明未满足项。</p>}
            <ul className="flex flex-col gap-4">
              {(full.length ? full : near).map((r) => (
                <li key={r.airport.slug} className="panel">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3><a href={`/airports/${r.airport.slug}/`}>{r.airport.nameZh}</a></h3>
                    <span className={r.full ? 'tag solid' : 'tag'}>{r.full ? '完全符合' : `${r.unmet.length} 项未满足`}</span>
                  </div>
                  {r.plan && r.price !== null && (
                    <p className="mt-2"><strong>{r.plan.name}</strong>：{yuan(r.price)}{billing === 'month' ? '/月' : billing === 'year' ? `/年（折合 ${yuan(Math.round((r.price / 12) * 100) / 100)}/月）` : '（一次性）'}{r.plan.trafficGB ? ` · ${r.plan.trafficGB} GB${billing === 'once' ? '' : '/月'}` : ''}</p>
                  )}
                  {r.confirmed.length > 0 && <><p className="mt-2 font-bold">已确认的条件</p><ul className="bullets text-sm">{r.confirmed.map((x) => <li key={x}>{x}</li>)}</ul></>}
                  {r.unmet.length > 0 && <><p className="mt-2 font-bold">未满足 / 未确认</p><ul className="bullets text-sm">{r.unmet.map((x) => <li key={x}>{x}</li>)}</ul></>}
                  {r.full && r.limits.length > 0 && <><p className="mt-2 font-bold">可能存在的限制</p><ul className="bullets text-sm">{r.limits.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul></>}
                  {r.preferences.length > 0 && <><p className="mt-2 font-bold">偏好参考</p><ul className="bullets text-sm">{r.preferences.map((x) => <li key={x}>{x}</li>)}</ul></>}
                  <div className="actions">
                    <a className="btn alt" href={`/airports/${r.airport.slug}/`}>详细资料</a>
                    {r.full && (r.airport.affiliateUrl ?? r.airport.officialUrl) && <a className="btn" href={(r.airport.affiliateUrl ?? r.airport.officialUrl)!} rel="sponsored nofollow noopener" target="_blank">购买入口（推广链接）</a>}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
