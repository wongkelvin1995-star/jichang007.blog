// 机场资料 MD → 结构化数据。资料缺失一律记为 null / 空数组，绝不推测补全。
import type { Airport, Benchmark, Coupon, Plan, PlanKind, PriceKey, RegionStat, ThirdParty } from '../../src/lib/types.ts';

export interface Override {
  slug: string;
  rank: number;
  /** 固定档案编号；编辑顺序调整时编号不变 */
  no?: number;
  notFor?: string[];
  /** 资料在正文段落中载明、但没有“支持系统”字段时人工录入 */
  platforms?: string[];
  /** 站长在资料文件之外补充的付款方式 */
  paymentText?: string;
  status?: 'published' | 'draft';
  highlight?: string;
  /** 资料文件未标注更新日期时，记录本站核对该资料的日期 */
  verifiedAt?: string;
  take: string;
  pros: string[];
  cons: string[];
  dataNotes: string[];
}

export interface BrandBlock { title: string; lines: string[] }

export function splitBrands(md: string): BrandBlock[] {
  const lines = md.replace(/\r/g, '').split('\n');
  const starts: number[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (/品牌资料\s*$/.test(lines[i]!) && /^={5,}/.test(lines[i + 1]!)) starts.push(i);
  }
  return starts.map((start, n) => {
    let end = starts[n + 1] ?? lines.length;
    const guide = lines.findIndex((l, i) => i > start && i < end && l.startsWith('# 宽带节点实测图'));
    if (guide > -1) end = guide;
    return { title: lines[start]!.replace(/\s*品牌资料\s*$/, ''), lines: lines.slice(start + 2, end) };
  });
}

function sections(lines: string[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  let key = 'intro';
  for (let i = 0; i < lines.length; i++) {
    const head = /^[一二三四五六七八九十]、(.+)$/.exec(lines[i]!);
    if (head && /^-{5,}/.test(lines[i + 1] ?? '')) { key = head[1]!.trim(); i++; continue; }
    (out[key] ??= []).push(lines[i]!);
  }
  return out;
}

function field(lines: string[], ...keys: string[]): string | null {
  for (const line of lines) {
    for (const key of keys) {
      const m = new RegExp(`^${key}\\s*[：:]\\s*(.*)$`).exec(line.trim());
      if (m && m[1]!.trim()) return m[1]!.trim();
    }
  }
  return null;
}

/** 按顿号/逗号切分，忽略括号内部 */
export function splitList(text: string | null): string[] {
  if (!text) return [];
  const out: string[] = [];
  let depth = 0; let buf = '';
  for (const ch of text) {
    if (ch === '（' || ch === '(') depth++;
    if (ch === '）' || ch === ')') depth--;
    if (depth === 0 && /[、，,]/.test(ch)) { out.push(buf); buf = ''; } else buf += ch;
  }
  out.push(buf);
  return out.map((s) => s.trim()).filter(Boolean);
}

const PRICE_KEYS: Record<string, PriceKey> = { 月付: 'month', 季付: 'quarter', 半年付: 'half', 年付: 'year', 两年付: 'twoYear', 三年付: 'threeYear' };

export function parsePlanLine(line: string, kind: PlanKind): Plan | null {
  const text = line.trim();
  let depth = 0; let cut = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '（') depth++;
    else if (text[i] === '）') depth--;
    else if (text[i] === '：' && depth === 0) { cut = i; break; }
  }
  if (cut < 0) return null;
  const name = text.slice(0, cut).trim();
  const rest = text.slice(cut + 1);
  if (!rest.includes('¥')) return null;
  const t = /([\d.]+)\s*(GB|TB)/.exec(rest);
  const trafficGB = t ? Math.round(Number(t[1]) * (t[2] === 'TB' ? 1000 : 1)) : null;
  const prices: Plan['prices'] = {};
  for (const m of rest.matchAll(/(半年付|两年付|三年付|月付|季付|年付)\s*¥([\d.]+)/g)) prices[PRICE_KEYS[m[1]!]!] = Number(m[2]);
  const perMonth = /¥([\d.]+)\/月/.exec(rest);
  if (perMonth) prices.month = Number(perMonth[1]);
  const perYear = /¥([\d.]+)\/年/.exec(rest);
  if (perYear) prices.year = Number(perYear[1]);
  if (kind === 'data') {
    const once = /¥([\d.]+)/.exec(rest);
    if (once) prices.once = Number(once[1]);
  }
  const note = /（([^（）]*(?:（[^（）]*）)?[^（）]*)）\s*$/.exec(rest)?.[1] ?? null;
  return { name, kind, trafficGB, prices, note };
}

