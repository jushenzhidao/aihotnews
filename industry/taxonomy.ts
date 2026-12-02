// 这个行业的分类体系：类别、标签词表、机构与公司名录，以及防止张冠李戴的身份词典。
// 模型按这里的词表打标签，主题页（topics.json）按标签归类，筛选栏按类别分组。
// 换行业时：类别的 key 会出现在网址里（/all?category=…），上线后就不要再改；标签和名录可以随时增减。

/**
 * 网页上的类别（筛选栏、卡片角标、RSS 分类订阅）。key 是网址和接口里的身份，上线后不要改。
 * section 是日报里的分节标题（几个类别可以共用一节，按这里的顺序排）；guide 告诉结构抽取模型这一类收什么、
 * 和相邻类别的边界在哪（总的归类原则写在 prompts/structure.md 里）。
 * commentary 标出评论类（解读、观点）：日报写过的事又有评论类的后续报道，只占一行快讯（报道它的信源够多时除外）。
 * 没归上类的资料在日报里放进第一个 key 为 industry 的类别所在的节（这里是“公司”）。
 * tagColor 是飞书推送卡片里跟在标题后面的这一类小标签的颜色（飞书 text_tag 的颜色名）。
 * feedLabel 是分类 RSS 标题里的名字（不写就用 label）。公开接口、RSS 和 MCP 里要把一类并进另一类发布，写在站点设置里（site/site.ts 的 PUBLIC_CATEGORIES）。
 */
export const CATEGORIES = [
  { key: "macro", tagColor: "indigo", label: "宏观", feedLabel: "宏观政策", section: "宏观与政策", guide: "货币政策、财政政策、监管取向、经济数据、央行与官员表态，以及国际经济与地缘事件对资产价格的影响。具体公司的经营动作归公司，单一资产的价格波动归市场。" },
  { key: "market", tagColor: "turquoise", label: "市场", feedLabel: "市场行情", section: "市场与资产", guide: "股票、债券、外汇、大宗商品与加密资产的行情、资金面、估值和交易结构变化：指数与关键资产的异动、资金流向、涨跌幅与波动率、市场制度与交易规则。公司自身的经营事件归公司。" },
  { key: "industry", tagColor: "orange", label: "公司", feedLabel: "公司动态", section: "公司与产业", guide: "上市公司与金融机构的经营事件：业绩与指引、并购、融资、IPO、分红回购、人事、违约与风险处置、产能与订单。宏观政策归宏观，纯粹的价格波动归市场。" },
  { key: "regulation", tagColor: "red", label: "监管", feedLabel: "监管动态", section: "监管与合规", guide: "监管机构发布的规则、征求意见、立案调查、行政处罚、市场禁入、交易所纪律处分与诉讼判决。政策取向与货币财政取向归宏观，这里收可落到具体对象和条款的监管动作。" },
  { key: "research", tagColor: "violet", label: "研报", feedLabel: "研报与评级", section: "研报与数据", guide: "券商、投行、评级机构与智库的研究报告、目标价与评级调整、行业数据测算、资金流与仓位统计。官方统计口径的经济数据归宏观。" },
  { key: "opinion", tagColor: "purple", label: "观点", feedLabel: "观点", section: "观点与解读", guide: "重点是作者的解释、判断、主张、预测、评论或访谈观点。讨论市场不自动归市场，作者是名人不自动归观点。", commentary: true },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * 这个行业最受关注的一类发布（AI 行业是新模型）：日报报头的“N 个新模型”、改分类后修订已出的报告都按它数。
 * category 是类别，tag 是标签，两者都对上才算；unit 接在数字后面。
 * 没有这样一类的行业设成 null，报头就不显示这个数。财经行业的发布太分散（政策、数据、财报各有节奏），这里不设。
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = null;

/** 周报月报的总述可以直接写、不必在报道里找到出处的行业通用词（小写）。站名会自动算进去。 */
export const PLAIN_TERMS: readonly string[] = ["a股", "h股", "ipo", "etf", "cpi", "ppi", "gdp", "lpr", "mlf", "omo", "基点", "同比", "环比"];

/**
 * 内容理解一步给每篇资料判的“内容类型”（写在 prompts/content-understanding.md 里，改了类型要同步改那份提示词）。
 * 评分提示词（prompts/selection-score.md）按类型给五个维度不同的权重。
 */
export const ITEM_TYPES = ["policy_decision", "macro_data", "market_move", "company_event", "research_report", "opinion_analysis", "explainer"] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "政策/监管", "宏观数据", "市场行情", "公司业绩", "并购/融资", "IPO/上市", "研报/评级", "人事变动", "风险事件", "产业链", "观点", "其他",
] as const;

