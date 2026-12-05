const env = (key: string) => (process.env[key] ?? '').trim();

export const SITE = {
  name: '机场007',
  nameEn: 'Airport 007',
  year: '2027',
  slogan: '精准情报，理性选择，找到真正适合你的机场。',
  url: env('SITE_URL').replace(/\/+$/, ''),
  get indexable() { return this.url !== '' && env('ALLOW_INDEXING') === 'true'; },
  bingVerification: env('BING_SITE_VERIFICATION'),
  googleVerification: env('GOOGLE_SITE_VERIFICATION'),
  indexNowKey: env('INDEXNOW_KEY'),
  contactEmail: env('PUBLIC_CONTACT_EMAIL') || 'wongkelvin1995@proton.me',
  ipApi: env('PUBLIC_IP_API'),
};

export const TELEGRAM_URL = 'https://t.me/+psILNCId-WM3Nzg1';

export const AUTHOR = { name: '凯文', role: '作者编辑', path: '/author/' };

export const abs = (path: string) => (SITE.url ? SITE.url + path : path);

export const NAV = [
  { href: '/airports/', label: '品牌档案' },
  { href: '/finder/', label: '智能匹配' },
  { href: '/pricing/', label: '套餐价格' },
  { href: '/compare/', label: '对比' },
  { href: '/reports/', label: '实测报告' },
  { href: '/intelligence/', label: '情报' },
  { href: '/clients/', label: '客户端' },
  { href: '/tools/', label: '工具箱' },
  { href: '/articles/', label: '研究' },
];

export const FOOTER = [
  { title: '情报与决策', links: [['/airports/', '机场品牌目录'], ['/finder/', '007 智能匹配'], ['/compare/', '套餐对比'], ['/rankings/', '客观数据排序'], ['/pricing/', '套餐价格查询'], ['/tools/annual-cost/', '年度成本计算'], ['/guides/how-to-choose/', '机场怎么选']] },
  { title: '专题推荐', links: [['/recommendations/stable/', '稳定机场'], ['/recommendations/budget/', '便宜机场'], ['/recommendations/value/', '性价比机场'], ['/recommendations/dedicated/', '专线机场'], ['/recommendations/premium/', '高端机场'], ['/recommendations/established/', '老牌机场'], ['/recommendations/high-traffic/', '大流量机场']] },
  { title: '数据与知识', links: [['/reports/', '网络实测中心'], ['/nodes/', '节点延迟记录'], ['/clients/', '客户端中心'], ['/protocols/', '协议百科'], ['/tools/', '网络工具箱'], ['/articles/', '研究中心'], ['/faq/', '常见问题']] },
  { title: '本站说明', links: [['/about/', '关于机场007'], ['/author/', '作者编辑：凯文'], ['/selection-criteria/', '编辑推荐原则'], ['/methodology/', '评估标准'], ['/testing-method/', '测试方法'], ['/sources/', '资料来源'], ['/editorial-policy/', '商业合作与推广'], ['/changelog/', '更新日志'], ['/contact/', '联系与纠错'], ['/sitemap/', '网站地图'], ['/privacy/', '隐私政策'], ['/terms/', '使用条款']] },
] as const;
