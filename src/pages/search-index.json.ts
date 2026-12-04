import { getAirports, getBenchmarks, getTexts, reportTitle } from '../lib/data.ts';
import { KEYWORDS } from '../data/keywords.ts';
import { TOOLS } from '../data/tools.ts';

export async function GET() {
  const airports = await getAirports();
  const items: { t: string; u: string; k: string; s: string }[] = [
    ...airports.map((a) => ({ t: `${a.nameZh}品牌档案`, u: `/airports/${a.slug}/`, k: '品牌', s: [a.nameZh, a.nameEn, a.alias, a.lineText, ...a.protocols, ...a.namedClients, ...a.plans.map((p) => p.name), ...a.plans.filter((p) => p.kind === 'data').map(() => '不限时')].join(' ') })),
    ...(await getBenchmarks()).map((b) => ({ t: reportTitle(b), u: `/reports/${b.slug}/`, k: '实测', s: `${b.airportName} ${b.tool ?? ''}` })),
    ...(await getTexts('articles')).map((e) => ({ t: e.data.title, u: `/articles/${e.id}/`, k: '文章', s: e.data.description })),
    ...(await getTexts('intelligence')).map((e) => ({ t: e.data.title, u: `/intelligence/${e.id}/`, k: '情报', s: e.data.description })),
    ...KEYWORDS.map((g) => ({ t: g.h1, u: g.url, k: '栏目', s: [g.primary, ...g.secondary].join(' ') })),
    ...TOOLS.map((t) => ({ t: t.name, u: t.href, k: '工具', s: t.desc })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
