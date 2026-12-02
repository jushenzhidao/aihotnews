// 英文版用的行业词：类别、标签、主题和公司的英文名。键是 taxonomy.ts、topics.json 里的中文写法或 key；
// 换行业时和它们一起改。网页英文页和英文的公开接口都读这里，没写到的词照原样显示；tests/industry-english.standalone.test.ts 检查都写到了。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  macro: { label: "Macro", feedLabel: "Macro & Policy", section: "Macro & policy" },
  market: { label: "Markets", feedLabel: "Markets", section: "Markets & assets" },
  industry: { label: "Companies", feedLabel: "Companies", section: "Companies & industries" },
  regulation: { label: "Regulation", feedLabel: "Regulation", section: "Regulation & compliance" },
  research: { label: "Research", feedLabel: "Research & Ratings", section: "Research & data" },
  opinion: { label: "Opinion", feedLabel: "Opinion", section: "Opinion & analysis" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  "政策/监管": "Policy & regulation", 政策: "Policy", 宏观数据: "Economic data", "市场行情": "Markets", 行情: "Markets",
  "公司业绩": "Earnings", 财报: "Earnings", "并购/融资": "M&A and funding", 并购: "M&A", "IPO/上市": "IPO & listing", IPO: "IPO",
  "研报/评级": "Research & ratings", 研报: "Research", 人事变动: "People", "风险事件": "Risk events", 风险: "Risk",
  产业链: "Supply chain", 观点: "Opinion", 其他: "Other",
  A股: "A-shares", 港股: "Hong Kong stocks", 美股: "US stocks", 中概股: "China ADRs", 债券: "Bonds", 外汇: "FX",
  大宗商品: "Commodities", 黄金: "Gold", 原油: "Oil", 加密货币: "Crypto", 房地产: "Real estate", 银行: "Banks",
  券商: "Brokers", 保险: "Insurance", 基金: "Funds", 利率: "Rates", 通胀: "Inflation", 科技股: "Tech stocks", 并购重组: "M&A",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  pboc: { name: "People's Bank of China", definition: "PBOC policy operations, rate and reserve requirement changes, financial stability reports and RMB internationalization." },
  fed: { name: "Federal Reserve", definition: "FOMC decisions, the dot plot and Fed speeches, balance sheet policy and how US rates move global assets." },
  csrc: { name: "China Securities Regulatory Commission", definition: "Listing and refinancing rules, market supervision, penalties and investigations, and capital market reform." },
  mof: { name: "Ministry of Finance", definition: "Fiscal revenue and spending, government bond issuance, tax cuts and the fiscal policy stance." },
  nbs: { name: "National Bureau of Statistics", definition: "Official GDP, CPI, PPI, retail sales, investment and industrial output releases and what they signal." },
  ecb: { name: "European Central Bank", definition: "ECB rate decisions, bond purchases and balance sheet policy, and the euro-area inflation outlook." },
  sec: { name: "US SEC", definition: "US securities rules, enforcement, disclosure requirements and crypto regulation." },
  nvidia: { name: "NVIDIA", definition: "NVIDIA earnings, data-center orders, supply chain and export limits, and its weight in tech valuations." },
  apple: { name: "Apple", definition: "Apple earnings, its supply chain and product cycle, buybacks and dividends, plus regulatory and legal fights." },
  tesla: { name: "Tesla", definition: "Tesla deliveries and earnings, pricing, autonomy and energy storage, and Musk-related capital moves." },
  alibaba: { name: "Alibaba", definition: "Alibaba earnings, e-commerce and cloud, buybacks and spin-offs, and China ADR flows." },
  tencent: { name: "Tencent", definition: "Tencent earnings, gaming and advertising, its investment portfolio and buybacks, and Hong Kong liquidity." },
  berkshire: { name: "Berkshire Hathaway", definition: "Berkshire's holdings, cash and buybacks, the annual meeting, and Buffett and his successor." },
  jpmorgan: { name: "JPMorgan Chase", definition: "JPMorgan earnings and guidance, investment banking and trading revenue, and the pulse of US banks." },
  "a-shares": { name: "A-shares", definition: "Shanghai and Shenzhen indexes, sectors and liquidity, including northbound flows, margin trading and turnover." },
  "hong-kong-stocks": { name: "Hong Kong Stocks", definition: "Hang Seng Index and sectors, southbound flows, IPOs and China ADR listings." },
  "us-stocks": { name: "US Stocks", definition: "US indexes, tech stocks and earnings season, and how Fed policy shapes valuations and flows." },
  bonds: { name: "Bonds", definition: "Government yields, credit and LGFV bonds, PBOC liquidity operations, and leverage and default risk." },
  forex: { name: "FX", definition: "The yuan and major currency pairs, the daily fixing, reserves, and cross-border flows and settlement." },
  commodities: { name: "Commodities", definition: "Oil, industrial metals, agriculture and freight, and how they pass through to inflation and supply chains." },
  gold: { name: "Gold", definition: "Gold prices and the gold-silver ratio, central bank buying, ETF holdings and real yields." },
  oil: { name: "Oil", definition: "OPEC+ output policy, inventories and refining margins, and how conflict moves crude and energy stocks." },
  crypto: { name: "Crypto", definition: "Bitcoin and ether, ETF flows, exchange and stablecoin regulation, and on-chain risk events." },
  "real-estate": { name: "Real Estate", definition: "Home sales and prices, developer debt and delivery, property policy and land sales." },
  banks: { name: "Banks", definition: "Net interest margins and asset quality, credit growth, deposit rates and risks at small lenders." },
  "macro-data": { name: "Economic Data", definition: "GDP, CPI, PPI, PMI, credit and jobs releases, revisions and how markets read them." },
  earnings: { name: "Earnings", definition: "Company and bank results, guidance and call takeaways, and the market reaction." },
  "monetary-policy": { name: "Monetary Policy", definition: "Reserve requirement and rate cuts, open market operations, MLF and LPR fixings, and major central bank paths." },
  regulation: { name: "Regulation", definition: "New rules, investigations, penalties, market bans and exchange disciplinary actions." },
  "ipo-mergers": { name: "IPO & M&A", definition: "New listings, merger plans and closings, private funding and exits." },
  research: { name: "Research & Ratings", definition: "Broker and bank research, target price and rating changes, and positioning and flow estimates." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Institutions & Companies", blurb: "Follow central banks, regulators and key companies: policy, earnings and capital moves" },
  field: { name: "Markets & Assets", blurb: "Go by asset: A-shares, Hong Kong, US stocks, bonds, FX, gold, crypto…" },
  genre: { name: "Content Types", blurb: "Browse by kind: economic data, earnings, monetary policy, regulation…" },
};

/** 日报报头“N 项政策”一类数字的单位（本站 RELEASE 为 null，报头不显示这个数，保留导出供英文版格式化用）。 */
export const RELEASE_UNIT_EN = { one: "release", many: "releases" };
