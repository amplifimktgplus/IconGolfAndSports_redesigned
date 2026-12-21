#!/usr/bin/env node
// tools/check.mjs: fast checks over dist/ before publishing.
//   every internal href/src resolves to a file; no em dash (U+2014) anywhere in built HTML;
//   every page is noindex; no name from the private residue list; no secrets.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const RESIDUE = /toby'?s|pgatour|pga tour superstore|malbon|served\.|mydealer|nike\.com/i;
const SECRET = /(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (RSA|OPENSSH) PRIVATE KEY|xox[bap]-[A-Za-z0-9-]{10,})/;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const exists = (p) => fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
let links = 0; const broken = new Map(); const dashes = []; const noRobots = []; const residue = []; const secrets = [];
for (const f of html) {
  const t = fs.readFileSync(f, 'utf8');
  const rel = path.relative(DIST, f);
  if (t.includes('\u2014')) dashes.push(rel);
  if (!/<meta name="robots" content="noindex, nofollow">/.test(t)) noRobots.push(rel);
  if (RESIDUE.test(t)) residue.push(rel + ': ' + t.match(RESIDUE)[0]);
  if (SECRET.test(t)) secrets.push(rel);
  if (/<base href=/.test(t)) continue; // 404.html resolves against its base on the host
  for (const m of t.matchAll(/\s(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(u) || u === '') continue;
    links++;
    const target = path.resolve(path.dirname(f), decodeURI(u));
    if (!exists(target)) { const k = path.relative(DIST, target); if (!broken.has(k)) broken.set(k, rel); }
  }
  // a srcset address may carry a version (?v=, lib.mjs img()), which names no file: drop it, as for href and src above
  for (const m of t.matchAll(/\ssrcset="([^"]+)"/g)) for (const c of m[1].split(',')) { const u = c.trim().split(/\s+/)[0].split(/[?#]/)[0]; if (!u || /^https?:/.test(u)) continue; links++; const target = path.resolve(path.dirname(f), u); if (!exists(target)) broken.set(path.relative(DIST, target), rel); }
}
for (const f of files.filter((x) => /\.(css|js|json|txt)$/.test(x))) { const t = fs.readFileSync(f, 'utf8'); if (SECRET.test(t)) secrets.push(path.relative(DIST, f)); if (RESIDUE.test(t)) residue.push(path.relative(DIST, f)); }
const out = { pages: html.length, files: files.length, links, broken: broken.size, brokenSample: [...broken.entries()].slice(0, 12), emDash: dashes.length, emDashSample: dashes.slice(0, 5), notNoindex: noRobots.length, residue, secrets };
console.log(JSON.stringify(out, null, 1));
process.exit(broken.size || dashes.length || noRobots.length || residue.length || secrets.length ? 1 : 0);