function parsePlans(lines: string[]) {
  const plans: Plan[] = [];
  const longCycleNotes: string[] = [];
  let kind: PlanKind | 'long' | null = null;
  for (const line of lines) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) {
      if (line.startsWith('周期套餐')) kind = 'cycle';
      else if (line.startsWith('长周期')) kind = 'long';
      else if (line.startsWith('年付')) kind = 'annual';
      else if (line.startsWith('不限时')) kind = 'data';
      else if (line.startsWith('独享')) kind = 'custom';
      else throw new Error(`未识别的套餐分组：${line}`);
      continue;
    }
    if (kind === 'long') { longCycleNotes.push(line.trim()); continue; }
    if (!kind) continue;
    const plan = parsePlanLine(line, kind);
    if (!plan) throw new Error(`无法解析套餐行：${line}`);
    plans.push(plan);
  }
  return { plans, longCycleNotes };
}

const PROTOCOLS = ['Shadowsocks', 'VLESS', 'REALITY', 'Trojan', 'Hysteria2'];
const REGION_NAMES = ['香港', '台湾', '日本', '新加坡', '美国', '韩国', '马来西亚', '越南', '菲律宾', '泰国', '印度', '英国', '法国', '德国', '阿根廷', '欧洲'];

function parseNodes(lines: string[]) {
  const regionLine = field(lines, '节点地区') ?? '';
  const regions = REGION_NAMES.filter((r) => regionLine.includes(r));
  const count = /(\d+)(\+?)\s*(?:个)?节点/.exec(regionLine);
  const regionNodes: Record<string, number> = {};
  let dist = (field(lines, '各地区节点数') ?? '').replace(/（[^（）]*）/g, '');
  if (!dist) {
    const at = lines.findIndex((l) => l.startsWith('各地区线路类型'));
    if (at > -1) {
      for (const l of lines.slice(at + 1)) {
        const m = /^\s+(\S+?)：.*x(\d+)节点/.exec(l);
        if (!m) break;
        dist += `${m[1]} ${m[2]}、`;
      }
    }
  }
  for (const m of dist.matchAll(/([一-龥]+)\s*(\d+)/g)) if (REGION_NAMES.includes(m[1]!)) regionNodes[m[1]!] = Number(m[2]);

  let lineText = field(lines, '线路类型');
  const tierAt = lines.findIndex((l) => /^(线路类型（按套餐档位）|各地区线路类型)/.test(l));
  if (!lineText && tierAt > -1) {
    const parts: string[] = [];
    for (const l of lines.slice(tierAt + 1)) { if (!/^\s/.test(l) || !l.trim()) break; parts.push(l.trim().replace(/\s*x\d+节点/, '')); }
    lineText = parts.join('；');
  }
  const lineTypes = ['IEPL', 'IPLC', 'BGP', '中转', '直连'].filter((k) => lineText?.includes(k));
  const protoText = field(lines, '协议') ?? '';
  return {
    regions, regionNodes, lineText, lineTypes,
    nodeCount: count ? Number(count[1]) : null,
    nodeCountApprox: count?.[2] === '+',
    protocols: PROTOCOLS.filter((p) => protoText.includes(p)),
    multiplier: field(lines, '倍率'),
  };
}

export function classifyThirdParty(text: string | null, subscription: string | null): ThirdParty {
  const t = text ?? '';
  if (!t && !subscription) return 'unknown';
  if (/不支持/.test(t)) return 'unsupported';
  if (/不推荐/.test(t)) return 'discouraged';
  if (/必须通过客服/.test(t)) return 'conditional';
  if (/支持|可导入/.test(t)) return 'supported';
  return 'unknown';
}

