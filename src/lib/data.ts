import { getCollection, type CollectionEntry } from 'astro:content';
import editorial from '../data/rankings/editorial.json';
import type { Airport, Benchmark } from './types.ts';

/** 已发布品牌，按站长编辑推荐顺序 */
export async function getAirports(): Promise<Airport[]> {
  const list = (await getCollection('airports', (e) => e.data.status === 'published')).map((e) => e.data as Airport);
  const order = editorial.order;
  return list.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}

/** 测试记录，按测试日期倒序 */
export async function getBenchmarks(): Promise<Benchmark[]> {
  const list = (await getCollection('benchmarks')).map((e) => e.data as Benchmark);
  return list.sort((a, b) => (b.dateEnd ?? b.date ?? '').localeCompare(a.dateEnd ?? a.date ?? '') || (a.time ?? '').localeCompare(b.time ?? ''));
}

export const BENCHMARK_TYPE: Record<Benchmark['type'], string> = {
  latency: '分时段节点延迟', single: '站长单节点实测', 'multi-region': '站长多地区实测', 'vendor-speed': '品牌方提供测速', connectivity: '品牌方连通性检测',
};

export const reportTitle = (b: Benchmark) => `${b.airportName}${BENCHMARK_TYPE[b.type]}记录（${b.date ?? b.dateText}${b.time && b.type === 'latency' ? ` ${b.time}` : ''}）`;

type TextName = 'articles' | 'intelligence' | 'protocols' | 'clients' | 'guides';
export async function getTexts<N extends TextName>(name: N): Promise<CollectionEntry<N>[]> {
  const list = await getCollection(name, (e: CollectionEntry<N>) => !e.data.draft);
  return list.sort((a, b) => a.data.order - b.data.order || b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
