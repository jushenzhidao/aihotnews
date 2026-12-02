// Topic pages: which articles a topic takes, and their counts.
// Written before the code, from the ways it can go wrong:
// - a company topic takes an article about another company that only mentions it (several subjects,
//   its name nowhere in the title), or drops one about it whose title names it in English, in another
//   case, next to Chinese text, or only by a product (it is the article's only subject);
// - a Latin name matches inside another word ("Metadata" is not Meta); a headline naming a company
//   that is not a subject of the article gets in;
// - a technical-direction topic stops taking its tags;
// - withdrawn or not yet released articles appear in a list or a count;
// - an article or story page names a topic its reports do not belong to;
// - an article page cannot tell which of its tags are a topic's own, so they link to filtered lists;
// - a topic without content has no page, or an unknown slug or a page past the end has one.
import { fact, mediaSource as MEDIA, officialSource as OFFICIAL, report, story, topicTag as T } from "./topic-fixtures.ts";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { TOPICS, loadTopicPage, listTopicSummaries, topicsOfStory } from "@aihot/backend/publication/topics";
import { buildApp } from "../apps/api/src/app.ts";

const app = await buildApp();

before(async () => {
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES
    (${OFFICIAL}, 'Official', 'rss', 'T1', 'editorial', '2100-01-01'),
    (${MEDIA}, 'Media', 'rss', 'T2', 'editorial', '2100-01-01')`;
});
after(async () => {
  await app.close();
  await stopBoss();
  await closeDb();
});

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);
const ids = (items: Array<{ id: string }>) => items.map((i) => i.id);
const page = async (slug: string, p = 1) => {
  const data = await loadTopicPage(slug, p, new Date());
  assert.ok(data, `${slug} page ${p}`);
  return data;
};
/** Every article of a topic, over all its pages. */
async function members(slug: string): Promise<string[]> {
  const first = await page(slug);
  const out = ids(first.items);
  for (let p = 2; p <= first.pageCount; p++) out.push(...ids((await page(slug, p)).items));
  return out;
}

test("a company topic takes the articles about it, not the ones that only mention it", async () => {
  const about = await report({ at: hoursAgo(30), title: `央行开展逆回购操作 ${T}`, subjects: ["pboc"] });
  const product = await report({ at: hoursAgo(31), title: `中国人民银行发布金融稳定报告 ${T}`, subjects: ["pboc"] });
  const english = await report({ at: hoursAgo(32), title: `新工具上线 ${T}`, originalTitle: `PBoC launches a facility ${T}`, subjects: ["pboc", "fed"] });
  const subpoena = await report({ at: hoursAgo(33), title: `美国财政部就某事项询问美联储 ${T}`, subjects: ["fed", "pboc"] });
  const lowerCase = await report({ at: hoursAgo(34), title: `pboc 公布新的监管框架 ${T}`, subjects: ["pboc", "fed"] });
  const pact = await report({ at: hoursAgo(35), title: `二十余家机构签署协议 ${T}`, subjects: ["pboc", "fed", "csrc"] });
  const metadata = await report({ at: hoursAgo(36), title: `SECOND 标准发布，美联储参与 ${T}`, subjects: ["sec", "fed"] });
  const adjacent = await report({ at: hoursAgo(37), title: `发布SEC的新规 ${T}`, subjects: ["sec", "fed"] });
  const headline = await report({ at: hoursAgo(38), title: `美联储被一篇盘点提到 ${T}`, subjects: ["csrc"] });
  const agent = await report({ at: hoursAgo(39), title: `市场周报发布 ${T}`, tags: ["A股"] });

  const pboc = await members("pboc");
  for (const id of [about, product, english, lowerCase]) assert.ok(pboc.includes(id), "about PBOC");
  for (const id of [subpoena, pact, headline]) assert.ok(!pboc.includes(id), "only mentions PBOC");
  const fed = await members("fed");
  for (const id of [subpoena, metadata]) assert.ok(fed.includes(id), "about the Fed");
  for (const id of [english, pact, lowerCase, adjacent]) assert.ok(!fed.includes(id), "only mentions the Fed");
  const sec = await members("sec");
  assert.ok(sec.includes(adjacent), "SEC next to Chinese text");
  assert.ok(!sec.includes(metadata), "SECOND is not SEC");
  assert.ok((await members("a-shares")).includes(agent), "a field takes its tag");

  // The article page names the topics it belongs to.
  const topicsOf = async (id: string) => {
    const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
    return (JSON.parse(res.body) as { topics: Array<{ slug: string }> }).topics.map((t) => t.slug);
  };
  assert.deepEqual(await topicsOf(about), ["pboc", "earnings"]);
  assert.deepEqual(await topicsOf(subpoena), ["fed", "earnings"]);
  assert.deepEqual(await topicsOf(pact), ["earnings"]);
  assert.deepEqual(await topicsOf(agent), ["a-shares", "earnings"]);
});

test("an article page says which of its tags are a topic's own", async () => {
  // A direction's or a form's tags, and the tag cards show for a company (its subject tag is never shown).
  const id = await report({ at: hoursAgo(3), title: `央行开展逆回购操作 ${T}`, subjects: ["pboc", "fed"], tags: ["A股", "银行", "央行", "美联储", "框架"] });
  const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
  const body = JSON.parse(res.body) as { tags: string[]; tagTopics: Record<string, string>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.tags, ["公司业绩", "A股", "银行", "央行", "美联储", "框架"]);
  assert.deepEqual(body.tagTopics, { "公司业绩": "earnings", A股: "a-shares", 银行: "banks", 央行: "pboc", 美联储: "fed" });
  // The company its title does not name is a topic of the tag, not of the article.
  assert.deepEqual(body.topics.map((t) => t.slug), ["pboc", "a-shares", "banks", "earnings"]);
});

test("renaming a company topic keeps its old full name usable for search", async () => {
  const id = await report({at: hoursAgo(2), title: `央行开展逆回购 ${T}`, subjects: ['pboc'], selected: false});
  for (const query of ['中国人民银行', '央行']) {
    const res = await app.inject({method: 'GET', url: `/api/site/pool?q=${encodeURIComponent(query)}`});
    assert.equal(res.statusCode, 200);
    assert.ok(ids(JSON.parse(res.body).items).includes(id), 'full company names must still find subject-tagged reports');
  }
});

test("a story page names the topics of its reports", async () => {
  const launch = await story(`市场周报发布 ${T}`);
  await report({ source: OFFICIAL, at: hoursAgo(26), title: `市场周报发布 ${T}`, tags: ["A股"], fact: await fact(launch.id, "发布周报") });
  assert.deepEqual(await topicsOfStory(launch.id), [{ slug: "a-shares", name: "A股" }, { slug: "earnings", name: "财报" }]);
});

test("withdrawn articles stay out of lists and counts", async () => {
  const kept = await report({ at: hoursAgo(5), title: `摩根大通发布财报 ${T}`, subjects: ["jpmorgan"] });
  const withdrawn = await report({ at: hoursAgo(4), title: `摩根大通撤回的消息 ${T}`, subjects: ["jpmorgan"] });
  await sql`UPDATE publications SET visibility = 'withdrawn' WHERE article_id = ${withdrawn}`;

  const data = await page("jpmorgan");
  assert.deepEqual(ids(data.items), [kept]);
  assert.equal(data.topic.total, 1);
  const summary = (await listTopicSummaries()).topics.find((t) => t.slug === "jpmorgan")!;
  assert.equal(summary.latest?.title, `摩根大通发布财报 ${T}`, "the index shows the newest public article");
});

test("every topic has a page; unknown topics and pages past the end have none", async () => {
  const empty = await page("berkshire");
  assert.equal(empty.topic.indexable, false, "a topic without content is not indexed");
  assert.deepEqual(empty.items, []);
  assert.equal(await loadTopicPage("not-a-topic", 1, new Date()), null);
  assert.equal(await loadTopicPage("berkshire", 2, new Date()), null);
  const index = await app.inject({ method: "GET", url: "/api/site/topics" });
  const body = JSON.parse(index.body) as { groups: Array<{ key: string }>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.groups.map((g) => g.key), ["company", "field", "genre"]);
  assert.deepEqual(body.topics.map((t) => t.slug).sort(), TOPICS.map((t) => t.slug).sort(), "the index lists every topic");
});
