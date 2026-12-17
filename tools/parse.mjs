#!/usr/bin/env node
// tools/parse.mjs: audit/raw (untouched capture) -> src/data/catalog.json.
// Category pages give the tree, every product's listing facts (name, price, sale price, badge, photos) and its
// membership; product pages add the description, options, gallery and stock. Product pages show no category
// path, so membership comes only from the listings. Nothing is typed in: every value traces to a raw file.
//
//   node tools/parse.mjs

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, 'audit/raw');
const OUT = path.join(ROOT, 'src/data/catalog.json');
const HOST = 'https://icongolfandsports.ph';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '\u2013', mdash: '\u2014', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201D', ldquo: '\u201C', hellip: '\u2026', reg: '\u00AE', trade: '\u2122', deg: '\u00B0', times: '\u00D7', eacute: '\u00E9', ntilde: '\u00F1' };
const dec = (s) => String(s || '').replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e.toLowerCase()] ?? m));
const strip = (s) => dec(String(s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const money = (s) => { const t = String(s || '').replace(/[^\d.]/g, ''); return t ? Number(t) : null; };
// the first peso amount in a run of text ("was Php7 800.00 Save 50%" -> 7800)
const firstPhp = (s) => { const m = String(s || '').match(/Php\s*([\d\s\u00a0\u202f,]*\d(?:\.\d{1,2})?)/i); return m ? money(m[1]) : null; };
const idOf = (u, k) => { const m = String(u).match(new RegExp(`-${k}(\\d+)(?:[/?#]|$)`)); return m ? Number(m[1]) : null; };
const pathOf = (u) => new URL(dec(u), HOST).pathname.replace(/\/+$/, '');

// split a page into the blocks that open with a class marker (each block ends where the next begins)
function blocks(html, marker) {
  const out = []; const re = new RegExp(`<div class="${marker}[ "]`, 'g'); const idx = [];
  let m; while ((m = re.exec(html))) idx.push(m.index);
  for (let i = 0; i < idx.length; i++) out.push(html.slice(idx[i], idx[i + 1] ?? idx[i] + 12000));
  return out;
}
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? dec(m[1]) : null; };

function crumbs(html) {
  const i = html.indexOf('class="ec-breadcrumbs"'); if (i < 0) return [];
  const seg = html.slice(i, html.indexOf('</div>', i));
  const out = [];
  for (const m of seg.matchAll(/<(a|span)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const cls = attr(m[2], 'class') || ''; if (/delimiter/.test(cls)) continue;
    out.push({ name: strip(m[3]), href: attr(m[2], 'href'), id: attr(m[2], 'data-category-id') != null ? Number(attr(m[2], 'data-category-id')) : null });
  }
  return out;
}

function sanitize(h) {
  // keep structure (paragraphs, lists, tables, emphasis); drop attributes, scripts, media, empty tags
  let s = String(h || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|iframe|video|object|svg|noscript)[\s\S]*?<\/\1>/gi, '').replace(/<img[^>]*>/gi, '');
  s = s.replace(/<(\/?)(\w+)[^>]*>/g, (m, c, t) => { t = t.toLowerCase(); const keep = ['p', 'br', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'h2', 'h3', 'h4', 'h5', 'table', 'thead', 'tbody', 'tr', 'td', 'th']; if (!keep.includes(t)) return c ? '' : ' '; if (t === 'h2' || t === 'h3') t = 'h4'; if (t === 'b') t = 'strong'; if (t === 'i') t = 'em'; return `<${c}${t}>`; });
  s = s.replace(/<(strong|em|p|li|h4)>\s*<\/\1>/g, '').replace(/(\s*<br>\s*){3,}/g, '<br><br>').replace(/\s+/g, ' ').trim();
  return dec(s.replace(/&(lt|gt|amp|quot);/g, '&amp;$1;')).replace(/&amp;(lt|gt|amp|quot);/g, '&$1;');
}

const cats = new Map();   // id -> category
const prods = new Map();  // id -> product
const notes = [];

function catFrom(file, html) {
  const id = idOf(file.replace(/__.*$/, '').replace(/\.html$/, ''), 'c'); if (!id) return;
  const slug = file.replace(/^products-/, '').replace(/__.*$/, '').replace(/\.html$/, '');
  const cr = crumbs(html);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  const name = strip(h1 ? h1[1] : (cr[cr.length - 1] || {}).name);
  const chain = cr.filter((c) => c.id && c.id !== id).map((c) => c.id);
  const c = cats.get(id) || { id, slug, path: `/products/${slug}`, name, parent: null, chain: [], children: [], image: null, products: [] };
  // a category's own breadcrumbs decide where it sits; a tile seen on another page never overrides them
  c.name = name || c.name; c.chain = chain; c.parent = chain.length ? chain[chain.length - 1] : null; c.own = true;
  for (const b of blocks(html, 'grid-category')) {
    const a = b.match(/<a\b[^>]*href="([^"]+-c\d+)"/); if (!a) continue;
    const cid = idOf(a[1], 'c'); const title = strip((b.match(/grid-category__title-inner">([\s\S]*?)<\/div>/) || [])[1]);
    const img = (b.match(/<img[^>]*src="([^"]+)"/) || [])[1] || null;
    if (cid && !c.children.includes(cid)) c.children.push(cid);
    const k = cats.get(cid) || { id: cid, slug: pathOf(a[1]).replace('/products/', ''), path: pathOf(a[1]), name: title, parent: id, chain: [...chain, id], children: [], image: null, products: [] };
    k.image = k.image || (img ? dec(img) : null); k.name = k.name || title; if (!k.own) { k.parent = id; k.chain = [...chain, id]; }
    cats.set(cid, k);
  }
  for (const b of blocks(html, 'grid-product')) {
    if (!/grid-product__wrap/.test(b.slice(0, 400))) continue;
    const a = b.match(/<a href="([^"]+-p\d+)"[^>]*class="grid-product__image"/); if (!a) continue;
    const pid = idOf(a[1], 'p');
    const name = strip((b.match(/grid-product__title-inner">([\s\S]*?)<\/div>/) || [])[1]);
    const img = (b.match(/<img[^>]*src="([^"]+)"[^>]*class="grid-product__picture"/) || [])[1];
    const img2 = (b.match(/<img[^>]*src="([^"]+)"[^>]*class="grid-product__picture-additional/) || [])[1];
    const price = money(strip((b.match(/grid-product__price-value[^"]*">([\s\S]*?)<\/div>/) || [])[1]));
    const ci = b.indexOf('grid-product__price-compare');
    const compare = ci > 0 ? firstPhp(strip(b.slice(ci, ci + 600))) : null;
    const labels = [...b.matchAll(/class="label__text"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => strip(m[1])).filter(Boolean);
    const p = prods.get(pid) || { id: pid, path: pathOf(a[1]), name, price, compare: null, labels: [], images: [], cats: [] };
    p.name = p.name || name; if (price != null) p.price = price; if (compare && compare > (p.price || 0)) p.compare = compare;
    for (const l of labels) if (!p.labels.includes(l)) p.labels.push(l);
    for (const u of [img, img2]) if (u && !p.images.includes(dec(u))) p.images.push(dec(u));
    if (!p.cats.includes(id)) p.cats.push(id);
    if (!c.products.includes(pid)) c.products.push(pid);
    prods.set(pid, p);
  }
  cats.set(id, c);
}

function prodFrom(file, html) {
  const pid = idOf(file.replace(/\.html$/, ''), 'p'); if (!pid) return;
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch (e) { return null; } }).find((j) => j && j['@type'] === 'Product');
  const p = prods.get(pid) || { id: pid, path: '/products/' + file.replace(/^products-/, '').replace(/\.html$/, ''), name: null, price: null, compare: null, labels: [], images: [], cats: [] };
  if (ld) {
    p.name = dec(ld.name) || p.name;
    const imgs = (Array.isArray(ld.image) ? ld.image : [ld.image]).filter(Boolean).map((x) => (typeof x === 'string' ? x : x.contentUrl)).filter(Boolean);
    p.gallery = imgs;
    const off = Array.isArray(ld.offers) ? ld.offers[0] : ld.offers;
    if (off) { if (off.price != null && p.price == null) p.price = Number(off.price); p.availability = String(off.availability || '').replace(/^.*\//, ''); }
    if (ld.sku) p.sku = String(ld.sku);
    if (ld.brand) p.ldBrand = typeof ld.brand === 'string' ? ld.brand : ld.brand.name;
  }
  const pv = html.match(/details-product-price__value[^"]*">([\s\S]*?)<\/span>/); if (pv) p.price = money(strip(pv[1])) ?? p.price;
  const ck = html.search(/details-product-price-compare|product-details__product-price-compare/);
  if (ck > 0) { const c = firstPhp(strip(html.slice(ck, ck + 700))); if (c && c > (p.price || 0)) p.compare = c; }
  const di = html.indexOf('id="productDescription"');
  if (di > 0) { const start = html.indexOf('>', di) + 1; let depth = 1, i = start; const re = /<(\/?)div\b[^>]*>/g; re.lastIndex = start; let m; while ((m = re.exec(html))) { depth += m[1] ? -1 : 1; if (depth === 0) { i = m.index; break; } } p.desc = sanitize(html.slice(start, i)); }
  const opts = [];
  for (const b of blocks(html, 'product-details-module details-product-option')) {
    const title = strip((b.match(/details-product-option__title">(?:<div class="marker-required[^"]*"><\/div>)?([^<]*)</) || [])[1]);
    const vals = [];
    for (const m of b.matchAll(/<input[^>]*type="(?:radio|checkbox)"[^>]*>/g)) { const v = attr(m[0], 'value'); if (v && !vals.includes(v.trim())) vals.push(v.trim()); }
    for (const m of b.matchAll(/<option[^>]*value="([^"]*)"[^>]*>([\s\S]*?)<\/option>/g)) { const v = strip(m[2]); if (m[1] !== '' && v && !/please choose|choose/i.test(v) && !vals.includes(v)) vals.push(v); }
    if (title && vals.length) opts.push({ n: title, v: vals });
  }
  if (opts.length) p.options = opts;
  const place = strip((html.match(/details-product-purchase__place[^>]*>([\s\S]*?)<\/div>/) || [])[1]);
  if (place) p.stockText = place;
  p.inStock = !(/out of stock|sold out/i.test(place) || /OutOfStock/.test(p.availability || ''));
  const ribbon = html.match(/product-details__label[\s\S]{0,400}?label__text"[^>]*>([\s\S]*?)<\/div>/);
  if (ribbon) { const l = strip(ribbon[1]); if (l && !p.labels.includes(l)) p.labels.push(l); }
  p.pdp = true;
  prods.set(pid, p);
}

const files = fs.readdirSync(RAW);
// the renderer's comment markers (<!--[--> and friends) are dropped before any pattern runs
const read = (f) => fs.readFileSync(path.join(RAW, f), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
for (const f of files.filter((f) => /-c\d+(__.*)?\.html$/.test(f))) catFrom(f, read(f));
for (const f of files.filter((f) => /-p\d+\.html$/.test(f))) prodFrom(f, read(f));
// tree: top level = categories whose chain is empty (children of Store)
for (const c of cats.values()) { if (c.parent && cats.has(c.parent)) { const par = cats.get(c.parent); if (!par.children.includes(c.id)) par.children.push(c.id); } }
// children are only the categories that sit under this one by their own breadcrumbs
for (const c of cats.values()) c.children = c.children.filter((k) => cats.has(k) && cats.get(k).parent === c.id);
const products = [...prods.values()].filter((p) => p.name && p.price != null);
const dropped = [...prods.values()].filter((p) => !(p.name && p.price != null)).map((p) => p.id);
if (dropped.length) notes.push(`${dropped.length} products without a captured name or price left out: ${dropped.slice(0, 20).join(', ')}`);
const data = { capturedAt: new Date().toISOString().slice(0, 10), source: HOST, counts: { categories: cats.size, products: products.length, withDetails: products.filter((p) => p.pdp).length }, categories: [...cats.values()], products, notes };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(data));
console.log(JSON.stringify(data.counts), notes.join(' | '));
