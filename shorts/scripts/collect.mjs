#!/usr/bin/env node
// 1단계: 해외 AI·로봇 소식 후보 수집 → out/candidates-YYYY-MM-DD.{json,md}
// 사용: node scripts/collect.mjs [--days 7] [--top 30]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const DAYS = Number(arg('days', 7)), TOP = Number(arg('top', 30));
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/sources.json'), 'utf8'));
const cachePath = path.join(ROOT, 'config/.channel-cache.json');
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};

async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'accept-language': 'en' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}
const unesc = s => (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/\s+/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return m ? m[1] : ''; };

async function channelId(src) {
  if (src.channel_id) return src.channel_id;
  if (cache[src.handle]) return cache[src.handle];
  const html = await get(`https://www.youtube.com/@${src.handle}`);
  const m = html.match(/channel_id=(UC[\w-]{22})/) || html.match(/\/channel\/(UC[\w-]{22})/);
  if (!m) throw new Error('channel id not found');
  return (cache[src.handle] = m[1]);
}

async function fromYoutube(src) {
  const id = await channelId(src);
  const xml = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`);
  const name = unesc(tag(xml, 'title'));
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    source: `YouTube · ${name}`, kind: 'youtube', region: src.region,
    title: unesc(tag(e, 'title')), url: (e.match(/<link rel="alternate" href="([^"]+)"/) || [])[1],
    published: tag(e, 'published'), summary: unesc(tag(e, 'media:description')).slice(0, 300),
    views: Number((e.match(/<media:statistics views="(\d+)"/) || [])[1] || 0),
  }));
}

async function fromRss(src) {
  const xml = await get(src.url);
  const items = [...xml.matchAll(/<(item|entry)[\s>]([\s\S]*?)<\/\1>/g)].map(m => m[2]);
  return items.map(e => ({
    source: src.name, kind: 'rss', region: src.region, weight: src.weight ?? 1,
    title: unesc(tag(e, 'title')),
    url: unesc(tag(e, 'link')) || (e.match(/<link[^>]*href="([^"]+)"/) || [])[1],
    published: unesc(tag(e, 'pubDate') || tag(e, 'published') || tag(e, 'updated') || tag(e, 'dc:date')),
    summary: unesc(tag(e, 'description') || tag(e, 'summary')).slice(0, 300),
  }));
}

function score(it, now) {
  const ageH = Math.max(1, (now - new Date(it.published)) / 36e5);
  const text = `${it.title} ${it.summary}`.toLowerCase();
  let kw = 0; const hits = [];
  for (const [k, w] of Object.entries(cfg.keywords)) {
    const hit = /^[a-z]{1,3}$/.test(k) ? new RegExp(`\\b${k}\\b`).test(text) : text.includes(k);
    if (hit) { kw += w; hits.push(k); }
  }
  const fresh = Math.exp(-ageH / 72);                                  // 3일 반감 스케일
  const buzz = it.views ? Math.log10(1 + it.views / ageH) : 0;         // 시간당 조회수
  it.hits = hits; it.age_hours = Math.round(ageH);
  it.score = +((kw * 1.0 + buzz * 2.5 + (it.kind === 'youtube' ? 1 : 0)) * (0.3 + fresh) * (it.weight ?? 1)).toFixed(2);
  return it;
}

const now = new Date(), failed = [];
const jobs = [...cfg.youtube.map(s => [s.handle || s.channel_id, () => fromYoutube(s)]), ...cfg.rss.map(s => [s.name, () => fromRss(s)])];
const results = await Promise.all(jobs.map(async ([name, fn]) => {
  try { return await fn(); } catch (e) { failed.push(`${name}: ${e.cause?.code || e.message}`); return []; }
}));
fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));

const seen = new Set();
const items = results.flat()
  .filter(it => it.title && it.url && !isNaN(new Date(it.published)) && now - new Date(it.published) < DAYS * 864e5)
  .filter(it => !seen.has(it.url) && seen.add(it.url))
  .map(it => score(it, now)).filter(it => it.hits.length).sort((a, b) => b.score - a.score).slice(0, TOP);

const day = now.toISOString().slice(0, 10);
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
fs.writeFileSync(path.join(ROOT, `out/candidates-${day}.json`), JSON.stringify({ generated: now.toISOString(), failed, items }, null, 2));
const md = [`# 후보 ${day} (최근 ${DAYS}일, 상위 ${items.length})`, '', '| # | 점수 | 지역 | 출처 | 제목 | 경과 | 조회 |', '|---|---|---|---|---|---|---|',
  ...items.map((it, i) => `| ${i + 1} | ${it.score} | ${it.region} | ${it.source} | [${it.title.replace(/\|/g, '/')}](${it.url}) | ${it.age_hours}h | ${it.views || ''} |`),
  '', failed.length ? `수집 실패 ${failed.length}건:\n${failed.map(f => `- ${f}`).join('\n')}` : ''].join('\n');
fs.writeFileSync(path.join(ROOT, `out/candidates-${day}.md`), md);
console.log(md);
