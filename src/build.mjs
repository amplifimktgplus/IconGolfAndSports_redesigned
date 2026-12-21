#!/usr/bin/env node
// build.mjs: src -> dist. Node builtins only. Every page lands at <path>/index.html; links are relative.
//   node src/build.mjs [--base /]   (base is used by 404.html only; it defaults to the preview's path on GitHub Pages,
//   since every other page links relatively and only the 404 page is served at any depth)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { setPage, dirOf, esc, pimg, hasImg2, setAssetVersion } from './lib.mjs';
import { C, PRODUCTS, ALL_PRODUCTS, SPORT_LIST, typesIn, NEW, SALE, GIFT, forGender, under, forwardOf, SALE_ID, featured, IMAGES } from './data.mjs';
import { homePage, roomsOptionsPage, reviewsOptionsPage, hoverOptionsPage, brandsOptionsPage } from './pages/home.mjs';
import { categoryPage, sportPage, typePage, flatPage, productPage, cartPage, searchPage, storeHub, brandsPage, sportsIndex } from './pages/shop.mjs';
import { storesPage, sizeGuidePage, careersPage, returnsPage, deliveryPage, contactPage, aboutPage, faqPage, corporatePage, journalIndex, articlePage, notFound, forwardPage, journalOptionsPage, articleOptionsPage } from './pages/info.mjs';
import { GUIDES } from './pages/journal-data.mjs';

