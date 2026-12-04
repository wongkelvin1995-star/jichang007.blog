// 手动录入的测试记录（imports/tests/*.json）。缺失字段一律为 null，不做补全。
import type { Benchmark, BenchmarkType, NodeReading, RegionStat } from '../../src/lib/types.ts';

const TYPES: BenchmarkType[] = ['latency', 'single', 'multi-region', 'vendor-speed', 'connectivity'];

export interface ManualRecord {
  airport: string; type: BenchmarkType; date: string; providedBy: 'webmaster' | 'vendor'; tool: string; sourceText: string;
  time?: string; timezone?: string; location?: string; network?: string; testNode?: string; period?: string; protocol?: string;
  summary?: Partial<Benchmark['summary']>;
  regions?: (Partial<RegionStat> & { region: string; nodes: number })[];
  nodes?: NodeReading[];
  facts?: Benchmark['facts'];
}

export function normalizeManual(input: ManualRecord, airportName: string, file: string): Benchmark {
  const problems: string[] = [];
  if (!TYPES.includes(input.type)) problems.push('type');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? '')) problems.push('date');
  if (!['webmaster', 'vendor'].includes(input.providedBy)) problems.push('providedBy');
  if (!input.tool) problems.push('tool');
  if (!input.sourceText) problems.push('sourceText');
  const loss = input.summary?.loss;
  if (loss != null && !(loss >= 0 && loss <= 100)) problems.push('summary.loss');
  if (problems.length) throw new Error(`${file} 字段缺失或无效：${problems.join('、')}`);
  const empty: Benchmark['summary'] = { total: null, responded: null, avg: null, min: null, max: null, down: null, up: null, latency: null, jitter: null, loss: null, samples: null };
  const suffix = { latency: 'latency', single: 'webmaster', 'multi-region': 'multi', 'vendor-speed': 'vendor-speed', connectivity: 'connectivity' }[input.type];
  return {
    slug: `${input.airport}-${suffix}-${input.date.replace(/-/g, '')}${input.time ? `-${input.time.slice(0, 5).replace(':', '')}` : ''}`,
    airport: input.airport, airportName, type: input.type, date: input.date, dateEnd: null, dateText: input.date,
    time: input.time ?? null, timezone: input.timezone ?? '北京时间 UTC+8', location: input.location ?? null, network: input.network ?? null,
    tool: input.tool, testNode: input.testNode ?? null, period: input.period ?? null, providedBy: input.providedBy, sourceText: input.sourceText, protocol: input.protocol ?? null,
    summary: { ...empty, ...input.summary },
    regions: (input.regions ?? []).map((r) => ({ responded: null, avg: null, min: null, max: null, speedMbps: null, tlsMs: null, down: null, up: null, jitter: null, ...r })),
    nodes: input.nodes ?? [], facts: input.facts ?? [], image: null,
  };
}