/** 可选的主题标签。 */
export const TOPIC_TAGS = [
  "A股", "港股", "美股", "中概股", "债券", "外汇", "大宗商品", "黄金", "原油", "加密货币", "房地产", "银行", "券商", "保险", "基金", "利率", "通胀", "科技股", "并购重组",
] as const;

/** 可选的实体标签（机构、公司、市场基础设施）。 */
export const ENTITY_TAGS = ["美联储", "中国人民银行", "证监会", "财政部", "国家统计局", "欧洲央行", "SEC", "英伟达", "苹果", "特斯拉", "阿里巴巴", "腾讯", "贵州茅台", "宁德时代", "伯克希尔"] as const;

/** 模型常写的近义词，统一成词表里的写法。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  货币政策: "政策/监管", 财政政策: "政策/监管", 监管: "政策/监管", 法规: "政策/监管", 政策: "政策/监管", 处罚: "政策/监管", 合规: "政策/监管",
  经济数据: "宏观数据", 数据发布: "宏观数据", 通胀数据: "宏观数据", 统计数据: "宏观数据",
  行情: "市场行情", 股市: "市场行情", 债市: "市场行情", 汇市: "市场行情", 大宗: "市场行情", 资金面: "市场行情", 行情播报: "市场行情",
  财报: "公司业绩", 业绩: "公司业绩", 财报季: "公司业绩", 经营业绩: "公司业绩",
  融资: "并购/融资", 收购: "并购/融资", 并购: "并购/融资", 投资: "并购/融资", 增发: "并购/融资",
  上市: "IPO/上市", IPO: "IPO/上市", 新股: "IPO/上市", 招股: "IPO/上市",
  研报: "研报/评级", 评级: "研报/评级", 目标价: "研报/评级", 评级调整: "研报/评级",
  高管: "人事变动", 任命: "人事变动", 离职: "人事变动", 辞职: "人事变动",
  违约: "风险事件", 爆雷: "风险事件", 风险: "风险事件", 债务危机: "风险事件", 暴雷: "风险事件",
  供应链: "产业链", 产能: "产业链",
  评论: "观点", 解读: "观点", 访谈: "观点", 预测: "观点",
  创业: "其他", 科技: "其他", 国际: "其他", 社会: "其他",
};

/** 网页前端展示的标签名：把内部斜杠写法换成自然短词，null 表示不对读者展示（存储、接口与后台仍保留原标签）。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "政策/监管": "政策",
  "并购/融资": "并购",
  "IPO/上市": "IPO",
  "研报/评级": "研报",
  "公司业绩": "财报",
  "市场行情": "行情",
  "风险事件": "风险",
};

// ── 机构与公司 ──────────────────────────────────────────────────────────────────────────

/**
 * 公司 / 机构主题：id → 显示名、卡片上显示的标签（null 表示只用 entity:<id> 归类）、别名。
 * aliases 给结构抽取模型看；orgNames 是这家机构发消息时开头用的组织名（机构、公司、团队），
 * 在它自己的主题页上读者知道说的是谁，可以省去；otherNames 是其他称呼（官方账号名、子品牌、常用简称）。
 * 所有这些名字都用来认出说的是哪家机构，比如把事实的主体对到发布方。
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  pboc: { name: "中国人民银行", displayTag: "央行", aliases: ["中国人民银行", "央行", "人民银行", "PBoC"], orgNames: ["中国人民银行", "人民银行"], otherNames: ["中国央行", "央行网站"] },
  fed: { name: "美联储", displayTag: "美联储", aliases: ["美联储", "Federal Reserve", "Fed", "FOMC"], orgNames: ["美联储", "联邦储备委员会", "Federal Reserve"], otherNames: ["美联储主席", "纽约联储"] },
  ecb: { name: "欧洲央行", displayTag: null, aliases: ["欧洲央行", "ECB", "European Central Bank"], orgNames: ["欧洲央行", "ECB"] },
  boj: { name: "日本央行", displayTag: null, aliases: ["日本央行", "日本银行", "BOJ", "Bank of Japan"], orgNames: ["日本央行", "日本银行", "Bank of Japan"] },
  boe: { name: "英国央行", displayTag: null, aliases: ["英国央行", "英格兰银行", "BOE", "Bank of England"], orgNames: ["英国央行", "英格兰银行", "Bank of England"] },
  mof: { name: "财政部", displayTag: null, aliases: ["财政部", "中国财政部", "Ministry of Finance"], orgNames: ["财政部"], otherNames: ["财政部国库司"] },
  nbs: { name: "国家统计局", displayTag: null, aliases: ["国家统计局", "统计局", "NBS"], orgNames: ["国家统计局"], otherNames: ["国家统计局新闻办"] },
  csrc: { name: "证监会", displayTag: "证监会", aliases: ["证监会", "中国证监会", "CSRC"], orgNames: ["中国证监会", "证监会"], otherNames: ["证监会新闻发言人", "证监会发行监管部"] },
  nfra: { name: "金融监管总局", displayTag: null, aliases: ["金融监管总局", "国家金融监督管理总局", "银保监会", "NFRA"], orgNames: ["国家金融监督管理总局", "金融监管总局", "银保监会"] },
  safe: { name: "国家外汇管理局", displayTag: null, aliases: ["国家外汇管理局", "外汇局", "SAFE"], orgNames: ["国家外汇管理局", "外汇局"] },
  sse: { name: "上交所", displayTag: null, aliases: ["上交所", "上海证券交易所", "SSE"], orgNames: ["上海证券交易所", "上交所"] },
  szse: { name: "深交所", displayTag: null, aliases: ["深交所", "深圳证券交易所", "SZSE"], orgNames: ["深圳证券交易所", "深交所"] },
  hkex: { name: "港交所", displayTag: null, aliases: ["港交所", "香港交易所", "HKEX"], orgNames: ["香港交易所", "港交所"] },
  sec: { name: "美国 SEC", displayTag: null, aliases: ["SEC", "美国证券交易委员会", "Securities and Exchange Commission"], orgNames: ["SEC", "U.S. Securities and Exchange Commission"] },
  imf: { name: "IMF", displayTag: null, aliases: ["IMF", "国际货币基金组织", "International Monetary Fund"], orgNames: ["IMF", "国际货币基金组织"] },
  nvidia: { name: "英伟达", displayTag: "英伟达", aliases: ["英伟达", "NVIDIA", "Nvidia"], orgNames: ["NVIDIA", "英伟达"] },
  apple: { name: "苹果", displayTag: "苹果", aliases: ["苹果", "Apple"], orgNames: ["Apple", "苹果"] },
  microsoft: { name: "微软", displayTag: "微软", aliases: ["微软", "Microsoft"], orgNames: ["Microsoft", "微软"] },
  tesla: { name: "特斯拉", displayTag: "特斯拉", aliases: ["特斯拉", "Tesla"], orgNames: ["Tesla", "特斯拉"] },
  alibaba: { name: "阿里巴巴", displayTag: "阿里", aliases: ["阿里巴巴", "阿里", "Alibaba", "阿里云"], orgNames: ["阿里巴巴", "Alibaba", "阿里云"] },
  tencent: { name: "腾讯", displayTag: "腾讯", aliases: ["腾讯", "Tencent"], orgNames: ["腾讯", "Tencent"] },
  berkshire: { name: "伯克希尔", displayTag: null, aliases: ["伯克希尔", "Berkshire Hathaway", "哈撒韦"], orgNames: ["伯克希尔", "Berkshire Hathaway"] },
  jpmorgan: { name: "摩根大通", displayTag: null, aliases: ["摩根大通", "JPMorgan", "小摩"], orgNames: ["摩根大通", "JPMorgan"] },
  goldman: { name: "高盛", displayTag: null, aliases: ["高盛", "Goldman Sachs"], orgNames: ["高盛", "Goldman Sachs"] },
  blackrock: { name: "贝莱德", displayTag: null, aliases: ["贝莱德", "BlackRock"], orgNames: ["贝莱德", "BlackRock"] },
  moutai: { name: "贵州茅台", displayTag: null, aliases: ["贵州茅台", "茅台", "Kweichow Moutai"], orgNames: ["贵州茅台", "茅台"] },
  catl: { name: "宁德时代", displayTag: null, aliases: ["宁德时代", "CATL"], orgNames: ["宁德时代", "CATL"] },
  cmb: { name: "招商银行", displayTag: null, aliases: ["招商银行", "招行", "China Merchants Bank"], orgNames: ["招商银行", "招行"] },
  pingan: { name: "中国平安", displayTag: null, aliases: ["中国平安", "平安", "Ping An"], orgNames: ["中国平安", "平安集团"] },
};

/**
 * 身份词典：摘要和标题里出现的机构，必须在原文里也出现过，否则退回原标题、丢掉摘要（防止模型张冠李戴）。
 * 财经行业最典型的是把政策按错央行、把处罚按错监管机构，这里保留主要机构。行业没有这个问题时可以留空数组。
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "pboc", name: "中国人民银行", patterns: [/中国人民银行|人民银行|中国央行|\bpboc\b/i] },
  { id: "fed", name: "美联储", patterns: [/美联储|联邦储备|\bfed\b|\bfomc\b|federal reserve/i] },
  { id: "ecb", name: "欧洲央行", patterns: [/欧洲央行|欧洲中央银行|\becb\b/i] },
  { id: "boj", name: "日本央行", patterns: [/日本央行|日本银行|\bboj\b/i] },
  { id: "boe", name: "英国央行", patterns: [/英国央行|英格兰银行|\bboe\b|bank of england/i] },
  { id: "csrc", name: "证监会", patterns: [/证监会|\bcsrc\b/i] },
  { id: "nfra", name: "金融监管总局", patterns: [/金融监管总局|银保监会|国家金融监督管理总局|\bnfra\b/i] },
  { id: "mof", name: "财政部", patterns: [/财政部/i, /ministry of finance/i] },
  { id: "nbs", name: "国家统计局", patterns: [/国家统计局|\bnbs\b/i] },
  { id: "safe", name: "国家外汇管理局", patterns: [/外汇局|国家外汇管理局|\bsafe\b/i] },
  { id: "sse", name: "上交所", patterns: [/上交所|上海证券交易所/i] },
  { id: "szse", name: "深交所", patterns: [/深交所|深圳证券交易所/i] },
  { id: "hkex", name: "港交所", patterns: [/港交所|香港交易所|\bhkex\b/i] },
  { id: "sec", name: "美国 SEC", patterns: [/\bsec\b|美国证券交易委员会|securities and exchange commission/i] },
  { id: "nvidia", name: "英伟达", patterns: [/英伟达|\bnvidia\b/i] },
  { id: "apple", name: "苹果", patterns: [/\bapple\b|苹果公司|苹果(?:财报|股价|市值|供应链)/] },
  { id: "microsoft", name: "微软", patterns: [/微软|\bmicrosoft\b/i] },
  { id: "tesla", name: "特斯拉", patterns: [/特斯拉|\btesla\b/i] },
  { id: "alibaba", name: "阿里巴巴", patterns: [/阿里巴巴|阿里(?:巴巴|云|集团)|\balibaba\b|\bbaba\b/i] },
  { id: "tencent", name: "腾讯", patterns: [/腾讯|\btencent\b/i] },
  { id: "berkshire", name: "伯克希尔", patterns: [/伯克希尔|哈撒韦|berkshire/i] },
  { id: "jpmorgan", name: "摩根大通", patterns: [/摩根大通|jpmorgan/i] },
  { id: "goldman", name: "高盛", patterns: [/高盛|goldman\s?sachs/i] },
  { id: "blackrock", name: "贝莱德", patterns: [/贝莱德|blackrock/i] },
  { id: "moutai", name: "贵州茅台", patterns: [/贵州茅台|茅台|\bmoutai\b/i] },
  { id: "catl", name: "宁德时代", patterns: [/宁德时代|\bcatl\b/i] },
  { id: "cmb", name: "招商银行", patterns: [/招商银行|招行/i] },
  { id: "pingan", name: "中国平安", patterns: [/中国平安|平安集团|平安保险/i] },
  { id: "imf", name: "IMF", patterns: [/\bimf\b|国际货币基金组织/i] },
];

/** 这些域名上的文章，发布方就是对应的机构（托管平台不算）。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "pboc", domains: ["pbc.gov.cn"] },
  { entityId: "fed", domains: ["federalreserve.gov"] },
  { entityId: "ecb", domains: ["ecb.europa.eu"] },
  { entityId: "boj", domains: ["boj.or.jp"] },
  { entityId: "boe", domains: ["bankofengland.co.uk"] },
  { entityId: "mof", domains: ["mof.gov.cn"] },
  { entityId: "nbs", domains: ["stats.gov.cn"] },
  { entityId: "csrc", domains: ["csrc.gov.cn"] },
  { entityId: "nfra", domains: ["nfra.gov.cn"] },
  { entityId: "safe", domains: ["safe.gov.cn"] },
  { entityId: "sse", domains: ["sse.com.cn"] },
  { entityId: "szse", domains: ["szse.cn"] },
  { entityId: "hkex", domains: ["hkex.com.hk"] },
  { entityId: "sec", domains: ["sec.gov"] },
];

/** 原文里的这些写法也算提到了对应机构。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "fed", pattern: /@federalreserve\b/i },
  { entityId: "pboc", pattern: /pbc\.gov\.cn/i },
];
