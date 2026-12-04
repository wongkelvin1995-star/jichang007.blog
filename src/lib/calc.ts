export const unitCost = (price: number, gb: number) => price / gb;

/** 实际使用单价：只有用掉的流量才有价值 */
export const effectiveUnitCost = (price: number, quota: number, used: number) => price / Math.min(quota, used);

export function compareBilling(monthly: number, yearly: number, months: number) {
  const byMonth = monthly * months;
  const byYear = yearly * Math.ceil(months / 12);
  return { byMonth, byYear, saving: byMonth - byYear, breakEvenMonths: Math.ceil(yearly / monthly) };
}

/** 每小时 / 每次流量经验值（GB），粗略估算 */
export const USAGE_RATES = [
  { key: 'web', label: '网页与社交（小时/天）', gb: 0.15, max: 24 },
  { key: 'sd', label: '720p 视频（小时/天）', gb: 1, max: 24 },
  { key: 'hd', label: '1080p 视频（小时/天）', gb: 2.5, max: 24 },
  { key: 'uhd', label: '4K 视频（小时/天）', gb: 7, max: 24 },
  { key: 'meet', label: '视频会议（小时/天）', gb: 1.2, max: 24 },
  { key: 'download', label: '下载与同步（GB/天）', gb: 1, max: 1000 },
] as const;

export function monthlyTraffic(input: Record<string, number>, headroom = 0.2) {
  const base = USAGE_RATES.reduce((sum, r) => sum + (input[r.key] ?? 0) * r.gb, 0) * 30;
  return { base: Math.round(base), recommended: Math.ceil(base * (1 + headroom)) };
}
