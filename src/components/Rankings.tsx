import { useState } from 'react';
import { SORTS, cheapest, sortRows, type RankRow, type SortKey } from '../lib/rank.ts';
import { yuan } from '../lib/pricing.ts';

export default function Rankings({ rows }: { rows: RankRow[] }) {
  const [key, setKey] = useState<SortKey>('cost');
  const [usage, setUsage] = useState('100');
  const [third, setThird] = useState(false);
  const [dedicated, setDedicated] = useState(false);
  const [tested, setTested] = useState(false);
  const gb = Number(usage) > 0 ? Number(usage) : 0;
  const list = sortRows(rows.filter((r) => (!third || r.thirdParty === 'supported') && (!dedicated || r.dedicated) && (!tested || r.tests > 0) && (key !== 'cost' || cheapest(r, gb))), key, gb);
  return (
    <div>
      <div className="form-grid">
        <div className="field"><label htmlFor="r-sort">排序依据</label><select id="r-sort" className="input" value={key} onChange={(e) => setKey(e.target.value as SortKey)}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="field"><label htmlFor="r-usage">每月用量（GB）</label><input id="r-usage" className="input" type="number" min="1" value={usage} onChange={(e) => setUsage(e.target.value)} />{!gb && <span className="error" role="alert">请输入大于 0 的数字</span>}</div>
      </div>
      <div className="checks mt-3">
        <label><input type="checkbox" checked={third} onChange={(e) => setThird(e.target.checked)} />只看资料支持第三方客户端</label>
        <label><input type="checkbox" checked={dedicated} onChange={(e) => setDedicated(e.target.checked)} />只看载明 IEPL / IPLC</label>
        <label><input type="checkbox" checked={tested} onChange={(e) => setTested(e.target.checked)} />只看有测试记录</label>
      </div>
      <p className="muted mt-2" role="status">{list.length ? `显示 ${list.length} 个品牌` : '没有符合条件的品牌。'}</p>
      <div className="table-wrap mt-2">
        <table className="data stack">
          <thead><tr><th scope="col">序 / 品牌</th><th scope="col">最低首年成本</th><th scope="col">入门月付</th><th scope="col">最低单价</th><th scope="col">最大流量</th><th scope="col">客户端</th><th scope="col">测试证据</th></tr></thead>
          <tbody>{list.map((r, i) => { const c = cheapest(r, gb); return (
            <tr key={r.slug}>
              <th scope="row">{i + 1}. <a href={`/airports/${r.slug}/`}>{r.name}</a></th>
              <td data-label="最低首年成本">{c ? `${yuan(c.annual)}（${c.plan}）` : '无满足用量的周期方案'}</td>
              <td data-label="入门月付">{r.entry !== null ? yuan(r.entry) : '—'}</td>
              <td data-label="最低单价">{r.perGB !== null ? `¥${r.perGB.toFixed(3)}/GB` : '—'}</td>
              <td data-label="最大流量">{r.maxTraffic} GB/月</td>
              <td data-label="客户端">{r.thirdLabel}{r.clients.length ? `（${r.clients.join('、')}）` : ''}</td>
              <td data-label="测试证据">{r.tests ? `${r.tests} 条（站长 ${r.ownTests}），最近 ${r.latestTest}；${r.testNote}` : '暂无'}</td>
            </tr>
          ); })}</tbody>
        </table>
      </div>
    </div>
  );
}
