import { useEffect, useState } from 'react';

export interface CompareItem { slug: string; name: string; entry: number; traffic: number; third: boolean; dedicated: boolean; tested: boolean; rows: string[] }

type Order = 'editorial' | 'price' | 'traffic';

export default function Compare({ items, labels }: { items: CompareItem[]; labels: string[] }) {
  const [chosen, setChosen] = useState<string[]>(items.slice(0, 2).map((i) => i.slug));
  const [message, setMessage] = useState('');
  const [order, setOrder] = useState<Order>('editorial');
  const [filters, setFilters] = useState({ third: false, dedicated: false, tested: false });

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('a')?.split(',').filter((s) => items.some((i) => i.slug === s)).slice(0, 4);
    if (wanted?.length) setChosen(wanted);
  }, [items]);

  function toggle(slug: string) {
    if (chosen.includes(slug)) { setChosen(chosen.filter((s) => s !== slug)); setMessage(''); }
    else if (chosen.length >= 4) setMessage('最多同时比较 4 个品牌，请先取消一个。');
    else { setChosen([...chosen, slug]); setMessage(''); }
  }

  const options = items
    .filter((i) => (!filters.third || i.third) && (!filters.dedicated || i.dedicated) && (!filters.tested || i.tested))
    .sort((a, b) => (order === 'price' ? a.entry - b.entry : order === 'traffic' ? b.traffic - a.traffic : 0));
  const picked = chosen.map((s) => items.find((i) => i.slug === s)!);
  const list = order === 'editorial' ? picked : [...picked].sort((a, b) => (order === 'price' ? a.entry - b.entry : b.traffic - a.traffic));

  return (
    <div>
      <div className="form-grid mb-3">
        <div className="field"><label htmlFor="cmp-order">排序</label><select id="cmp-order" className="input" value={order} onChange={(e) => setOrder(e.target.value as Order)}><option value="editorial">默认（候选按编辑顺序）</option><option value="price">入门月付从低到高</option><option value="traffic">最大流量从高到低</option></select></div>
        <div className="checks self-end">
          <label><input type="checkbox" checked={filters.third} onChange={(e) => setFilters({ ...filters, third: e.target.checked })} />支持第三方客户端</label>
          <label><input type="checkbox" checked={filters.dedicated} onChange={(e) => setFilters({ ...filters, dedicated: e.target.checked })} />载明专线</label>
          <label><input type="checkbox" checked={filters.tested} onChange={(e) => setFilters({ ...filters, tested: e.target.checked })} />有测试记录</label>
        </div>
      </div>
      <fieldset className="mb-4">
        <legend>选择 2–4 个品牌（候选 {options.length} 个，已选 {chosen.length} 个）</legend>
        <div className="checks">{options.map((i) => <label key={i.slug}><input type="checkbox" checked={chosen.includes(i.slug)} onChange={() => toggle(i.slug)} />{i.name}</label>)}{options.length === 0 && <p>没有符合筛选条件的品牌。</p>}</div>
      </fieldset>
      {message && <p className="error mb-4" role="alert">{message}</p>}
      <h2 className="sr-only">对比结果</h2>
      {list.length < 2 ? <p className="notice" role="status">请至少选择 2 个品牌。</p> : (
        <>
          <div className="table-wrap hidden lg:block">
            <table className="data" style={{ tableLayout: 'fixed' }}>
              <thead><tr><th scope="col" style={{ width: '9rem' }}>项目</th>{list.map((i) => <th scope="col" key={i.slug}><a href={`/airports/${i.slug}/`}>{i.name}</a></th>)}</tr></thead>
              <tbody>{labels.map((label, n) => <tr key={label}><th scope="row">{label}</th>{list.map((i) => <td key={i.slug}>{i.rows[n]}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <div className="flex flex-col gap-4 lg:hidden">
            {labels.map((label, n) => (
              <section key={label} className="panel !p-3">
                <h3 className="!text-base mb-1">{label}</h3>
                <dl>{list.map((i) => <div key={i.slug} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2 border-t border-line py-1.5"><dt className="font-bold"><a href={`/airports/${i.slug}/`}>{i.name}</a></dt><dd>{i.rows[n]}</dd></div>)}</dl>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
