import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const price = z.number().positive().optional();
const nullable = z.string().nullable();
const strings = z.array(z.string());

const airports = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/airports' }),
  schema: z.object({
    id: z.string().regex(/^A007-\d{2}$/), slug: z.string().regex(/^[a-z0-9-]+$/), status: z.enum(['published', 'draft']),
    nameZh: z.string().min(1), nameEn: nullable, alias: nullable, logo: nullable, founded: nullable,
    intro: z.string(), positioning: z.string(), highlight: nullable, audiences: strings,
    affiliateUrl: z.url().nullable(), officialUrl: z.url().nullable(),
    regions: strings, nodeCount: z.number().int().positive().nullable(), nodeCountApprox: z.boolean(), regionNodes: z.record(z.string(), z.number()),
    lineTypes: strings, lineText: nullable, protocols: strings, multiplier: nullable,
    plans: z.array(z.object({
      name: z.string(), kind: z.enum(['cycle', 'annual', 'data', 'custom']), trafficGB: z.number().positive().nullable(),
      prices: z.object({ month: price, quarter: price, half: price, year: price, twoYear: price, threeYear: price, once: price }).strict(),
      note: nullable,
    })).min(1),
    longCycleNotes: strings, trafficRules: strings, devices: nullable, platforms: strings, usage: nullable,
    subscription: nullable, thirdPartyText: nullable, thirdParty: z.enum(['supported', 'conditional', 'discouraged', 'unsupported', 'unknown']),
    namedClients: strings, streaming: strings, aiTools: strings, unlockNotes: strings,
    coupon: z.object({ code: z.string(), discount: nullable, applies: nullable, excludes: nullable, limit: nullable }).nullable(),
    support: nullable, supportHours: nullable, refund: nullable, trial: nullable, payments: strings, paymentText: nullable,
    notFor: strings, pros: strings, cons: strings, take: z.string(), dataNotes: strings, source: z.string(), verifiedAt: z.string(),
  }),
});

const num = z.number().nullable();

const benchmarks = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/data/benchmarks' }),
  schema: z.object({
    slug: z.string(), airport: z.string(), airportName: z.string(),
    type: z.enum(['latency', 'single', 'multi-region', 'vendor-speed', 'connectivity']),
    date: nullable, dateEnd: nullable, dateText: z.string(), time: nullable, timezone: z.string(),
    location: nullable, network: nullable, tool: nullable, testNode: nullable, period: nullable,
    providedBy: z.enum(['webmaster', 'vendor']), sourceText: z.string(), protocol: nullable,
    summary: z.object({ total: num, responded: num, avg: num, min: num, max: num, down: num, up: num, latency: num, jitter: num, loss: num, samples: num }),
    regions: z.array(z.object({ region: z.string(), nodes: z.number(), responded: num, avg: num, min: num, max: num, speedMbps: num, tlsMs: num, down: num, up: num, jitter: num })),
    nodes: z.array(z.object({ region: z.string(), name: z.string(), ms: num })),
    facts: z.array(z.object({ label: z.string(), value: z.string() })),
    image: z.object({ src: z.string(), width: z.number(), height: z.number(), alt: z.string().min(1) }).nullable(),
  }),
});

const knowledge = z.object({
  title: z.string().min(8).max(60),
  description: z.string().min(40).max(160),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  author: z.string().default('凯文'),
  category: z.enum(['年度推荐研究', '套餐与消费研究', '网络与测试研究', '设备与兼容研究', '用户决策与风险研究']).optional(),
  order: z.number().default(100),
  draft: z.boolean().default(false),
  related: z.array(z.object({ title: z.string(), href: z.string().startsWith('/') })).default([]),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  sources: z.array(z.string()).default([]),
});

const text = (name: string) => defineCollection({ loader: glob({ pattern: '**/*.{md,mdx}', base: `./src/content/${name}` }), schema: knowledge });

export const collections = {
  airports,
  benchmarks,
  articles: text('articles'),
  intelligence: text('intelligence'),
  protocols: text('protocols'),
  clients: text('clients'),
  guides: text('guides'),
};
