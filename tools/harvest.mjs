#!/usr/bin/env node
// tools/harvest.mjs: the paced re-harvest of icongolfandsports.ph.
//
// The full crawl on 2026-12-17 was rate-limited (HTTP 429) after 35 pages and stopped itself.
// The operator approved one slow pass: a cool-down first, then ONE request at a time, 5 s apart,
// with the same user agent as the skill's crawler. Another 429 (or a 403) ends the pass for good.
// Category pages go first (names, prices, badges, photos, membership), then product pages
// (descriptions, options, galleries). Untouched HTML lands in audit/raw/ under the crawler's own
// file names, and anything already on disk is skipped, so the pass is resumable.
//
//   START_AT=2026-12-17T08:03:00Z node tools/harvest.mjs            (categories, then products)
//   node tools/harvest.mjs categories | products

import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, 'audit/raw');
const LOG = path.join(ROOT, 'audit/harvest.log');
const MAN = path.join(ROOT, 'audit/harvest-manifest.json');
const GAP = Number(process.env.GAP_MS || 5000);
const UA = 'Mozilla/5.0 (compatible; site-reforge/1.0; +reconstruction-audit) AppleWebKit/537.36';
const HOST = 'icongolfandsports.ph';
const phase = process.argv[2] || 'all';

const log = (s) => { const line = `${new Date().toISOString()} ${s}\n`; fs.appendFileSync(LOG, line); process.stdout.write(line); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : { schema: 'icon/harvest@1', pages: {}, stopped: null };
const saveMan = () => fs.writeFileSync(MAN, JSON.stringify(man, null, 1));

// the crawler's naming: path without the leading slash, slashes to dashes; a query rides after "__"
function fileFor(u) {
  const x = new URL(u);
  let base = x.pathname.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'index';
  if (x.search) base += '__' + x.search.slice(1).replace(/[^A-Za-z0-9=_-]+/g, '_');
  return base + '.html';
}

function get(u) {
  return new Promise((resolve) => {
    const req = https.get(u, { headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en-US,en;q=0.9', 'accept-encoding': 'gzip, deflate, br' }, timeout: 30000 }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        let buf = Buffer.concat(chunks);
        const enc = res.headers['content-encoding'];
        try {
          if (enc === 'gzip') buf = zlib.gunzipSync(buf);
          else if (enc === 'br') buf = zlib.brotliDecompressSync(buf);
          else if (enc === 'deflate') buf = zlib.inflateSync(buf);
        } catch { /* keep the bytes as served */ }
        resolve({ status: res.statusCode, headers: res.headers, body: buf.toString('utf8') });
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (e) => resolve({ status: 0, error: e.message, headers: {}, body: '' }));
  });
}

const inv = JSON.parse(fs.readFileSync(path.join(ROOT, 'audit/site-inventory.json'), 'utf8'));
// the crawl kept some hrefs HTML-escaped (&amp;), which the store answers with 404: decode before fetching
const urls = [...new Set(inv.pages.map((p) => p.url).concat(inv.discovery.sitemapUrls || []).map((u) => u.replace(/&amp;/g, '&')))].filter((u) => u.startsWith(`https://${HOST}/products/`));
// the information pages the crawl never reached ride at the front of the first phase
const INFO = ['/icon-branches', '/icon-size-guide', '/careers', '/products/pages/returns'].map((p) => `https://${HOST}${p}`);
const cats = INFO.concat(urls.filter((u) => /-c\d+$/.test(u)).sort());
const prods = urls.filter((u) => /-p\d+$/.test(u)).sort();

async function run(list, label) {
  const queue = [...list];
  const seen = new Set(queue);
  let done = 0;
  while (queue.length) {
    const u = queue.shift();
    const file = fileFor(u);
    if (fs.existsSync(path.join(RAW, file)) && man.pages[u]?.status === 200) { done++; continue; }
    if (fs.existsSync(path.join(RAW, file)) && !man.pages[u]) { man.pages[u] = { status: 200, file, prior: true }; done++; continue; }
    let target = u, r, hops = 0;
    for (;;) {
      r = await get(target);
      if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.location && hops < 3) {
        const next = new URL(r.headers.location, target).href;
        if (new URL(next).host !== HOST) break;
        target = next; hops++; await sleep(GAP); continue;
      }
      break;
    }
    if (r.status === 429 || r.status === 403) {
      man.stopped = { at: new Date().toISOString(), status: r.status, url: u, retryAfter: r.headers['retry-after'] || null };
      saveMan();
      log(`STOP ${r.status} at ${u} (retry-after ${r.headers['retry-after'] || 'none'}); ${label}: ${done}/${list.length} done. Not retrying.`);
      process.exit(2);
    }
    if (r.status === 200) {
      fs.writeFileSync(path.join(RAW, file), r.body);
      man.pages[u] = { status: 200, file, finalUrl: target, bytes: r.body.length, at: new Date().toISOString() };
      // a category's later pages: links back to the same path carrying an offset
      if (label === 'categories') {
        const p = new URL(u).pathname;
        for (const m of r.body.matchAll(/href="([^"]*offset=\d+[^"]*)"/g)) {
          const abs = new URL(m[1].replace(/&amp;/g, '&'), u);
          if (abs.host === HOST && abs.pathname === p && !seen.has(abs.href)) { seen.add(abs.href); queue.unshift(abs.href); list.push(abs.href); }
        }
      }
    } else {
      man.pages[u] = { status: r.status, error: r.error || null, at: new Date().toISOString() };
    }
    done++;
    if (done % 10 === 0 || r.status !== 200) { saveMan(); log(`${label} ${done}/${list.length} last=${r.status} ${u.replace(`https://${HOST}`, '')}`); }
    await sleep(GAP);
  }
  saveMan();
  log(`${label} complete: ${done}/${list.length}`);
}

(async () => {
  if (man.stopped) { log(`refusing: an earlier pass stopped on ${man.stopped.status} at ${man.stopped.at}`); process.exit(2); }
  const startAt = process.env.START_AT ? Date.parse(process.env.START_AT) : 0;
  if (startAt > Date.now()) { log(`cool-down: waiting until ${process.env.START_AT}`); await sleep(startAt - Date.now()); }
  log(`start: ${cats.length} categories, ${prods.length} products, one request every ${GAP} ms`);
  if (phase === 'all' || phase === 'categories') await run(cats, 'categories');
  if (phase === 'all' || phase === 'products') await run(prods, 'products');
  log('harvest finished');
})();
