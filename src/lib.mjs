// lib.mjs: page shell (head, promo bar, header + mega panels, drawer, search, bag drawer, quick-add sheet, sticky
// bar, footer, splash, cursor), shared components (buttons, cards, crumbs, court art) and URL handling.
// Every link is written relative to the page that carries it, so the build serves from any sub-path.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { SITE, CONTACT, MARKETS, STORES } from './content.mjs';
import { IMAGES, SPORT_LIST, typesIn, BRANDS, SALE_ID, C, CAPTURED, LOGOS, SPLASH } from './data.mjs';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const peso = (n) => '\u20B1' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const live = (p) => SITE.origin + p;

// ---------------------------------------------------------------- paths: every page is <dir>/index.html
let CUR = '/';
export const setPage = (p) => { CUR = p; };
export const rootRel = () => { const n = CUR.split('/').filter(Boolean).length; return n ? '../'.repeat(n) : './'; };
export function u(p) {
  if (!p || /^(https?:|mailto:|tel:|#|data:)/.test(p)) return p;
  const [path, hash] = p.split('#');
  const clean = path.replace(/^\//, '');
  return rootRel() + clean + (hash != null ? '#' + hash : '');
}
export const dirOf = (path) => (path === '/' ? '/' : path.replace(/\/?$/, '/'));

// ---------------------------------------------------------------- icons (stroke, 24 grid)
const IC = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', ext: '<path d="M7 17L17 7M9 7h8v8"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>', pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M6 9l6 6 6-6"/>', phone: '<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', truck: '<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17.5" cy="17.5" r="1.7"/>',
  store: '<path d="M4 9.5L5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8"/>', back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  ruler: '<path d="M3.5 15.5l12-12 5 5-12 12z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18v3H3zM12 9v11M12 9c-2-3-5.5-3-5.5-1s3.5 1 5.5 1zm0 0c2-3 5.5-3 5.5-1s-3.5 1-5.5 1z"/>',
  ig: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/>', ball: '<circle cx="12" cy="12" r="8.5"/><path d="M8 9.5h.01M12 8h.01M16 9.5h.01M9.5 13h.01M14.5 13h.01M12 16h.01"/>',
  // Icon's channels, drawn in the same line as the rest of the set (18 Dec 2026): Facebook's f, Lazada's heart,
  // Shopee's bag with its S, Zalora's Z
  fb: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M15.2 7.9h-1.4c-1.3 0-2.2.9-2.2 2.2V20M9.4 13h5.4"/>',
  lazada: '<path d="M12 19.6s-7.4-4.4-7.4-9.7A4.1 4.1 0 0 1 12 7.7a4.1 4.1 0 0 1 7.4 2.2c0 5.3-7.4 9.7-7.4 9.7z"/><path d="M9.6 12.4c.6.9 1.4 1.4 2.4 1.4s1.8-.5 2.4-1.4"/>',
  shopee: '<path d="M5.6 8.6h12.8l-.9 10.8a1.1 1.1 0 0 1-1.1 1H7.6a1.1 1.1 0 0 1-1.1-1z"/><path d="M9.2 8.6V7.5a2.8 2.8 0 0 1 5.6 0v1.1"/><path d="M13.9 12.4a2.4 2.4 0 0 0-1.9-.8c-1.1 0-1.9.6-1.9 1.4 0 2 3.9 1.1 3.9 3.1 0 .8-.8 1.5-2 1.5-.9 0-1.7-.4-2.1-1"/>',
  zalora: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.6 8.6h6.8l-6.8 6.8h6.8"/>',
};
// one marketplace's stores as links (footer, delivery page, FAQ); a store whose address is not confirmed yet opens the
// marketplace's search for its name, and says so in its tooltip
export const marketLinks = (m, sep = ', ') => m.names.map((n, i) => `<a href="${m.urls[i]}" target="_blank" rel="noopener"${m.search && m.search[i] ? ` title="Search ${m.where} for ${esc(n)}"` : ''}>${esc(n)}</a>`).join(sep);
export const ico = (k, cls = '') => `<svg class="ico ico--${k}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[k] || ''}</svg>`;

// ---------------------------------------------------------------- images
// each picture's address carries a hash of its bytes (21 Dec 2026): a picture replaced under the same name, as the promo
// reel's were, is then never shown from a browser's cache beside the new page (GitHub Pages lets browsers keep files
// for ten minutes)
const IMG_DIR = new URL('./assets/img/', import.meta.url);
const IMG_V = new Map();
const iu = (file) => {
  if (!IMG_V.has(file)) { let h = ''; try { h = crypto.createHash('sha1').update(fs.readFileSync(new URL(file, IMG_DIR))).digest('hex').slice(0, 8); } catch (e) { h = ''; } IMG_V.set(file, h); }
  const h = IMG_V.get(file);
  return u('/assets/img/' + file) + (h ? '?v=' + h : '');
};
export function img(name, alt, o = {}) {
  const m = IMAGES[name]; if (!m) return '';
  const alts = Object.entries(IMAGES).filter(([k]) => k.startsWith(name + '-') && /-\d+$/.test(k)).map(([, v]) => v);
  const set = [m, ...alts].sort((a, b) => a.w - b.w).map((v) => `${iu(v.file)} ${v.w}w`).join(', ');
  return `<img src="${iu(m.file)}" srcset="${set}" sizes="${o.sizes || '100vw'}" alt="${esc(alt)}" width="${m.w}" height="${m.h}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'}${o.ai ? ' data-ai="generated"' : ''}${o.cls ? ` class="${o.cls}"` : ''} decoding="async">`;
}
// a product's card photo: the local 600 px WebP, or the live photo when the download failed
const remote = (p, k) => { const all = [...(p.images || []), ...(p.gallery || [])].filter((x, i, a) => a.indexOf(x) === i); return all[k - 1] || all[0] || ''; };
export const pimg = (p, k = 1) => ((k === 2 ? p.local2 : p.local1) ? `/assets/p/${p.id}${k === 2 ? '-2' : ''}.webp` : remote(p, k));
export const hasImg2 = (p) => p.local2 || (p.images || []).length + (p.gallery || []).length > 1;

// ---------------------------------------------------------------- small parts
export const btn = (label, href, cls = '', icon = 'arrow') => `<a class="btn ${cls}" href="${u(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}><span>${label}</span>${icon ? ico(/^https?:/.test(href) ? 'ext' : icon, 'ico--' + (/^https?:/.test(href) ? 'ext' : icon)) : ''}</a>`;
// brand logos: Icon's own store images, cut from their backgrounds (tools/brand_logos.py). One file per brand; CSS
// makes it white (logo--white) or ink (logo--ink). --s evens out wide and tall marks so they read at the same weight.
// the splash: Icon's own logo in five pieces (tools/splash_logo.py), each placed at its share of the logo box; the
// ball comes last so it lands on top
const splashLogo = () => (SPLASH ? ['i', 'c', 'n', 'sub', 'o'].map((n) => { const p = SPLASH.pieces[n]; return `<img class="sl sl--${n}" src="${u('/assets/img/splash-' + n + '.webp')}" alt="" width="${p.pw}" height="${p.ph}" style="left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%">`; }).join('') : '');
export const brandSlug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function logo(b, cls = '', named = true) {
  const name = b && b.name ? b.name : String(b), L = LOGOS[brandSlug(name)];
  if (!L) return `<span class="logo-text">${esc(name)}</span>`;
  const s = Math.max(0.4, Math.min(1, Math.pow(L.ratio, -0.45))).toFixed(3);
  return `<img class="logo${cls ? ' ' + cls : ''}" src="${u('/assets/brands/' + brandSlug(name) + '.png')}" alt="${named ? esc(name) : ''}" width="${L.w}" height="${L.h}" style="--s:${s}" decoding="async">`;
}
export const kicker = (t, cls = '') => `<p class="kicker${cls ? ' ' + cls : ''}">${t}</p>`;
export function crumbs(list) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map((c, i) => (i === list.length - 1 ? `<li><span aria-current="page">${esc(c[0])}</span></li>` : `<li><a href="${u(c[1])}">${esc(c[0])}</a></li>`)).join('')}</ol></nav>`;
}
export const crumbsLd = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], ...(c[1] ? { item: live(c[1] === '/' ? '/' : c[1].replace(/\/$/, '')) } : {}) })) });

export function quick(p) {
  return esc(JSON.stringify({ id: p.id, n: p.name, b: p.brand, p: p.price, i: pimg(p), u: dirOf(p.path), live: live(p.path), opts: p.options.map((o) => ({ n: o.n, v: o.v })) }));
}
export function badges(p) {
  return `${p.isNew ? '<span class="badge badge--new">New</span>' : ''}${p.compare ? `<span class="badge badge--sale">Save ${Math.round((1 - p.price / p.compare) * 100)}%</span>` : p.sale ? '<span class="badge badge--sale">On sale</span>' : ''}${p.gift ? '<span class="badge badge--gift">With freebies</span>' : ''}${!p.inStock ? '<span class="badge badge--out">Sold out</span>' : ''}`;
}
export function card(p, o = {}) {
  const i2 = hasImg2(p);
  return `<article class="card${p.inStock ? '' : ' card--out'}" data-brand="${esc(p.brandKey || '')}" data-type="${p.sport}:${p.type}" data-sport="${p.sport}" data-price="${p.price}" data-id="${p.id}" data-ord="${o.ord ?? p.ord}" data-name="${esc(p.name.toLowerCase())}"${p.sale ? ' data-sale="1"' : ''}${p.isNew ? ' data-new="1"' : ''}${p.gift ? ' data-gift="1"' : ''}${o.hidden ? ' hidden' : ''}>
<a class="card__link" href="${u(dirOf(p.path))}" data-cursor-label="View"><div class="card__media"><img class="card__img" src="${u(pimg(p))}" alt="${esc(p.name)}" width="600" height="600" loading="lazy" decoding="async">${i2 ? `<img class="card__img2" src="${u(pimg(p, 2))}" alt="" width="600" height="600" loading="lazy" decoding="async">` : ''}<div class="card__badges">${badges(p)}</div></div>
<div class="card__body"><span class="card__brand">${esc(p.brand)}</span><h3 class="card__name">${esc(p.name)}</h3><div class="card__price"><b>${peso(p.price)}</b>${p.compare ? `<s>${peso(p.compare)}</s>` : ''}</div></div></a>
${p.inStock ? `<button class="card__add" type="button" data-quick="${quick(p)}" aria-label="Add ${esc(p.name)} to bag">${ico('plus')}</button>` : ''}</article>`;
}

// ---------------------------------------------------------------- court and course art (line drawings, currentColor)
const R = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const COURTS = {
  // tennis: 78 x 36 ft, lengthwise along x
  tennis: { vb: '0 0 780 360', d: R(0, 0, 780, 360) + L(0, 45, 780, 45) + L(0, 315, 780, 315) + L(390, -20, 390, 380) + L(180, 45, 180, 315) + L(600, 45, 600, 315) + L(180, 180, 600, 180) + L(0, 180, 8, 180) + L(772, 180, 780, 180) },
  pickleball: { vb: '0 0 440 200', d: R(0, 0, 440, 200) + L(220, -12, 220, 212) + L(150, 0, 150, 200) + L(290, 0, 290, 200) + L(0, 100, 150, 100) + L(290, 100, 440, 100) },
  padel: { vb: '0 0 400 200', d: R(0, 0, 400, 200) + L(200, -12, 200, 212) + L(61, 0, 61, 200) + L(339, 0, 339, 200) + L(61, 100, 339, 100) + `<rect x="-6" y="-6" width="412" height="212" stroke-dasharray="4 6"/>` },
  badminton: { vb: '0 0 670 305', d: R(0, 0, 670, 305) + L(0, 23, 670, 23) + L(0, 282, 670, 282) + L(335, -12, 335, 317) + L(236, 0, 236, 305) + L(434, 0, 434, 305) + L(38, 0, 38, 305) + L(632, 0, 632, 305) + L(0, 152.5, 236, 152.5) + L(434, 152.5, 670, 152.5) },
  'table-tennis': { vb: '0 0 274 152', d: R(0, 0, 274, 152) + L(0, 76, 274, 76) + L(137, -14, 137, 166) + `<rect x="-2" y="-2" width="278" height="156" stroke-width="3"/>` },
  swim: { vb: '0 0 500 250', d: [0, 50, 100, 150, 200, 250].map((y) => L(0, y, 500, y)).join('') + [25, 75, 125, 175, 225].map((y) => L(40, y, 460, y) + L(40, y - 8, 40, y + 8) + L(460, y - 8, 460, y + 8)).join('') },
  'team-sports': { vb: '0 0 470 500', d: R(0, 0, 470, 500) + L(0, 250, 470, 250) + '<circle cx="235" cy="250" r="60"/><path d="M30 0v90a205 205 0 0 0 410 0V0"/><rect x="175" y="0" width="120" height="190"/><circle cx="235" cy="190" r="60"/>' },
  support: { vb: '0 0 300 300', d: [40, 80, 120].map((r) => `<circle cx="150" cy="150" r="${r}"/>`).join('') + L(0, 150, 300, 150) + L(150, 0, 150, 300) },
  golf: { vb: '0 0 600 400', d: '<path d="M-20 330C80 300 120 230 220 210S380 230 450 150 560 40 640 30"/><path d="M-20 380C90 350 140 280 240 262S400 282 470 200 580 90 640 80"/><circle cx="520" cy="95" r="44"/><circle cx="520" cy="95" r="5"/><path d="M520 95V48l22 8-22 8"/><path d="M300 300c20-14 60-10 70 6s-20 26-46 22-38-16-24-28z"/><path d="M120 150c16-10 46-6 52 6s-16 20-36 16-28-12-16-22z"/>' },
};
export function court(kind, cls = '') {
  const c = COURTS[kind] || COURTS.tennis;
  return `<svg class="${cls}" viewBox="${c.vb}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" aria-hidden="true" focusable="false"><g vector-effect="non-scaling-stroke">${c.d.replace(/\/>/g, ' vector-effect="non-scaling-stroke"/>')}</g></svg>`;
}
export function divider(kind = 'fairway', from = 'var(--ink)', to = 'var(--bone)') {
  if (kind === 'fairway') return `<div class="divider" aria-hidden="true" style="background:${to}"><svg viewBox="0 0 1440 110" preserveAspectRatio="none"><path d="M0 0h1440v38c-220 54-420 62-720 30S180 58 0 96z" fill="${from}"/><path class="draw" d="M0 96c180-38 420-58 720-28s500 24 720-30" fill="none" stroke="#3E87C6" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>`;
  return `<div class="divider" aria-hidden="true" style="background:${to}"><svg viewBox="0 0 1440 110" preserveAspectRatio="none"><rect width="1440" height="40" fill="${from}"/><line class="draw" x1="0" y1="62" x2="1440" y2="62" stroke="currentColor" stroke-opacity=".35" stroke-width="2" vector-effect="non-scaling-stroke"/><line class="draw" x1="0" y1="74" x2="1440" y2="74" stroke="currentColor" stroke-opacity=".2" stroke-width="2" vector-effect="non-scaling-stroke"/><line class="draw" x1="720" y1="40" x2="720" y2="110" stroke="currentColor" stroke-opacity=".35" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>`;
}

// ---------------------------------------------------------------- navigation model
export const SPORT_PATH = (k) => `/sports/${k}/`;
export const TYPE_PATH = (s, t) => `/sports/${s}/${t}/`;
const sport = (k) => SPORT_LIST.find((s) => s.key === k);
export const SALE_PATH = () => (C.get(SALE_ID) ? dirOf(C.get(SALE_ID).path) : '/shop/sale/');
const GOLF_GROUPS = [['Clubs', ['drivers', 'fairway-woods', 'utility', 'irons', 'wedges', 'putters']], ['Bags & balls', ['bags', 'balls', 'headcovers']], ['Wear', ['shoes', 'apparel', 'gloves']], ['Gear', ['tech', 'training', 'accessories']]];
function typeLinks(s, keys) { const ts = typesIn(s); return (keys ? keys.map((k) => ts.find((t) => t.key === k)).filter(Boolean) : ts).map((t) => `<li><a href="${u(TYPE_PATH(s, t.key))}">${t.name}<small>${t.items.length}</small></a></li>`).join(''); }
// the drop-downs' feature photos: real Pexels photos in the tiles' cinematic grade (tools/tile_grade.py MENU, 18 Dec 2026)
function feat(name, href, title, sub, ai) { return `<a class="mega__feat" href="${u(href)}">${img(name, '', { sizes: '320px', ai })}<b>${title}</b><span>${sub}</span></a>`; }
function megaPanels() {
  const golf = sport('golf');
  const rk = ['tennis', 'pickleball', 'padel', 'badminton', 'table-tennis'].map(sport).filter(Boolean);
  const more = ['swim', 'team-sports', 'support'].map(sport).filter(Boolean);
  const racketCount = rk.reduce((n, s) => n + s.items.length, 0);
  const col = (h, list) => `<div class="mega__col"><h3>${h}</h3><ul>${list}</ul></div>`;
  return `
<div class="mega" id="mega-golf" hidden><div class="mega__in wrap--wide">${golf ? GOLF_GROUPS.map(([h, keys]) => { const l = typeLinks('golf', keys); return l ? col(h, l) : ''; }).join('') : ''}${feat('menu-golf', SPORT_PATH('golf'), 'Shop all golf', `${golf ? golf.items.length : 0} products`)}</div></div>
<div class="mega" id="mega-racket" hidden><div class="mega__in wrap--wide">${rk.slice(0, 4).map((s) => col(s.name, typeLinks(s.key) + `<li><a href="${u(SPORT_PATH(s.key))}"><b>All ${s.name.toLowerCase()}</b><small>${s.items.length}</small></a></li>`)).join('')}${feat('menu-racket', '/sports/tennis/', 'The racket room', `${racketCount} products for tennis, pickleball, padel, badminton and table tennis`)}</div></div>
<div class="mega" id="mega-more" hidden><div class="mega__in wrap--wide">${[...rk.slice(4), ...more].map((s) => col(s.name, typeLinks(s.key) + `<li><a href="${u(SPORT_PATH(s.key))}"><b>All</b><small>${s.items.length}</small></a></li>`)).join('')}${feat('menu-more', SPORT_PATH('swim'), 'Swim, table tennis and more', `${[...rk.slice(4), ...more].reduce((n, s) => n + s.items.length, 0)} products for the pool, the table, team sports and recovery`)}</div></div>
<div class="mega" id="mega-brands" hidden><div class="mega__in wrap--wide"><div class="mega__brands">${BRANDS.filter((b) => b.items.length).map((b) => `<a href="${u(dirOf(b.cat.path))}">${esc(b.name)}<small>${b.items.length}</small></a>`).join('')}<a href="${u('/brands/')}">All brands<small>A to Z</small></a></div></div></div>`;
}
function navList() {
  const item = (k, label) => `<li class="nav__item"><button class="nav__btn" type="button" data-mega="${k}" aria-expanded="false" aria-controls="mega-${k}" aria-label="${label} menu">${label}${ico('down')}</button></li>`;
  const link = (href, label, cls = '') => `<li class="nav__item"><a class="nav__link${cls}" href="${u(href)}"${CUR === href ? ' aria-current="page"' : ''}>${label}</a></li>`;
  return `<ul class="nav__list" role="list">${item('golf', 'Golf')}${item('racket', 'Racket')}${item('more', 'More')}${item('brands', 'Brands')}${link('/shop/him/', 'Fore Him')}${link('/shop/her/', 'Fore Her')}${link(SALE_PATH(), 'Sale', ' nav__link--sale')}</ul>`;
}
function drawer() {
  const grp = (s) => `<details><summary>${s.name}${ico('plus')}</summary><div class="drawer__links">${typesIn(s.key).map((t) => `<a href="${u(TYPE_PATH(s.key, t.key))}">${t.name}</a>`).join('')}<a href="${u(SPORT_PATH(s.key))}"><b>All ${s.name.toLowerCase()}</b></a></div></details>`;
  return `<div class="drawer" id="drawer" hidden aria-label="Menu">
  <button class="drawer__close" type="button" data-drawer-close aria-label="Close menu">${ico('close')}</button>
  <form class="drawer__search" data-search-form="/products/search/" role="search">${ico('search')}<label class="sr" for="dq">Search products</label><input id="dq" type="search" name="q" placeholder="Search 1,000+ products" autocomplete="off"></form>
  ${SPORT_LIST.map(grp).join('')}
  <a class="drawer__plain" href="${u('/brands/')}">Brands${ico('arrow')}</a>
  <a class="drawer__plain" href="${u('/shop/him/')}">Fore Him${ico('arrow')}</a>
  <a class="drawer__plain" href="${u('/shop/her/')}">Fore Her${ico('arrow')}</a>
  <a class="drawer__plain" href="${u('/shop/new-arrivals/')}">New arrivals${ico('arrow')}</a>
  <a class="drawer__plain drawer__plain--sale" href="${u(SALE_PATH())}">Sale${ico('arrow')}</a>
  <a class="drawer__plain" href="${u('/icon-branches/')}">Stores${ico('pin')}</a>
  <div class="drawer__foot ctas">${btn('Size guide', '/icon-size-guide/', 'btn--ghost', 'ruler')}${btn('Contact us', '/contact/', 'btn--ghost', 'phone')}</div>
</div>`;
}

// ---------------------------------------------------------------- overlays
const searchSheet = () => `<div class="search" data-search data-src="/assets/search.json" hidden role="dialog" aria-modal="true" aria-label="Search products"><div class="search__box">
  <form class="search__bar" role="search">${ico('search')}<label class="sr" for="sq">Search products</label><input id="sq" type="search" placeholder="Search drivers, Babolat, pickleball paddles\u2026" autocomplete="off"><button class="search__x" type="button" data-search-x aria-label="Close search">${ico('close')}</button></form>
  <p class="search__hint" data-search-hint data-idle="Type a product, a brand or a sport.">Type a product, a brand or a sport.</p>
  <div class="search__quick chips">${SPORT_LIST.slice(0, 7).map((s) => `<a class="chip" href="${u(SPORT_PATH(s.key))}">${s.name}</a>`).join('')}</div>
  <div class="search__res" data-search-res></div>
  <a class="btn search__all" data-search-all data-base="/products/search/" href="${u('/products/search/')}" hidden><span>See all results</span>${ico('arrow')}</a>
</div></div>`;
const bagSheet = () => `<aside class="bagd" data-bagd hidden role="dialog" aria-modal="true" aria-labelledby="bagd-h">
  <div class="bagd__head"><h2 id="bagd-h">Your bag</h2><button class="bagd__x" type="button" data-bagd-x aria-label="Close bag">${ico('close')}</button></div>
  <div class="bagd__ship" data-bagd-ship></div>
  <div class="bagd__list" data-bagd-list></div>
  <template data-bag-empty><div class="bagd__empty"><p>Your bag is empty.</p>${btn('Start with new arrivals', '/shop/new-arrivals/', 'btn--ink')}</div></template>
  <div class="bagd__foot" data-bagd-foot hidden><div class="bagd__sum"><span>Subtotal</span><b data-bagd-total></b></div>${btn('View bag and check out', '/products/cart/', 'btn--ink btn--block')}<p class="bagd__note">${esc(SITE.freeShip)} Pick-up at a branch is shown as proposed.</p></div>
</aside>`;
const quickSheet = () => `<div class="handoff" data-qsheet hidden role="dialog" aria-modal="true" aria-labelledby="qs-h"><form class="handoff__card">
  <div style="display:grid;grid-template-columns:84px 1fr auto;gap:14px;align-items:center"><img data-qsheet-img src="" alt="" width="84" height="84" style="width:84px;height:84px;object-fit:contain;background:#fff;border-radius:12px"><div><h2 id="qs-h" data-qsheet-name style="font-size:24px"></h2><p data-qsheet-price style="font-weight:800"></p></div><button class="bagd__x" type="button" data-qsheet-x aria-label="Close">${ico('close')}</button></div>
  <div data-qsheet-opts style="display:grid;gap:14px"></div><button class="btn btn--ink btn--block" type="submit"><span>Add to bag</span>${ico('bag')}</button></form></div>`;

// ---------------------------------------------------------------- sticky bar: past the hero, gone at the footer, x hides it for the session
export function stickyBar(p) {
  if (p) return `<aside class="stick" data-stick aria-label="Add ${esc(p.name)} to bag" hidden><div class="stick__in">
    <span class="stick__thumb"><img src="${u(pimg(p))}" alt="" width="46" height="46"></span>
    <p class="stick__txt"><b>${esc(p.name)}</b><small>${peso(p.price)}${p.compare ? ` <s>${peso(p.compare)}</s>` : ''}</small></p>
    <div class="stick__acts">${p.inStock ? `<button class="btn btn--sm" type="button" data-stick-add><span>Add to bag</span>${ico('bag')}</button>` : `<a class="btn btn--sm btn--bone" href="${u('/icon-branches/')}"><span>Ask a store</span>${ico('pin')}</a>`}</div>
    <button class="stick__x" type="button" data-stick-x aria-label="Hide this bar">${ico('close')}</button></div></aside>`;
  return `<aside class="stick" data-stick aria-label="Shop and stores" hidden><div class="stick__in">
    <p class="stick__txt"><b data-vp>Game on.</b><small>Free NCR shipping from ${peso(SITE.freeAt)} / 5 stores</small></p>
    <div class="stick__acts"><a class="stick__ic" href="${u('/icon-branches/')}" aria-label="Find a store">${ico('pin')}<span>Stores</span></a><a class="btn btn--sm" href="${u('/products/')}"><span>Shop now</span>${ico('arrow')}</a></div>
    <button class="stick__x" type="button" data-stick-x aria-label="Hide this bar">${ico('close')}</button></div></aside>`;
}

// ---------------------------------------------------------------- footer
function footer() {
  const sp = SPORT_LIST.slice(0, 7);
  const col = (h, links) => `<div class="ftr__col"><details open><summary><h2>${h}</h2>${ico('down')}</summary><ul role="list">${links.map(([t, href]) => `<li><a href="${u(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${t}</a></li>`).join('')}</ul></details></div>`;
  return `<footer class="ftr" data-ftr><div class="wrap">
  <div class="ftr__top">
    <div class="ftr__brand"><img src="${u('/assets/img/logo.webp')}" alt="Icon Golf &amp; Sports" width="${IMAGES.logo ? Math.round(IMAGES.logo.w * 46 / IMAGES.logo.h) : 93}" height="46" loading="lazy"><p>${esc(SITE.oneStop)}.</p>
      <div class="ftr__contact"><a href="tel:${CONTACT.phone.tel[0]}">${ico('phone')} ${CONTACT.phone.label}</a><a href="tel:${CONTACT.mobile.tel[0]}">${ico('phone')} ${CONTACT.mobile.label}</a><a href="mailto:${CONTACT.email}">${ico('mail')} ${CONTACT.email}</a><a href="${CONTACT.instagram.url}" target="_blank" rel="noopener">${ico('ig')} ${CONTACT.instagram.handle}</a></div></div>
    ${col('Shop', [...sp.map((s) => [s.name, SPORT_PATH(s.key)]), ['New arrivals', '/shop/new-arrivals/'], ['Sale', SALE_PATH()]])}
    ${col('Brands', [...BRANDS.filter((b) => b.items.length).sort((a, b) => b.items.length - a.items.length).slice(0, 8).map((b) => [b.name, dirOf(b.cat.path)]), ['All brands', '/brands/']])}
    ${col('Help', [['Delivery &amp; pick-up', '/help/delivery/'], ['Return policy', '/products/pages/returns/'], ['Size guide', '/icon-size-guide/'], ['FAQ', '/faq/'], ['Contact us', '/contact/'], ['Your bag', '/products/cart/']])}
    ${col('Icon', [['About us', '/about/'], ['Stores', '/icon-branches/'], ['Careers', '/careers/'], ['Corporate &amp; team orders', '/corporate-orders/'], ['The Clubhouse journal', '/journal/']])}
  </div>
  <div class="ftr__also"><p class="ftr__also-h">Find Icon online</p>
    <div class="ftr__chan"><div class="ftr__socs"><a class="ftr__soc" href="${CONTACT.facebookUrl}" target="_blank" rel="noopener" aria-label="${esc(CONTACT.facebook)} on Facebook" title="Facebook">${ico('fb')}</a><a class="ftr__soc" href="${CONTACT.instagram.url}" target="_blank" rel="noopener" aria-label="${CONTACT.instagram.handle} on Instagram" title="Instagram">${ico('ig')}</a></div>
    ${MARKETS.map((m) => `<div class="ftr__mkt"><a class="ftr__soc" href="${m.urls[0]}" target="_blank" rel="noopener" aria-label="${esc(m.names[0])} on ${m.where}" title="${m.where}">${ico(m.key)}</a><span><b>${m.where}</b>${marketLinks(m, '')}</span></div>`).join('')}</div></div>
  <p class="ftr__word" aria-hidden="true" data-vp data-loop>Game<i></i>n</p>
  <div class="ftr__legal"><span>${esc(SITE.copyright)}</span><span class="ftr__pill">Design concept preview, not the official Icon Golf &amp; Sports website. Prices as captured on ${CAPTURED_HUMAN()}.</span><p class="ftr__by"><img src="${iu('amplifi-powered-by.webp')}" alt="Powered by Amplifi Marketing Plus" width="699" height="53" loading="lazy" decoding="async"></p></div>
</div></footer>`;
}
export const CAPTURED_HUMAN = () => { const d = new Date(CAPTURED + 'T00:00:00Z'); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };

// a content hash of the stylesheet and scripts (set by build.mjs), so a deploy never pairs new pages with cached old assets
let ASSET_V = '';
export const setAssetVersion = (v) => { ASSET_V = v; };
const av = (p) => (ASSET_V ? p + '?v=' + ASSET_V : p);

// ---------------------------------------------------------------- the document
// A description ends on a whole sentence. A cut at a fixed length once left the home page saying "five stores in
// Metro Manila", where the sentence went on "and Clark" (found in the owner's store check, 21 Dec 2026).
const clip = (s, n) => {
  if (s.length <= n) return s;
  let end = -1, m; const re = /[.!?](?=\s|$)/g;
  while ((m = re.exec(s)) && m.index < n) end = m.index;
  return end > 0 ? s.slice(0, end + 1) : s.slice(0, n).replace(/\s+\S*$/, '') + '\u2026';
};
// The preview names no canonical address and no og:url, so a shared link never passes for Icon's own site (the owner,
// 21 Dec 2026); every page stays noindex too. Build with ICON_ON_DOMAIN=1 once the site moves to icongolfandsports.ph
// and both come back. The share image is a full address either way: link previews ignore a relative one.
export const ON_DOMAIN = process.env.ICON_ON_DOMAIN === '1';
export function page(o) {
  const title = o.title ? `${o.title} | ${SITE.name}` : `${SITE.name} | Game On`;
  const desc = clip((o.desc || SITE.oneStop).replace(/\s+/g, ' ').trim(), 300);
  const canonical = live(o.canonical ?? (CUR === '/' ? '/' : CUR.replace(/\/$/, '')));
  const ogImage = new URL(o.ogImage || u('/assets/img/og.jpg'), (ON_DOMAIN ? SITE.origin : SITE.preview) + dirOf(CUR)).href;
  const ld = o.ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [].concat(o.ld) }).replace(/</g, '\\u003c')}</script>` : '';
  const scripts = ['site.js'].concat(o.shop ? ['shop.js'] : [], o.ball ? ['ball.js'] : [], o.cine ? ['hero.js'] : []);
  return `<!doctype html>
<html lang="en" data-root="${rootRel()}" data-free="${SITE.freeAt}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex, nofollow">
${ON_DOMAIN ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta property="og:type" content="${o.ogType || 'website'}"><meta property="og:site_name" content="${SITE.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${ON_DOMAIN ? `<meta property="og:url" content="${esc(canonical)}">` : ''}<meta property="og:image" content="${esc(ogImage)}">
<meta name="theme-color" content="#152130">
<link rel="icon" href="${u('/assets/img/favicon.png')}" type="image/png">
<link rel="preload" href="${u('/assets/fonts/archivo-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${av(u('/assets/css/site.css'))}">
<script>(function(d){var h=d.documentElement;h.classList.add('js');try{if(${o.splash ? 'true' : 'false'}&&!sessionStorage.getItem('icon.splash')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('splash-on')}catch(e){}})(document)</script>
${ld}
</head>
<body class="${o.bodyClass || ''}">
<a class="skip" href="#main">Skip to content</a>
${o.splash ? `<div class="splash" data-splash hidden aria-hidden="true"><div class="splash__logo">${splashLogo()}</div></div>` : ''}
<p class="concept" role="note"><span><b>Design concept</b> by Amplifi Marketing Plus for ICON Golf &amp; Sports</span></p>
<div class="promo" data-promo><div class="promo__track">
  <p class="promo__msg is-on">${esc(SITE.freeShip)}</p>
  <p class="promo__msg">Buy 1 tennis racket, get 1 free item. Valid until December 31, 2026. <a href="${u('/sports/tennis/rackets/')}">Shop rackets</a></p>
  <p class="promo__msg">Five stores: Greenhills, Alabang, Quezon City, Makati Sports Club, Clark. <a href="${u('/icon-branches/')}">Find yours</a></p>
</div></div>
<header class="hdr" data-hdr><div class="hdr__in wrap--wide">
  <a class="hdr__logo" href="${u('/')}" aria-label="Icon Golf &amp; Sports, home"><img src="${u('/assets/img/logo-black.webp')}" alt="Icon Golf &amp; Sports" width="69" height="34"></a>
  <nav class="nav" aria-label="Main">${navList()}</nav>
  <div class="hdr__acts">
    <button class="hdr__ic" type="button" data-search-open aria-label="Search products">${ico('search')}</button>
    <a class="hdr__ic hdr__ic--stores" href="${u('/icon-branches/')}" aria-label="Find a store">${ico('pin')}</a>
    <button class="hdr__ic" type="button" data-bag-open aria-label="Bag, 0 items">${ico('bag')}<span class="hdr__count" data-bag-count>0</span></button>
    <button class="hdr__burger" type="button" data-burger aria-expanded="false" aria-controls="drawer" aria-label="Open menu"><span></span><span></span></button>
  </div>
</div>${megaPanels()}</header>
${drawer()}
<main id="main">
${o.body}
</main>
${stickyBar(o.stickProduct)}
${footer()}
${searchSheet()}${bagSheet()}${quickSheet()}
${scripts.map((s) => `<script src="${av(u('/assets/js/' + s))}" defer></script>`).join('\n')}
</body>
</html>`;
}