const CLIENTS: [string, RegExp][] = [
  ['Clash Verge', /Clash Verge/], ['Clash', /Clash(?! Verge)/], ['Mihomo', /Mihomo/], ['Shadowrocket', /Shadowrocket|小火箭/], ['sing-box', /sing-box/], ['v2rayN', /v2rayN/i],
];

function parseCoupon(lines: string[]): Coupon | null {
  const code = field(lines, '优惠码');
  if (!code) return null;
  return { code, discount: field(lines, '折扣'), applies: field(lines, '适用套餐'), excludes: field(lines, '不适用'), limit: field(lines, '使用限制') };
}

function parseAudiences(lines: string[]): string[] {
  const value = field(lines, '适合人群');
  if (value && !/？$/.test(value)) return splitList(value);
  return lines.map((l) => /^[①-⑳]\s*(.+)$/.exec(l.trim())?.[1]).filter((x): x is string => Boolean(x));
}

export function parseAirport(block: BrandBlock, overrides: Record<string, Override>, verifiedAt: string, source: string): { airport: Airport; rank: number; tests: string[] } {
  const s = sections(block.lines);
  const basic = s['基本信息'] ?? [];
  const nameZh = field(basic, '中文名');
  if (!nameZh) throw new Error(`缺少中文名：${block.title}`);
  const o = overrides[nameZh] ?? overrides[block.title];
  if (!o) throw new Error(`overrides.json 缺少品牌：${nameZh}（新品牌需先分配 slug 与编辑排序）`);
  const nodes = parseNodes(s['线路与节点'] ?? []);
  const { plans, longCycleNotes } = parsePlans(s['套餐与价格'] ?? []);
  const client = s['设备与客户端'] ?? [];
  const media = s['流媒体与 AI'] ?? [];
  const service = s['客服与防骗'] ?? [];
  const subscription = field(client, '订阅链接');
  const thirdPartyText = field(client, '第三方客户端');
  const thirdParty = classifyThirdParty(thirdPartyText, subscription);
  const clientText = `${subscription ?? ''} ${thirdPartyText ?? ''}`;
  const namedClients = thirdParty === 'supported' || thirdParty === 'conditional' ? CLIENTS.filter(([, re]) => re.test(clientText)).map(([n]) => n) : [];
  const unlockNotes = media.map((l) => l.trim()).filter((l) => /检测|实测|ChatGPT：|图中|节点的|住宅 IP|原生 IP/.test(l) && !/^说明|^解锁/.test(l));
  const paymentText = o.paymentText ?? field(service, '付款方式');
  const nameEn = field(basic, '英文名', '英文品牌');
  const regionsLabel = nodes.regions.slice(0, 5).join('、');
  const cycle = plans.filter((p) => p.kind === 'cycle' && p.prices.month !== undefined);
  const entry = [...cycle].sort((a, b) => a.prices.month! - b.prices.month!)[0];
  const intro = `${nameZh}${nameEn ? `（${nameEn}）` : ''}：节点覆盖${regionsLabel}等地区，协议为 ${nodes.protocols.join('、') || '资料未列'}${entry ? `，周期套餐月付 ¥${entry.prices.month} 起${entry.trafficGB ? `（每月 ${entry.trafficGB} GB）` : ''}` : ''}。`;
  const airport: Airport = {
    id: `A007-${String(o.no ?? o.rank).padStart(2, '0')}`,
    slug: o.slug,
    status: o.status ?? 'published',
    nameZh, nameEn,
    alias: field(basic, '别名'),
    logo: null,
    founded: field(basic, '成立时间') ?? (/成立于\s*([\d年 月]+月)/.exec((s['intro'] ?? []).join(''))?.[1]?.trim() ?? null),
    intro,
    positioning: field(basic, '品牌定位') ?? '',
    highlight: o.highlight ?? (field(basic, '最大优势')?.includes('34 家') ? null : field(basic, '最大优势')),
    audiences: parseAudiences(basic),
    affiliateUrl: field(basic, '推广链接'),
    officialUrl: field(basic, '官网'),
    ...nodes,
    plans, longCycleNotes,
    trafficRules: (s['流量规则'] ?? []).map((l) => l.trim()).filter(Boolean),
    devices: field(client, '设备数'),
    platforms: o.platforms ?? splitList(field(client, '支持系统')),
    usage: field(client, '使用方式'),
    subscription, thirdPartyText, thirdParty, namedClients,
    streaming: splitList(field(media, '流媒体')),
    aiTools: splitList(field(media, 'AI 工具')),
    unlockNotes,
    coupon: parseCoupon(s['优惠码'] ?? []),
    support: field(service, '客服渠道'),
    supportHours: field(service, '客服时间'),
    refund: field(service, '退款'),
    trial: field(service, '试用'),
    payments: ['支付宝', '微信', 'USDT'].filter((p) => paymentText?.includes(p)),
    paymentText,
    notFor: o.notFor ?? [],
    pros: o.pros, cons: o.cons, take: o.take, dataNotes: o.dataNotes,
    source, verifiedAt: verifiedAt || (o.verifiedAt ?? ''),
  };
  return { airport, rank: o.rank, tests: s['节点测速与实测'] ?? [] };
}

