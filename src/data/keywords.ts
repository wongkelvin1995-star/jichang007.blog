// 关键词 ↔ URL 唯一映射。页面的 Title / Description / H1 直接读取本文件；文档由 npm run docs:keywords 生成。
export interface KeywordGroup {
  url: string;
  tier: 'SSS' | 'SS' | 'S' | '兼容知识' | 'A+ 数据' | 'A+ 独家';
  primary: string;
  secondary: string[];
  intent: string;
  title: string;
  description: string;
  h1: string;
  value: string;
  links: string[];
  conflicts: string;
}

export const KEYWORDS = [
  { url: '/', tier: 'SSS', primary: '2027机场推荐', secondary: ['机场推荐2027', '机场推荐', '机场测评', '机场品牌研究', '机场测速', '机场选择指南', '机场007'], intent: '综合决策：想要一份可核对的推荐起点', title: '2027机场推荐 - 机场007｜机场品牌情报、节点实测与选择指南', description: '机场007专注2027机场推荐，通过品牌研究档案、节点测速、线路分析、套餐比较与网络情报探索，帮助用户深入了解不同机场的服务特色，找到适合自身需求的机场。', h1: '2027机场推荐：揭开机场背后的网络真相', value: '全站唯一承接主攻关键词的页面', links: ['/finder/', '/airports/', '/pricing/', '/reports/'], conflicts: '其他页面 Title 一律不以主攻词开头；2027 年度研究文章按细分意图命名并链接回首页' },
  { url: '/guides/how-to-choose/', tier: 'SSS', primary: '机场怎么选', secondary: ['如何选择机场', '机场购买指南', '机场选购指南', '适合自己的机场'], intent: '方法学习：购买前建立判断框架', title: '机场怎么选？七步选购指南与避坑清单｜机场007', description: '如何选择机场：从设备与客户端、流量、预算、线路协议、付款退款到首月验收的七步选购指南，附可直接对照的检查清单和常见误区。', h1: '机场怎么选：七步建立自己的判断框架', value: '决策框架与检查清单', links: ['/finder/', '/tools/traffic-calculator/', '/methodology/'], conflicts: '文章《新手第一单操作清单》聚焦下单流程，链接回本页' },
  { url: '/finder/', tier: 'A+ 独家', primary: '机场智能匹配', secondary: ['机场智能推荐', '机场筛选工具', '机场选择工具', '机场推荐工具', '机场需求分析'], intent: '工具使用：按条件筛出候选', title: '机场智能匹配：按预算、客户端与协议筛选｜机场007', description: '007 机场智能匹配工具：输入预算、流量、付款周期、客户端、协议和节点地区，规则引擎按硬性条件过滤，逐项列出已确认与未满足的条件。', h1: '007 机场智能匹配', value: '可解释的规则匹配，不生成虚假评分', links: ['/pricing/', '/airports/', '/methodology/'], conflicts: '无' },
  { url: '/airports/', tier: 'A+ 独家', primary: '机场品牌档案', secondary: [], intent: '浏览与查找品牌', title: '机场品牌档案目录｜机场007', description: '机场007品牌档案目录：每个品牌一份独立档案，记录线路、节点、协议、套餐价格、流量规则、客户端限制、付款与退款说明以及数据来源。', h1: '机场品牌档案目录', value: '全部品牌的结构化档案入口', links: ['/compare/', '/finder/'], conflicts: '不使用“机场推荐”作主词，避免与首页冲突' },
  { url: '/recommendations/stable/', tier: 'SS', primary: '稳定机场推荐', secondary: [], intent: '关注连通表现', title: '稳定机场推荐：有节点响应记录的品牌｜机场007', description: '稳定机场推荐专题：只收录有带时段节点响应记录的品牌，列出响应数、超时节点与延迟区间，并说明单次记录为何不等于长期稳定。', h1: '稳定机场推荐：先看有记录的，再看记录说明了什么', value: '以响应记录为入选条件', links: ['/reports/', '/nodes/'], conflicts: '“机场稳定性测试”归属 /reports/' },
  { url: '/recommendations/budget/', tier: 'SS', primary: '便宜机场推荐', secondary: [], intent: '低预算入门', title: '便宜机场推荐：按最低月付与年付小包排序｜机场007', description: '便宜机场推荐专题：按周期套餐最低月付价和年付小包价格两张表排序，同时标出对应流量与限制，避免只看标价。', h1: '便宜机场推荐：低价档的真实门槛', value: '最低投入排序', links: ['/pricing/', '/tools/cost-calculator/'], conflicts: '与性价比专题区分：本页看总价' },
  { url: '/recommendations/value/', tier: 'SS', primary: '性价比机场推荐', secondary: [], intent: '看单位成本', title: '性价比机场推荐：按每GB单价计算｜机场007', description: '性价比机场推荐专题：用月付与年付两种口径计算每 GB 流量单价，列出对应套餐，并提示用不完的流量会让实际单价变高。', h1: '性价比机场推荐：把价格换算成每 GB', value: '单位成本排序', links: ['/tools/cost-calculator/', '/compare/'], conflicts: '与便宜专题区分：本页看单价' },
  { url: '/recommendations/dedicated/', tier: 'SS', primary: '专线机场推荐', secondary: [], intent: '要求 IEPL / IPLC', title: '专线机场推荐：IEPL / IPLC 线路资料对照｜机场007', description: '专线机场推荐专题：按品牌资料载明的 IEPL、IPLC 线路列出品牌与适用范围，区分全线专线、部分档位专线与混合线路。', h1: '专线机场推荐：看清哪一档才是专线', value: '线路范围对照', links: ['/protocols/', '/articles/dedicated-vs-normal-line/'], conflicts: '无' },
  { url: '/recommendations/premium/', tier: 'SS', primary: '高端机场推荐', secondary: [], intent: '独享与大流量需求', title: '高端机场推荐：独享带宽与定制线路对照｜机场007', description: '高端机场推荐专题：整理提供独享带宽、独立公网 IP 或定制线路的品牌及其月费、流量与交付说明。', h1: '高端机场推荐：独享与定制方案', value: '独享方案对照', links: ['/compare/', '/contact/'], conflicts: '与大流量专题区分：本页看独享资源' },
  { url: '/recommendations/established/', tier: 'SS', primary: '老牌机场推荐', secondary: [], intent: '看运营时间', title: '老牌机场推荐：按资料记录的成立时间｜机场007', description: '老牌机场推荐专题：仅依据品牌资料记录的成立时间列出 2025 年及以前开始运营的品牌，并说明运营时间不能替代服务质量判断。', h1: '老牌机场推荐：以成立时间记录为准', value: '时间维度筛选', links: ['/airports/', '/methodology/'], conflicts: '无' },
  { url: '/recommendations/high-traffic/', tier: 'SS', primary: '大流量机场推荐', secondary: [], intent: '重度流量需求', title: '大流量机场推荐：每月1000GB以上套餐｜机场007', description: '大流量机场推荐专题：汇总每月 1000 GB 及以上的周期套餐，按月付价与每 GB 单价排序，并附流量需求估算工具。', h1: '大流量机场推荐：1000 GB 以上的周期套餐', value: '大流量套餐对照', links: ['/tools/traffic-calculator/', '/pricing/'], conflicts: '无' },
  { url: '/pricing/', tier: 'SS', primary: '机场套餐推荐', secondary: ['不限时机场推荐', '机场价格比较'], intent: '查询与比较价格', title: '机场套餐价格查询：周期、年付与不限时流量包｜机场007', description: '机场套餐价格查询中心：汇总各品牌周期套餐、年付小包、不限时流量包与独享定制价格，可按类型、流量和预算筛选。', h1: '机场套餐价格查询', value: '全量套餐表', links: ['/compare/', '/finder/'], conflicts: '“机场套餐对比”归属 /compare/' },
  { url: '/compare/', tier: 'A+ 数据', primary: '机场套餐对比', secondary: ['机场流量比较', '机场服务对比'], intent: '少数候选并排比较', title: '机场套餐对比：最多四个品牌并排比较｜机场007', description: '机场套餐对比工具：选择最多四个品牌，并排比较入门价、流量、每 GB 单价、线路、协议、客户端限制、付款与退款说明。', h1: '机场套餐对比', value: '多品牌并排', links: ['/pricing/', '/airports/'], conflicts: '与价格查询页区分：本页以品牌为单位' },
  { url: '/reports/', tier: 'A+ 数据', primary: '机场实测', secondary: ['机场速度测试', '机场稳定性测试'], intent: '查看测试证据', title: '机场实测中心：带日期与时段的测试档案｜机场007', description: '机场实测中心：按品牌归档节点延迟、单节点实测与品牌方测速记录，逐条标注日期、时段、工具、提供方和适用边界。', h1: '机场实测档案中心', value: '测试档案与来源标注', links: ['/nodes/', '/methodology/'], conflicts: '节点级关键词归属 /nodes/' },
  { url: '/nodes/', tier: 'A+ 数据', primary: '机场节点测速', secondary: ['机场延迟测试'], intent: '查节点延迟数字', title: '机场节点测速与延迟数据中心｜机场007', description: '机场节点测速数据中心：按时段汇总节点响应数、地区平均延迟与区间图，注明记录之间时间不同、不能直接排名。', h1: '节点延迟数据中心', value: '地区级延迟图表', links: ['/reports/', '/tools/latency/'], conflicts: '与实测中心区分：本页看数据图' },
  { url: '/intelligence/', tier: 'A+ 独家', primary: '机场情报中心', secondary: ['机场情报'], intent: '追踪变化与公告', title: '机场情报中心：政策变化与优惠公告｜机场007', description: '机场007情报中心：记录品牌客户端政策、优惠码适用范围与实测更新等变化，每条情报注明依据和核查日期。', h1: '机场情报中心', value: '变化记录', links: ['/airports/', '/pricing/'], conflicts: '无' },
  { url: '/clients/clash/', tier: '兼容知识', primary: 'Clash 客户端兼容性', secondary: ['Clash 订阅支持'], intent: '确认兼容性', title: 'Clash 客户端兼容性：品牌资料支持情况｜机场007', description: 'Clash 系客户端兼容性知识：按品牌资料列出点名支持的品牌，附订阅确认问题与订阅安全注意事项。', h1: 'Clash 客户端兼容性与支持品牌', value: '兼容性分级', links: ['/clients/clash-verge/', '/finder/'], conflicts: 'Clash Verge 单独成页' },
  { url: '/clients/v2rayn/', tier: '兼容知识', primary: 'v2rayN 订阅确认', secondary: ['V2Ray 客户端兼容'], intent: '确认兼容性', title: 'v2rayN 与 V2Ray 订阅确认方法｜机场007', description: '当前资料没有品牌点名支持 v2rayN。本页说明协议匹配方法与下单前向官方客服确认的问题清单。', h1: 'v2rayN 订阅确认方法', value: '诚实的兼容状态与确认清单', links: ['/protocols/vless/', '/clients/'], conflicts: '无' },
  { url: '/clients/shadowrocket/', tier: '兼容知识', primary: '小火箭兼容性', secondary: ['Shadowrocket 订阅支持'], intent: '确认兼容性', title: 'Shadowrocket（小火箭）兼容性与导入须知｜机场007', description: '小火箭兼容性知识：资料明确点名支持的品牌、导入前确认项、账号与订阅安全及排错顺序。', h1: 'Shadowrocket（小火箭）兼容性', value: 'iOS 兼容性', links: ['/clients/', '/finder/'], conflicts: '无' },
  { url: '/clients/clash-verge/', tier: '兼容知识', primary: 'Clash Verge 导入指南', secondary: [], intent: '学习操作', title: 'Clash Verge 订阅导入与排查指南｜机场007', description: 'Clash Verge 桌面端订阅导入步骤、系统代理与 TUN 模式区别、常见问题排查，以及资料点名支持的品牌。', h1: 'Clash Verge 导入指南', value: '桌面端导入指南', links: ['/clients/clash/', '/clients/sing-box/'], conflicts: '与 Clash 总页互链' },
  { url: '/clients/sing-box/', tier: '兼容知识', primary: 'sing-box 配置须知', secondary: [], intent: '学习配置', title: 'sing-box 配置格式与导入须知｜机场007', description: 'sing-box 配置格式差异、导入前需要向品牌确认的事项，以及资料点名支持 sing-box 的情况。', h1: 'sing-box 配置与兼容须知', value: '配置差异说明', links: ['/protocols/', '/clients/'], conflicts: '无' },
  { url: '/protocols/shadowsocks/', tier: '兼容知识', primary: 'Shadowsocks 协议', secondary: [], intent: '协议知识', title: 'Shadowsocks 协议说明与品牌支持情况｜机场007', description: 'Shadowsocks 协议是什么、适合什么场景，以及品牌资料中列出支持 Shadowsocks 的机场。', h1: 'Shadowsocks 协议说明', value: '协议知识加支持名单', links: ['/protocols/vless/', '/finder/'], conflicts: '对比类内容放在文章《Shadowsocks与VLESS有什么区别》' },
  { url: '/protocols/vless/', tier: '兼容知识', primary: 'VLESS 协议', secondary: [], intent: '协议知识', title: 'VLESS 协议说明与品牌支持情况｜机场007', description: 'VLESS 协议的设计特点、与 TLS / REALITY 的组合条件，以及品牌资料中列出 VLESS 的服务。', h1: 'VLESS 协议说明', value: '协议知识加支持名单', links: ['/protocols/reality/', '/finder/'], conflicts: '无' },
  { url: '/protocols/reality/', tier: '兼容知识', primary: 'REALITY 技术', secondary: [], intent: '技术知识', title: 'REALITY 技术说明与使用条件｜机场007', description: 'REALITY 解决什么问题、需要哪些客户端与订阅条件，以及目前资料中明确提到 REALITY 的品牌。', h1: 'REALITY 技术说明', value: '严格依据资料列名', links: ['/protocols/vless/', '/articles/reality-use-cases/'], conflicts: '文章聚焦使用场景，本页聚焦技术与品牌' },
  { url: '/faq/', tier: 'S', primary: '机场常见问题', secondary: ['梯子和机场的区别', 'VPN和机场的区别'], intent: '带着具体疑问查答案', title: '机场常见问题60问：价格、流量、订阅与售后｜机场007', description: '机场007常见问题库：按机场选择、套餐价格、流量计算、设备兼容、订阅条件、网络测试、购买风险、续费售后八组直接回答。', h1: '机场选购常见问题库', value: '直接回答；品牌类答案由档案数据生成', links: ['/guides/how-to-choose/', '/'], conflicts: '原“梯子推荐”类同义词不再作为独立目标词' },
  { url: '/rankings/', tier: 'A+ 数据', primary: '机场客观排序', secondary: ['机场数据排序'], intent: '按指标排序', title: '客观数据排序：按成本、流量、兼容与测试证据｜机场007', description: '按预算成本、入门价、每GB单价、最大流量、客户端兼容范围和测试证据对各品牌排序。', h1: '客观数据排序', value: '与编辑推荐顺序分离', links: ['/compare/', '/methodology/'], conflicts: '与首页推荐榜区分：本页无编辑顺序' },
  { url: '/tools/annual-cost/', tier: 'A+ 数据', primary: '机场年度成本计算', secondary: ['优惠后实际价格'], intent: '计算花费', title: '年度成本计算器：按真实套餐比较首年花费｜机场007', description: '按每月用量和年度预算计算各品牌套餐首年成本与每GB单价。', h1: '年度成本计算系统', value: '真实套餐与优惠条件', links: ['/pricing/', '/tools/cost-calculator/'], conflicts: 'cost-calculator 为自填价格计算器' },
] satisfies KeywordGroup[];

export function seoFor(url: string): KeywordGroup {
  const group = KEYWORDS.find((k) => k.url === url);
  if (!group) throw new Error(`关键词映射缺少 URL：${url}`);
  return group;
}
