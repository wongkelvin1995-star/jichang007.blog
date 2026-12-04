export const TOOLS = [
  { code: 'T-01', href: '/tools/ip-check/', name: 'IP 地址查询', desc: '查看当前出口 IP 与归属地区' },
  { code: 'T-02', href: '/tools/speedtest/', name: '浏览器下载测速', desc: '下载同源测试文件估算下载速度' },
  { code: 'T-03', href: '/tools/latency/', name: 'HTTP 延迟检测', desc: '测量浏览器请求耗时（不是 Ping）' },
  { code: 'T-04', href: '/tools/cost-calculator/', name: '成本与单价计算器', desc: '套餐成本、每 GB 单价、月付年付比较' },
  { code: 'T-05', href: '/tools/traffic-calculator/', name: '流量需求计算器', desc: '按使用场景估算每月流量' },
  { code: 'T-06', href: '/finder/', name: '机场需求匹配', desc: '硬性条件过滤的可解释匹配' },
  { code: 'T-07', href: '/compare/', name: '多品牌套餐对比', desc: '最多四个品牌并排比较' },
  { code: 'T-08', href: '/clients/', name: '客户端兼容性筛选', desc: '按第三方客户端政策分组查看' },
  { code: 'T-09', href: '/tools/annual-cost/', name: '年度成本计算系统', desc: '真实套餐的首年花费与优惠条件' },
  { code: 'T-10', href: '/rankings/', name: '客观数据排序', desc: '按成本、兼容与测试证据排序' },
];

export const CLIENT_PAGES = [
  { slug: 'clash', name: 'Clash', match: ['Clash'] },
  { slug: 'v2rayn', name: 'v2rayN', match: ['v2rayN'] },
  { slug: 'shadowrocket', name: 'Shadowrocket（小火箭）', match: ['Shadowrocket'] },
  { slug: 'clash-verge', name: 'Clash Verge', match: ['Clash Verge'] },
  { slug: 'sing-box', name: 'sing-box', match: ['sing-box'] },
];

export const PROTOCOL_PAGES = [
  { slug: 'shadowsocks', name: 'Shadowsocks' },
  { slug: 'vless', name: 'VLESS' },
  { slug: 'reality', name: 'REALITY' },
];