const num = (re: RegExp, text: string): number | null => {
  const m = re.exec(text);
  return m ? Number(m[1]!.replace(/,/g, '')) : null;
};

const emptyRegion = (region: string, nodes: number): RegionStat => ({ region, nodes, responded: null, avg: null, min: null, max: null, speedMbps: null, tlsMs: null, down: null, up: null, jitter: null });

export function parseRegionLine(line: string): RegionStat | null {
  const text = line.trim();
  let m = /^(\S+?)（(\d+) 个(?:，(\d+) 个响应)?）：(?:平均 )?(.*)$/.exec(text);
  if (m) {
    const r = emptyRegion(m[1]!, Number(m[2]));
    const body = m[4]!;
    r.responded = m[3] !== undefined ? Number(m[3]) : r.nodes;
    r.avg = num(/^([\d.]+) ms/, body);
    const range = /（(\d+)–(\d+) ms）/.exec(body);
    r.min = range ? Number(range[1]) : r.avg;
    r.max = range ? Number(range[2]) : r.avg;
    return r;
  }
  m = /^(\S+?)（(\d+) 个节点）：平均速度中位数 [\d.]+ MB\/s（约 ([\d,]+) Mbps），TLS 延迟中位数 (\d+) ms/.exec(text);
  if (m) return { ...emptyRegion(m[1]!, Number(m[2])), speedMbps: Number(m[3]!.replace(/,/g, '')), tlsMs: Number(m[4]) };
  m = /^(\S+?)：下载 ([\d.]+) Mbps \/ 上传 ([\d.]+) Mbps，延迟 ([\d.]+)ms，抖动 ([\d.]+)ms/.exec(text);
  if (m) return { ...emptyRegion(m[1]!, 1), down: Number(m[2]), up: Number(m[3]), avg: Number(m[4]), jitter: Number(m[5]) };
  return null;
}