const SRC = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(SRC, '..');
const DIST = path.join(ROOT, 'dist');
const BASE = (process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : '/IconGolfAndSports_redesigned/').replace(/\/?$/, '/');
const t0 = Date.now();
let pages = 0, forwards = 0;

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const write = (p0, html) => { const p = decodeURIComponent(p0); const f = p === '/' ? path.join(DIST, 'index.html') : p.endsWith('.html') ? path.join(DIST, p) : path.join(DIST, p.replace(/^\//, ''), 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); pages++; };
const render = (p, fn) => { setPage(p); write(p, fn()); };
const copyDir = (a, b) => { if (!fs.existsSync(a)) return 0; fs.mkdirSync(b, { recursive: true }); let n = 0; for (const f of fs.readdirSync(a)) { const s = path.join(a, f), d = path.join(b, f); if (fs.statSync(s).isDirectory()) n += copyDir(s, d); else { fs.copyFileSync(s, d); n++; } } return n; };

// ---------------------------------------------------------------- assets
const css = ['base', 'chrome', 'home', 'shop', 'info', 'v3', 'fix', 'icon', 'rooms-options', 'reviews-options', 'hover-options', 'promos', 'concave', 'brand-options', 'about', 'journal-options', 'radius'].map((n) => path.join(SRC, 'styles', n + '.css')).filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const min = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}');
fs.mkdirSync(path.join(DIST, 'assets/css'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'assets/css/site.css'), min);
copyDir(path.join(SRC, 'scripts'), path.join(DIST, 'assets/js'));
// version the stylesheet and script links by their content, so browsers and the CDN never serve a stale copy after a deploy
setAssetVersion(crypto.createHash('sha1').update(min).update(fs.readdirSync(path.join(SRC, 'scripts')).sort().map((f) => fs.readFileSync(path.join(SRC, 'scripts', f), 'utf8')).join('\n')).digest('hex').slice(0, 10));
copyDir(path.join(SRC, 'assets/fonts'), path.join(DIST, 'assets/fonts'));
copyDir(path.join(SRC, 'assets/img'), path.join(DIST, 'assets/img'));
copyDir(path.join(SRC, 'assets/brands'), path.join(DIST, 'assets/brands'));
const pimgs = copyDir(path.join(SRC, 'assets/p'), path.join(DIST, 'assets/p'));
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

// a product without a local card photo falls back to its live image so no card is ever blank
const missing = PRODUCTS.filter((p) => !p.local1);

// the search index: everything a result card needs, nothing more
const sportName = (k) => (SPORT_LIST.find((s) => s.key === k) || {}).name || k;
fs.writeFileSync(path.join(DIST, 'assets/search.json'), JSON.stringify(PRODUCTS.map((p) => ({
  id: p.id, n: p.name, b: p.brand, s: sportName(p.sport), t: p.type.replace(/-/g, ' '), p: p.price, c: p.compare || undefined,
  i: pimg(p), i2: hasImg2(p) ? pimg(p, 2) : undefined, u: dirOf(p.path), l: 'https://icongolfandsports.ph' + p.path,
  o: p.options.length ? p.options.map((o) => ({ n: o.n, v: o.v })) : undefined, nw: p.isNew ? 1 : undefined, g: p.gift ? 1 : undefined, st: p.inStock ? undefined : 0,
}))));

// ---------------------------------------------------------------- pages
render('/', homePage);
render('/options/rooms/', roomsOptionsPage);
render('/options/reviews/', reviewsOptionsPage);
render('/options/hover/', hoverOptionsPage);
render('/options/brands/', brandsOptionsPage);
render('/products/', storeHub);
for (const c of C.values()) {
  const p = dirOf(c.path);
  if (under(c).length) { render(p, () => categoryPage(c)); continue; }
  const to = forwardOf(c); setPage(p); write(p, forwardPage(to ? dirOf(to.path) : '/products/', to ? to.name : 'Store')); forwards++;
}
const sale = C.get(SALE_ID);
if (sale) { for (const alias of ['/products/SALE-c162306501/', '/products/Shop-All-Sale-c162306501/']) if (dirOf(sale.path) !== alias) { setPage(alias); write(alias, forwardPage(dirOf(sale.path), 'Sale')); forwards++; } setPage('/shop/sale/'); write('/shop/sale/', forwardPage(dirOf(sale.path), 'Sale')); forwards++; }
else render('/shop/sale/', () => flatPage('/shop/sale/', 'Sale', 'Store', SALE, ''));
for (const p of ALL_PRODUCTS) render(dirOf(p.path), () => productPage(p));
render('/products/cart/', cartPage);
render('/products/search/', searchPage);
render('/products/pages/returns/', returnsPage);
render('/sports/', sportsIndex);
for (const s of SPORT_LIST) { render(`/sports/${s.key}/`, () => sportPage(s)); for (const t of typesIn(s.key)) render(`/sports/${s.key}/${t.key}/`, () => typePage(s, t)); }
render('/brands/', brandsPage);
render('/shop/him/', () => flatPage('/shop/him/', 'Fore Him', 'Shop for him', forGender('him'), 'Golf shoes, polos and everything cut for him, across every sport we carry.'));
render('/shop/her/', () => flatPage('/shop/her/', 'Fore Her', 'Shop for her', forGender('her'), 'Golf shoes, polos, skorts and everything cut for her, across every sport we carry.'));
render('/shop/new-arrivals/', () => flatPage('/shop/new-arrivals/', 'New arrivals', 'Just landed', NEW.length ? NEW : featured(PRODUCTS).slice(0, 48), 'The newest pieces on the shelves, marked new on the live store.'));
if (GIFT.length) render('/shop/with-freebies/', () => flatPage('/shop/with-freebies/', 'With freebies', 'Racket offer', GIFT, 'Rackets that ship with a free item while the offer runs.'));
render('/icon-branches/', storesPage);
render('/icon-size-guide/', sizeGuidePage);
render('/careers/', careersPage);
render('/about/', aboutPage);
render('/contact/', contactPage);
render('/help/delivery/', deliveryPage);
render('/faq/', faqPage);
render('/corporate-orders/', corporatePage);
render('/journal/', journalIndex);
render('/options/journal/', journalOptionsPage);
render('/options/article/', articleOptionsPage);
for (const g of GUIDES) render(`/journal/${g.slug}/`, () => articlePage(g));
setPage('/'); write('/404.html', notFound().replace('<head>', `<head><base href="${esc(BASE)}">`));

console.log(`built ${pages} pages (${forwards} forwards) in ${((Date.now() - t0) / 1000).toFixed(1)}s; css ${(min.length / 1024).toFixed(0)} KB; ${pimgs} product images; ${missing.length} products without a local photo; images ${Object.keys(IMAGES).length}`);
if (missing.length) fs.writeFileSync(path.join(ROOT, 'audit/missing-product-images.json'), JSON.stringify(missing.map((p) => p.id)));
