export type PlanKind = 'cycle' | 'annual' | 'data' | 'custom';
export type PriceKey = 'month' | 'quarter' | 'half' | 'year' | 'twoYear' | 'threeYear' | 'once';
export type ThirdParty = 'supported' | 'conditional' | 'discouraged' | 'unsupported' | 'unknown';

export interface Plan {
  name: string;
  kind: PlanKind;
  /** cycle / annual / custom 为每月流量；data 为总流量。null 表示资料未给出 */
  trafficGB: number | null;
  prices: Partial<Record<PriceKey, number>>;
  note: string | null;
}

export interface Coupon {
  code: string;
  discount: string | null;
  applies: string | null;
  excludes: string | null;
  limit: string | null;
}

export interface Airport {
  id: string;
  slug: string;
  status: 'published' | 'draft';
  nameZh: string;
  nameEn: string | null;
  alias: string | null;
  logo: string | null;
  founded: string | null;
  intro: string;
  positioning: string;
  highlight: string | null;
  audiences: string[];
  affiliateUrl: string | null;
  officialUrl: string | null;
  regions: string[];
  nodeCount: number | null;
  nodeCountApprox: boolean;
  regionNodes: Record<string, number>;
  lineTypes: string[];
  lineText: string | null;
  protocols: string[];
  multiplier: string | null;
  plans: Plan[];
  longCycleNotes: string[];
  trafficRules: string[];
  devices: string | null;
  platforms: string[];
  usage: string | null;
  subscription: string | null;
  thirdPartyText: string | null;
  thirdParty: ThirdParty;
  namedClients: string[];
  streaming: string[];
  aiTools: string[];
  unlockNotes: string[];
  coupon: Coupon | null;
  support: string | null;
  supportHours: string | null;
  refund: string | null;
  trial: string | null;
  payments: string[];
  paymentText: string | null;
  pros: string[];
  cons: string[];
  notFor: string[];
  take: string;
  dataNotes: string[];
  source: string;
  verifiedAt: string;
}

export type BenchmarkType = 'latency' | 'single' | 'multi-region' | 'vendor-speed' | 'connectivity';

export interface RegionStat {
  region: string;
  nodes: number;
  responded: number | null;
  avg: number | null;
  min: number | null;
  max: number | null;
  /** 仅品牌方测速：平均速度中位数（Mbps）与 TLS 延迟中位数（ms） */
  speedMbps: number | null;
  tlsMs: number | null;
  /** 仅多地区单次实测 */
  down: number | null;
  up: number | null;
  jitter: number | null;
}

export interface NodeReading { region: string; name: string; ms: number | null }

export interface Benchmark {
  slug: string;
  airport: string;
  airportName: string;
  type: BenchmarkType;
  date: string | null;
  dateEnd: string | null;
  dateText: string;
  time: string | null;
  timezone: string;
  location: string | null;
  network: string | null;
  tool: string | null;
  testNode: string | null;
  period: string | null;
  providedBy: 'webmaster' | 'vendor';
  sourceText: string;
  protocol: string | null;
  summary: {
    total: number | null; responded: number | null; avg: number | null; min: number | null; max: number | null;
    down: number | null; up: number | null; latency: number | null; jitter: number | null;
    /** 丢包率（%）与样本数：仅在记录提供时填写 */
    loss: number | null; samples: number | null;
  };
  regions: RegionStat[];
  nodes: NodeReading[];
  facts: { label: string; value: string }[];
  image: { src: string; width: number; height: number; alt: string } | null;
}