export function parseBenchmarks(lines: string[], airport: Airport): Benchmark[] {
  const blocks: { kind: string; head: string; body: string[] }[] = [];
  for (const line of lines) {
    const m = /^【(.+?)】(.*)$/.exec(line.trim());
    if (m) blocks.push({ kind: m[1]!, head: m[2]!.trim(), body: [] });
    else if (line.trim()) blocks.at(-1)?.body.push(line);
  }
  const out: Benchmark[] = [];
  for (const b of blocks) {
    const text = b.body.join('\n');
    if (/实测数据：待补充/.test(text)) continue;
    const regions = b.body.map(parseRegionLine).filter((r): r is RegionStat => r !== null);
    const dates = [...b.head.matchAll(/\d{4}-\d{2}-\d{2}/g)].map((m) => m[0]);
    const type = b.kind === '宽带节点实测图' ? 'latency' : b.kind === '品牌方提供测速' ? 'vendor-speed' : b.kind === '品牌方提供连通性检测' ? 'connectivity' : regions.length ? 'multi-region' : 'single';
    const nodeLine = field(b.body, '节点') ?? '';
    const used = new Set(['节点', '数据来源', '协议', '测试工具', '测试线路', '测试网络', '网络时段', '测试节点']);
    const facts: Benchmark['facts'] = [];
    for (const raw of b.body) {
      if (parseRegionLine(raw)) continue;
      const kv = /^([^：｜]{2,24})：(.+)$/.exec(raw.trim());
      if (kv) { if (!used.has(kv[1]!)) facts.push({ label: kv[1]!, value: kv[2]!.trim() }); }
      else if (!/^\s/.test(raw) && !/^各地区延迟/.test(raw) && raw.includes('｜')) facts.push({ label: '读数', value: raw.trim() });
    }
    const suffix = { latency: 'latency', single: 'webmaster', 'multi-region': 'evening', 'vendor-speed': 'vendor-speed', connectivity: 'connectivity' }[type];
    const date = dates[0] ?? null;
    const dateText = /^(.*?)(?:，|北京时间|\s\d{2}:\d{2}|（|\s晚高峰|$)/.exec(b.head)?.[1]?.trim() || (date ?? '日期未标注');
    const time = /(\d{2}:\d{2}(?:–\d{2}:\d{2})?)/.exec(b.head)?.[1] ?? null;
    const testNodes = field(b.body, '测试节点');
    out.push({
      slug: `${airport.slug}-${suffix}${date ? `-${date.replace(/-/g, '')}` : ''}`,
      airport: airport.slug, airportName: airport.nameZh, type,
      date, dateEnd: dates[1] ?? null, dateText, time,
      timezone: type === 'vendor-speed' || type === 'connectivity' ? '资料未注明时区' : '北京时间 UTC+8',
      location: type === 'latency' ? '中国（未注明具体地区）' : type === 'connectivity' ? '新加坡出口' : null,
      network: field(b.body, '测试网络', '测试线路'),
      tool: field(b.body, '测试工具') ?? (type === 'latency' ? '客户端节点延迟测试' : null),
      testNode: type === 'single' ? testNodes : null,
      period: field(b.body, '网络时段') ?? (/晚高峰/.test(b.head) ? '晚高峰' : null),
      providedBy: b.kind.startsWith('品牌方') ? 'vendor' : 'webmaster',
      sourceText: field(b.body, '数据来源') ?? (b.kind.startsWith('品牌方') ? '品牌方提供' : '站长提供'),
      protocol: field(b.body, '协议') ?? (/(VLESS|Shadowsocks) 协议/.exec(text)?.[1] ?? null),
      summary: {
        total: type === 'latency' ? num(/(\d+) 个/, nodeLine) : num(/共 (\d+) 个/, testNodes ?? ''),
        responded: type === 'latency' ? (num(/响应 (\d+) 个/, nodeLine) ?? (/全部(有效)?响应/.test(nodeLine) ? num(/(\d+) 个/, nodeLine) : null)) : null,
        avg: num(/平均延迟 ([\d.]+) ms/, nodeLine), min: num(/最低 (\d+) ms/, nodeLine), max: num(/最高 (\d+) ms/, nodeLine),
        down: type === 'single' ? num(/下载 ([\d.]+) Mbps/, text) : null,
        up: type === 'single' ? num(/上传 ([\d.]+) Mbps/, text) : null,
        latency: type === 'single' ? num(/上传 [\d.]+ Mbps｜延迟 ([\d.]+) ms/, text) : null,
        jitter: type === 'single' ? num(/抖动 ([\d.]+) ms/, text) : null,
        loss: num(/丢包(?:率)?\s*([\d.]+)\s*%/, text),
        samples: num(/样本(?:数|数量)?[：: ]\s*(\d+)/, text),
      },
      regions, nodes: [], facts, image: null,
    });
  }
  return out;
}
