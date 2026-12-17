// home.mjs: the home page, v3 (the two versions combined). Order: the storefront, alive (value) > brand ticker >
// pick your game > new arrivals > the two rooms > fore him / fore her > the 1 + 1 offer > brands > stores (trust) >
// customer words (proof) > journal > the ICON ball and Icon's own line (close).
import { SITE, OFFER, STORES, VOICES, PRESS } from '../content.mjs';
import { SPORT_LIST, BRANDS, NEW, GIFT, STATS, IMAGES, C, PRODUCTS, typesIn } from '../data.mjs';
import { page, u, esc, ico, img, btn, card, kicker, divider, logo, peso, SPORT_PATH, TYPE_PATH, dirOf, pimg } from '../lib.mjs';
import { GUIDES } from './journal-data.mjs';

const has = (n) => !!IMAGES[n];
const pick = (...names) => names.find(has);
const catBySlug = (re) => [...C.values()].find((c) => re.test(c.path));
const plural = (n, w) => `${n.toLocaleString('en-PH')} ${w}${n === 1 ? '' : 's'}`;

export function storeCard(s, o = {}) {
  const pic = s.front || s.inside;
  return `<article class="store" data-store data-reveal style="--i:${o.i || 0}">
  <div class="store__pic${pic ? '' : ' store__pic--mark'}">${pic ? img(pic, `${s.label}, ${s.place}`, { sizes: '(max-width: 760px) 100vw, 20vw' }) : '<span aria-hidden="true"></span>'}<span class="store__status" data-hours="${esc(JSON.stringify(s.hours))}" hidden></span></div>
  <div class="store__body"><h3 class="store__name">${esc(s.name)}</h3><p class="store__addr">${esc(s.address)}</p><p class="store__hours">${s.hoursText.map((h) => `<span>${esc(h)}</span>`).join('')}</p></div>
  <div class="store__acts"><a class="btn btn--sm" href="tel:${s.phones[0][1]}"><span>Call</span></a><a class="btn btn--sm" href="${esc(s.map)}" target="_blank" rel="noopener"><span>Directions</span>${ico('ext', 'ico--ext')}</a></div>
</article>`;
}

// birds: y = altitude in the sky band, d = crossing time, delay = where in its crossing it starts, s = size,
// f = wing beat, dy = drift; two loose groups and a few singles so the sky never looks programmed
// birds: one sprite (tools/bird_sprite.py). m: 'g' flaps three times then glides, 'f' flaps steadily. f: the cycle,
// p: where in it the bird starts, s: size (smaller is farther, so slower and hazier).
const BIRDS = [
  { y: '9%', d: '26s', delay: '-12s', s: 1, m: 'g', f: '1.7s', p: '-.2s', b: '2.1s', dy: '-26px' }, { y: '12%', d: '26s', delay: '-12.7s', s: .8, m: 'g', f: '1.9s', p: '-.95s', b: '1.8s', dy: '-22px' },
  { y: '7%', d: '26s', delay: '-13.3s', s: .72, m: 'f', f: '.84s', p: '-.3s', b: '2.4s', dy: '-30px' }, { y: '13%', d: '34s', delay: '-27s', s: .66, m: 'g', f: '2.3s', p: '-1.1s', b: '2.6s', dy: '-10px' },
  { y: '5%', d: '30s', delay: '-3s', s: .9, m: 'g', f: '1.6s', p: '-.55s', b: '2s', dy: '-18px' }, { y: '6.5%', d: '30s', delay: '-4.1s', s: .74, m: 'f', f: '.9s', p: '-.12s', b: '2.3s', dy: '-20px' },
];

// the brand band under the hero: golf on one row, racket and the rest on the other, moving in opposite directions,
// logos only. Four copies per row so the loop never shows a gap, even on a very wide screen;
// only the first copy is announced and focusable
function logoBand(brands) {
  const main = (b) => { const c = {}; b.items.forEach((p) => { c[p.sport] = (c[p.sport] || 0) + 1; }); return Object.entries(c).sort((x, y) => y[1] - x[1])[0][0]; };
  const most = (x, y) => y.items.length - x.items.length;
  const golf = brands.filter((b) => main(b) === 'golf').sort(most), rest = brands.filter((b) => main(b) !== 'golf').sort(most);
  const item = (b, live) => live
    ? `<a class="lband__item" href="${u(dirOf(b.cat.path))}">${logo(b, 'logo--white')}</a>`
    : `<span class="lband__item">${logo(b, 'logo--white', false)}</span>`;
  const run = (list) => `<div class="lband__run">${list.map((b) => item(b, true)).join('')}<span aria-hidden="true" style="display:contents">${[0, 1, 2].map(() => list.map((b) => item(b, false)).join('')).join('')}</span></div>`;
  const row = (label, list, rev) => `<div class="lband__row${rev ? ' lband__row--rev' : ''}"><span class="lband__label">${label}</span><div class="lband__track">${run(list)}</div></div>`;
  return `<section class="lband" aria-label="Brands at Icon">${row('Golf', golf)}${row('Racket &amp; more', rest, true)}</section>`;
}

// the two rooms: one data set, three treatments (see /options/rooms/). Each row: name, link, count, price range and up
// to six products with local photos (in stock first), so every treatment previews real products
// Shop by brand: a concave carousel (site.js [data-concave]). Each card is a link: the brand's flagship in-stock photo
// over its own logo. Without script it is a row that scrolls sideways.
const CC_SKIP = { PGM: /\bmat\b/i };
function brandPhoto(b) {
  const skip = CC_SKIP[b.name], pool = b.items.filter((p) => p.inStock && p.local1 && !(skip && skip.test(p.name)));
  return pool.sort((a, c) => c.price - a.price)[0] || b.items.find((p) => p.local1);
}
function concave(brands) {
  const start = brands.reduce((m, b, i) => (b.items.length > brands[m].items.length ? i : m), 0), b0 = brands[start];
  const cards = brands.map((b, i) => {
    const p = brandPhoto(b), n = plural(b.items.length, 'product');
    return `<li class="cc__item"><a class="cc__card" href="${u(dirOf(b.cat.path))}" draggable="false" data-name="${esc(b.name)}" data-sub="${n}"><span class="cc__pic">${p ? `<img src="${u(pimg(p))}" alt="" width="400" height="400" loading="lazy" decoding="async" draggable="false">` : ''}</span><span class="cc__logo">${logo(b, 'logo--ink')}</span><span class="sr-only">, ${n}</span></a></li>`;
  }).join('');
  return `<div class="cc" data-concave data-start="${start}">
    <div class="cc__stage" tabindex="-1" role="group" aria-roledescription="carousel" aria-label="Brands: drag, or use the left and right arrow keys">
      <ul class="cc__track">${cards}</ul>
    </div>
    <div class="cc__bar">
      <a class="cc__cap" href="${u(dirOf(b0.cat.path))}"><b>${esc(b0.name)}</b><span>${plural(b0.items.length, 'product')}, shop the brand ${ico('arrow')}</span></a>
      <div class="cc__ctl"><button class="cc__nav cc__nav--prev" type="button" data-cc-prev aria-label="Previous brand">${ico('arrow')}</button><span class="cc__count"><b>${String(start + 1).padStart(2, '0')}</b> / ${brands.length}</span><button class="cc__nav" type="button" data-cc-next aria-label="Next brand">${ico('arrow')}</button></div>
    </div>
  </div>`;
}

function roomData() {
  const mk = (name, href, items) => {
    const prices = items.map((p) => p.price).filter((v) => v > 0);
    const picks = items.filter((p) => p.local1).sort((a, b) => Number(b.inStock) - Number(a.inStock)).slice(0, 6);
    return { name, href, items, n: items.length, from: prices.length ? Math.min(...prices) : null, to: prices.length ? Math.max(...prices) : null, picks: picks.length ? picks : items.slice(0, 1) };
  };
  const golfTypes = typesIn('golf').sort((a, b) => b.items.length - a.items.length).slice(0, 7);
  const racket = SPORT_LIST.filter((s) => s.world === 'racket');
  return {
    golf: golfTypes.map((t) => mk(t.name, TYPE_PATH('golf', t.key), t.items)),
    racket: racket.map((s) => mk(s.name, SPORT_PATH(s.key), s.items)).concat(typesIn('tennis').filter((t) => ['rackets', 'shoes'].includes(t.key)).map((t) => mk('Tennis ' + t.name.toLowerCase(), TYPE_PATH('tennis', t.key), t.items))),
  };
}
const GOLF_H = 'Every club, <span class="it">every round.</span>', RACKET_H = 'Every match, <span class="it">every rally.</span>';
const products = (n) => `${n} ${n === 1 ? 'product' : 'products'}`;

// option 1, follow card (live on the home page): the room under the pointer opens a little wider, a soft light follows
// the pointer, and a card above the pointer previews a product from the row; thumbnails on touch
function roomsFollow(D) {
  const row = (r) => { const src = u(pimg(r.picks[0])); return `<li><a class="rm__row" href="${u(r.href)}" data-preview="${src}"><span class="rm__thumb" aria-hidden="true"><img src="${src}" alt="" width="600" height="600" loading="lazy"></span><span class="rm__name">${esc(r.name)}</span><span class="rm__meta"><b>${r.n}</b> ${r.n === 1 ? 'product' : 'products'}${r.from ? `<span class="rm__from"> · from ${peso(r.from)}</span>` : ''}</span>${ico('arrow')}</a></li>`; };
  return `<section class="rm" data-rooms aria-label="The golf room and the racket room">
  <div class="rm__room rm__room--golf" data-room><span class="rm__light" aria-hidden="true"></span>${kicker('The golf room')}<h2 class="rm__h">${GOLF_H}</h2><ul class="rm__list" role="list">${D.golf.map(row).join('')}</ul></div>
  <div class="rm__room rm__room--racket" data-room><span class="rm__light" aria-hidden="true"></span>${kicker('The racket room')}<h2 class="rm__h">${RACKET_H}</h2><ul class="rm__list" role="list">${D.racket.map(row).join('')}</ul></div>
  <div class="rm__float" aria-hidden="true"></div>
</section>`;
}

// option 2, showcase (on the home page): one room at a time behind a Golf / Racket switch that recolours the section;
// the headline sits in the switch bar, so the list and the panel start level and end level. The row under the pointer
// or keyboard focus fills the panel: a product that fills its height, the count and price range, three picks, a shop button
function roomsShowcase(D) {
  const card = (r, i) => {
    const [a, ...more] = r.picks;
    return `<figure class="rs__card${i ? '' : ' is-on'}"${i ? ' inert' : ''}><div class="rs__img"><img src="${u(pimg(a))}" alt="${esc(a.name)}" width="600" height="600" loading="lazy"></div>
      <figcaption><div><p class="rs__kick">${esc(r.name)}</p><p class="rs__big">${r.n} <small>${r.n === 1 ? 'product' : 'products'}</small></p>${r.from ? `<p class="rs__range">${r.from === r.to ? peso(r.from) : `${peso(r.from)} to ${peso(r.to)}`}</p>` : ''}</div>
      <div class="rs__picks">${more.slice(0, 3).map((p) => `<a href="${u(dirOf(p.path))}"><img src="${u(pimg(p))}" alt="" width="600" height="600" loading="lazy"><span>${esc(p.brand || '')}</span><b>${peso(p.price)}</b></a>`).join('')}</div>
      ${btn('Shop ' + r.name.toLowerCase(), r.href, 'btn--optic')}</figcaption></figure>`;
  };
  const room = (key, rows) => `<div class="wrap rs__room" id="rs-${key}" role="tabpanel" aria-labelledby="rs-t-${key}"${key === 'racket' ? ' hidden' : ''}>
    <ul class="rs__rows" role="list">${rows.map((r, i) => `<li><a class="rs__row${i ? '' : ' is-on'}" href="${u(r.href)}"><span class="rs__name">${esc(r.name)}</span><span class="rs__n">${products(r.n)}</span>${ico('arrow')}</a></li>`).join('')}</ul>
    <div class="rs__panel">${rows.map(card).join('')}</div>
  </div>`;
  return `<section class="rs" data-showcase data-world="golf" aria-label="Shop by room">
  <div class="wrap rs__bar"><div class="rs__title"><p class="kicker">Shop by room</p><h2 class="rs__h rs__h--golf">${GOLF_H}</h2><h2 class="rs__h rs__h--racket">${RACKET_H}</h2></div>
    <div class="rs__tabs" role="tablist" aria-label="Choose a room"><button type="button" role="tab" id="rs-t-golf" aria-controls="rs-golf" aria-selected="true">The golf room</button><button type="button" role="tab" id="rs-t-racket" aria-controls="rs-racket" aria-selected="false" tabindex="-1">The racket room</button></div></div>
  ${room('golf', D.golf)}
  ${room('racket', D.racket)}
</section>`;
}

// option 3, rolling rows: both rooms side by side; the row under the pointer (or keyboard focus) opens and a strip of
// its products, with prices, rolls through it; on touch the strip shows still under each row
function roomsRolling(D) {
  const row = (r) => {
    const strip = r.picks.slice(0, 6).map((p) => `<span class="rr__pick"><img src="${u(pimg(p))}" alt="" width="600" height="600" loading="lazy"><b>${peso(p.price)}</b></span>`).join('');
    return `<li><a class="rr__row" href="${u(r.href)}"><span class="rr__name">${esc(r.name)}</span><span class="rr__meta"><b>${r.n}</b>${r.from ? ` · from ${peso(r.from)}` : ''}</span>${ico('arrow')}<span class="rr__strip" aria-hidden="true"><span class="rr__run">${strip}${strip}${strip}</span></span></a></li>`;
  };
  const room = (cls, k, h, rows) => `<div class="rr__room rr__room--${cls}">${kicker(k)}<h2 class="rr__h">${h}</h2><ul class="rr__list" role="list">${rows.map(row).join('')}</ul></div>`;
  return `<section class="rr" aria-label="The golf room and the racket room">${room('golf', 'The golf room', GOLF_H, D.golf)}${room('racket', 'The racket room', RACKET_H, D.racket)}</section>`;
}

// ---------------------------------------------------------------- the racket offer: the current split and three options (see /options/offer/)
// Each brand's racket link opens that brand's tennis rackets, a page of products with prices
const RACKETS_OF = { Dunlop: '/products/TENNIS-RACKETS-c150259759', Babolat: '/products/TENNIS-RACKETS-c149704870' };
const brandOf = (name) => BRANDS.find((b) => b.name === name);
const racketsLink = (name) => (RACKETS_OF[name] ? dirOf(RACKETS_OF[name]) : '/shop/with-freebies/');

function offerCurrent(id = 'offer-h') {
  return `<section class="offer" aria-labelledby="${id}">
  <div class="offer__pic">${has('offer-babolat') ? img('offer-babolat', 'A Babolat tennis racket standing between Babolat court shoes and a racket bag on a dark indoor court', { sizes: '(max-width: 900px) 100vw, 105vw' }) : img(pick('launch-spin', 'gen-strings'), 'A tennis racket swung low over a hard court', { sizes: '(max-width: 900px) 100vw, 55vw' })}</div>
  <div class="offer__copy"><span class="courtlines" aria-hidden="true"></span>${kicker('Racket offer')}<h2 class="h1" id="${id}">${esc(OFFER.title)}</h2>
    <p class="offer__score" aria-hidden="true">1<i>+</i>1</p>
    <div class="offer__lines">${OFFER.lines.map((l) => `<div><b>${esc(l.brand)}</b><span>Free: ${esc(l.get)}</span><small>${esc(l.buy)}</small></div>`).join('')}</div>
    <p class="offer__valid">${esc(OFFER.valid)}</p>
    <div class="ctas">${btn('Shop tennis rackets', TYPE_PATH('tennis', 'rackets'), 'btn--optic')}${GIFT.length ? btn('Rackets with freebies', '/shop/with-freebies/', 'btn--clear') : ''}</div></div>
</section>`;
}

// option 1, ticket: one compact coupon; the main part carries the 1 + 1 and the terms, a perforation, and one stub per
// brand with its logo, the free item and the way in
function offerTicket(id) {
  const stubs = OFFER.lines.map((l) => { const b = brandOf(l.brand); return `<a class="ot__stub" href="${u(racketsLink(l.brand))}">${b ? logo(b, 'logo--white') : `<b>${esc(l.brand)}</b>`}<span class="ot__free"><small>Free</small>${esc(l.get)}</span><span class="ot__buy">${esc(l.buy)}</span><span class="ot__go">Shop ${esc(l.brand)} rackets ${ico('arrow')}</span></a>`; }).join('');
  return `<section class="ot" aria-labelledby="${id}"><div class="wrap"><div class="ot__ticket">
  <div class="ot__main">${kicker('Racket offer')}<h2 class="ot__h" id="${id}">${esc(OFFER.title)}</h2><p class="ot__score" aria-hidden="true">1<i>+</i>1</p><p class="ot__valid">${esc(OFFER.valid)}</p><div class="ctas">${btn('Shop tennis rackets', TYPE_PATH('tennis', 'rackets'), 'btn--optic')}</div></div>
  <div class="ot__stubs">${stubs}</div>
</div></div></section>`;
}

// option 2, shop the offer: the terms on the left, the qualifying rackets on the right with prices and an add button,
// so the offer is something to buy, not only to read
function offerShop(id) {
  return `<section class="os" aria-labelledby="${id}"><div class="wrap os__in">
  <div class="os__copy">${kicker('Racket offer')}<h2 class="os__h" id="${id}">${esc(OFFER.title)}</h2>
    <ul class="os__lines" role="list">${OFFER.lines.map((l) => `<li><b>${esc(l.brand)}</b><span>Free: ${esc(l.get)}</span></li>`).join('')}</ul>
    <p class="os__valid">${esc(OFFER.valid)}. With regular-priced rackets.</p>${btn('All rackets with freebies', '/shop/with-freebies/', 'btn--optic')}</div>
  <div class="os__shelf"><div class="rail">${GIFT.slice(0, 10).map((p) => card(p)).join('')}</div></div>
</div></section>`;
}

// option 3, brand duo: the headline once, then a panel per brand with its logo, the free item, a qualifying racket and
// the lowest price among that brand's qualifying rackets
function offerDuo(id) {
  const panel = (l, i) => {
    const b = brandOf(l.brand), rackets = GIFT.filter((p) => p.brand === l.brand), pv = rackets.find((p) => p.local1) || rackets[0];
    const from = rackets.length ? Math.min(...rackets.map((p) => p.price)) : null;
    return `<article class="od__panel od__panel--${i ? 'b' : 'a'}">
      <div class="od__top">${b ? logo(b, 'logo--white') : `<b>${esc(l.brand)}</b>`}<p class="od__free"><small>Free with your racket</small>${esc(l.get)}</p><p class="od__buy">${esc(l.buy)}</p></div>
      ${pv ? `<div class="od__pic"><img src="${u(pimg(pv))}" alt="${esc(pv.name)}" width="600" height="600" loading="lazy"></div>` : ''}
      <div class="od__foot">${from ? `<p class="od__from">${rackets.length} ${rackets.length === 1 ? 'racket' : 'rackets'} from <b>${peso(from)}</b></p>` : ''}${btn('Shop ' + l.brand + ' rackets', racketsLink(l.brand), 'btn--white')}</div>
    </article>`;
  };
  return `<section class="od" aria-labelledby="${id}"><div class="wrap">
  <div class="od__head">${kicker('Racket offer')}<h2 class="od__h" id="${id}">${esc(OFFER.title)}</h2><p class="od__valid">${esc(OFFER.valid)}</p></div>
  <div class="od__duo">${OFFER.lines.map(panel).join('')}</div>
</div></section>`;
}

// the options page for the racket offer: unlinked, noindex like every page of the preview
export function offerOptionsPage() {
  const label = (n, name, note) => `<div class="optsec"><div class="wrap"><p class="opt__n">${n}</p><h2 class="opt__name">${name}</h2><p class="opt__note">${note}</p></div></div>`;
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">The racket offer, <span class="it">three ways.</span></h1><p class="lede">Each one is live, with straight edges top and bottom. The current version is first for comparison.</p></div></section>
${label('Current', 'Split', 'The photo on one side, the offer on the other: the headline, the 1 + 1, each brand and its free item, and two buttons.')}
${offerCurrent('oc-h')}
${label('Option 1', 'Ticket', 'One compact coupon. The 1 + 1 and the terms on the main part; behind a perforation, a stub per brand with its logo, the free item and a link to that brand&rsquo;s rackets.')}
${offerTicket('ot-h')}
${label('Option 2', 'Shop the offer', 'The terms on the left, the rackets that qualify on the right, each with its price and an add button, so the offer can be bought from where it is read.')}
${offerShop('os-h')}
${label('Option 3', 'Brand duo', 'The headline once, then a panel per brand: its logo, the free item, a qualifying racket, how many rackets qualify and from what price.')}
${offerDuo('od-h')}`;
  return page({ title: 'Racket offer options', desc: 'Three live options for the racket offer on the Icon Golf & Sports home page.', body, shop: true });
}

// the options page for the rooms section: unlinked, noindex like every page of the preview
export function roomsOptionsPage() {
  const D = roomData();
  const label = (n, name, note) => `<div class="optsec"><div class="wrap"><p class="opt__n">Option ${n}</p><h2 class="opt__name">${name}</h2><p class="opt__note">${note}</p></div></div>`;
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">The two rooms, <span class="it">three ways.</span></h1><p class="lede">Each one is live: hover the rows, use the keyboard, or open this page on a phone. Option 2 is on the home page.</p></div></section>
${label(1, 'Follow card', 'Both rooms side by side. The room under the pointer opens a little wider and a soft light follows the pointer; a card above the pointer previews a product from the row.')}
${roomsFollow(D)}
${label(2, 'Showcase', 'Now on the home page. One room at a time, with a golf and racket switch that recolours the section. The row under the pointer or the keyboard fills the panel beside it: a product, the count and price range, three picks with prices, and a shop button.')}
${roomsShowcase(D)}
${label(3, 'Rolling rows', 'Both rooms side by side, kept calm until you point at a row: it opens and a strip of its products, with prices, rolls through it. On a phone, the strip sits still under each row.')}
${roomsRolling(D)}`;
  return page({ title: 'Rooms section options', desc: 'Three live options for the rooms section on the Icon Golf & Sports home page.', body });
}

export function homePage() {
  const brands = BRANDS.filter((b) => b.items.length);
  const sports = SPORT_LIST.filter((s) => ['golf', 'tennis', 'pickleball', 'padel', 'badminton', 'table-tennis', 'swim'].includes(s.key));
  const racket = SPORT_LIST.filter((s) => s.world === 'racket');
  // sport tiles: one graded set (tools/tile_grade.py): the operator's photos, and AI stills where none is in use yet
  const tileImg = { golf: pick('tile-golf', 'gen-act-golf'), tennis: pick('tile-tennis', 'gen-act-tennis'), pickleball: pick('tile-pickleball', 'gen-act-pickleball'),
    padel: pick('tile-padel', 'gen-act-padel'), badminton: pick('tile-badminton', 'gen-act-badminton'), 'table-tennis': pick('tile-tabletennis', 'gen-act-tabletennis'), swim: pick('tile-swim', 'gen-act-swim') };
  const newGolf = NEW.filter((p) => p.sport === 'golf').slice(0, 12), newRacket = NEW.filter((p) => p.sport !== 'golf').slice(0, 12);
  const shoesM = catBySlug(/\/MENS-GOLF-SHOES-c/), shoesW = catBySlug(/WOMENS-GOLF-SHOES-c/), poloM = catBySlug(/\/MENS-POLO-c/), poloW = catBySlug(/WOMENS-POLO-c/);
  const golfTypes = typesIn('golf').sort((a, b) => b.items.length - a.items.length).slice(0, 7);
  const hero = IMAGES['hero-store'];

  const body = `
<section class="cine" data-cine data-w="${hero ? hero.w : 1671}" data-h="${hero ? hero.h : 941}" data-mask="${u('/assets/img/hero-mask.png')}" aria-labelledby="hero-h">
  <div class="cine__stage">
    ${img('hero-store', 'The Icon Golf & Sports storefront at golden hour, trees on either side', { sizes: '100vw', eager: true })}
    <canvas aria-hidden="true"></canvas>
    <div class="birds" aria-hidden="true">${BIRDS.map((b) => `<span class="bird bird--${b.m}" style="--y:${b.y};--d:${b.d};--delay:${b.delay};--s:${b.s};--f:${b.f};--p:${b.p};--b:${b.b};--dy:${b.dy}"><i><b></b></i></span>`).join('')}</div>
  </div>
  <div class="cine__copy"><div class="cine__in">
    ${kicker('Icon Golf &amp; Sports')}
    <h1 class="cine__h" id="hero-h" data-vp>Game<br>on<i>.</i></h1>
    <p class="cine__p">${esc(SITE.oneStop.split('. ')[0])}.</p>
    <div class="ctas">${btn('Shop golf', SPORT_PATH('golf'), 'btn--optic btn--lg')}${btn('Shop racket sports', '/sports/#racket', 'btn--clear btn--lg')}</div>
    <p class="cine__meta"><span><b data-count="${STATS.brands}">${STATS.brands}</b> brands</span><span><b data-count="${STATS.products}">${STATS.products.toLocaleString('en-PH')}</b> products</span><span><b>${STORES.length}</b> stores</span></p>
  </div></div>
</section>

${logoBand(brands)}

<section class="band" aria-labelledby="sports-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by sport')}<h2 class="h2" id="sports-h" data-words>Pick your <span class="it">game.</span></h2></div><a class="link" href="${u('/sports/')}">Every sport ${ico('arrow')}</a></div>
  <div class="sports">${sports.map((s, i) => { const p = s.items.find((x) => x.inStock) || s.items[0]; return `<a class="sport" href="${u(SPORT_PATH(s.key))}" data-reveal style="--i:${i}"><span class="sport__pic" data-tilt="5">${has(tileImg[s.key]) ? img(tileImg[s.key], '', { sizes: '(max-width: 760px) 44vw, 14vw', ai: !!IMAGES[tileImg[s.key]].ai }) : `<img class="is-product" src="${u(pimg(p))}" alt="" width="600" height="600" loading="lazy">`}</span><span class="sport__label"><span>${esc(s.name)}</span><small>${s.items.length}</small></span></a>`; }).join('')}</div>
</div></section>

<section class="band band--grey" aria-labelledby="new-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Just landed')}<h2 class="h2" id="new-h" data-words>New <span class="it">arrivals.</span></h2></div>
    <div class="head__tools"><div class="tabs" role="tablist" aria-label="New arrivals by sport"><button role="tab" id="tn-a" aria-selected="true" aria-controls="np-a" type="button">Golf</button><button role="tab" id="tn-b" aria-selected="false" aria-controls="np-b" tabindex="-1" type="button">Racket &amp; more</button></div><a class="link" href="${u('/shop/new-arrivals/')}">Shop all ${ico('arrow')}</a></div></div>
  <div role="tabpanel" id="np-a" aria-labelledby="tn-a"><div class="rail">${(newGolf.length ? newGolf : PRODUCTS.filter((p) => p.sport === 'golf').slice(0, 12)).map((p) => card(p)).join('')}</div></div>
  <div role="tabpanel" id="np-b" aria-labelledby="tn-b" hidden><div class="rail">${(newRacket.length ? newRacket : PRODUCTS.filter((p) => p.sport !== 'golf').slice(0, 12)).map((p) => card(p)).join('')}</div></div>
</div></section>

${roomsShowcase(roomData())}

<section class="band" aria-labelledby="fore-h"><div class="wrap">
  <div class="head">${kicker('Fore Him / Fore Her')}<h2 class="h2" id="fore-h" data-words>Shoes and polos, <span class="it">by fit.</span></h2></div>
  <div class="fore">
    <div class="fore__panel" data-reveal><div class="fore__pic">${has('fore-shoes') ? img('fore-shoes', 'A golfer on the fairway holding a pair of white G/FORE golf shoes in a gloved hand', { sizes: '(max-width: 760px) 100vw, 50vw' }) : img('fore-her', 'G/FORE golf shoes on white plinths against a yellow wall', { sizes: '(max-width: 760px) 100vw, 50vw' })}</div><p class="fore__h">Golf shoes</p><div class="fore__links">${shoesM ? `<a class="chip" href="${u(dirOf(shoesM.path))}">Fore Him</a>` : ''}${shoesW ? `<a class="chip" href="${u(dirOf(shoesW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'shoes'))}">All golf shoes</a></div></div>
    <div class="fore__panel" data-reveal style="--i:1"><div class="fore__pic">${has('fore-polos') ? img('fore-polos', 'A man and a woman in golf wear beside a golf cart by a lake', { sizes: '(max-width: 760px) 100vw, 50vw' }) : img('fore-him', 'Two navy Peter Millar polos and a navy cap', { sizes: '(max-width: 760px) 100vw, 50vw' })}</div><p class="fore__h">Golf polos</p><div class="fore__links">${poloM ? `<a class="chip" href="${u(dirOf(poloM.path))}">Fore Him</a>` : ''}${poloW ? `<a class="chip" href="${u(dirOf(poloW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'apparel'))}">All golf apparel</a></div></div>
  </div>
</div></section>

${offerCurrent()}

<section class="band" aria-labelledby="brands-h" style="padding-top:clamp(28px,3vw,48px)"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by brand')}<h2 class="h2" id="brands-h" data-words>${brands.length} brands, <span class="it">one shop.</span></h2></div><a class="link" href="${u('/brands/')}">Brands A to Z ${ico('arrow')}</a></div>
  ${concave(brands)}
</div></section>

<section class="band band--grey" aria-labelledby="stores-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Visit a store')}<h2 class="h2" id="stores-h" data-words>Five places to <span class="it">gear up.</span></h2><p class="lede">Greenhills, Alabang, Quezon City, the pro shop inside the Makati Sports Club, and Clark. ${esc(PRESS.clark)}</p></div><a class="link" href="${u('/icon-branches/')}">Stores and hours ${ico('arrow')}</a></div>
  <div class="stores">${STORES.map((s, i) => storeCard(s, { i })).join('')}</div>
</div></section>

<section class="band" aria-labelledby="voices-h"><div class="wrap">
  <div class="head">${kicker('From customer reviews')}<h2 class="h2" id="voices-h" data-words>Said by <span class="it">players.</span></h2></div>
  <div class="voices">${VOICES.map((v, i) => `<figure class="voice" data-reveal style="--i:${i}"><blockquote><q>${esc(v.q)}</q></blockquote><footer><b>${esc(v.who)}</b><span class="voice__stars" aria-label="Customer review">\u25CF\u25CF\u25CF\u25CF\u25CF</span></footer></figure>`).join('')}</div>
  <p style="margin-top:18px;font-size:12.5px;color:var(--ink-3)">Reviews as shown on icongolfandsports.ph, names masked as there.</p>
</div></section>

<section class="band band--grey" aria-labelledby="journal-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('The Clubhouse journal')}<h2 class="h2" id="journal-h" data-words>Know your <span class="it">gear.</span></h2></div><a class="link" href="${u('/journal/')}">All guides ${ico('arrow')}</a></div>
  <div class="posts">${GUIDES.slice(0, 3).map((g, i) => `<a class="post" href="${u('/journal/' + g.slug + '/')}" data-reveal style="--i:${i}"><div class="post__pic">${img(pick(g.img, g.fallback), '', { sizes: '(max-width: 900px) 100vw, 33vw', ai: (g.img || '').startsWith('gen-') && has(g.img) })}</div><div class="post__body"><span class="post__k">${esc(g.kicker)}</span><h3 class="post__t">${esc(g.title)}</h3><p class="post__d">${esc(g.dek)}</p></div></a>`).join('')}</div>
</div></section>

<section class="band close3" aria-labelledby="close-h"><span class="courtlines" aria-hidden="true"></span><div class="wrap close3__in">
  <div class="close3__ball"><canvas data-ball="golf" width="360" height="360" role="img" aria-label="The golf ball from the ICON logo, in 3D. Drag to spin it."></canvas><small>Drag to spin</small></div>
  <div><p class="close3__q">${esc(SITE.aboutLead)}.</p><h2 class="close3__h" id="close-h" data-vp>Game on<i>.</i></h2>
    <div class="ctas">${btn('Shop by sport', '/sports/', 'btn--optic btn--lg')}${btn('Find a store', '/icon-branches/', 'btn--clear btn--lg', 'pin')}</div></div>
</div></section>`;

  return page({
    title: '', desc: `${SITE.oneStop}. Golf, tennis, pickleball, padel, badminton and swim gear from ${STATS.brands} brands, five stores in Metro Manila and Clark.`,
    body, shop: true, splash: true, ball: true, cine: true, bodyClass: 'is-home',
    ld: [
      { '@type': 'Organization', '@id': SITE.origin + '/#org', name: SITE.name, url: SITE.origin + '/', logo: 'https://dhgf5mcbrms62.cloudfront.net/30618039/header-GKD8Mj/0fjX4NK-600x600.png', slogan: 'Game On', parentOrganization: { '@type': 'Organization', name: 'Asiatraders Corporation' } },
      { '@type': 'WebSite', '@id': SITE.origin + '/#web', name: SITE.name, url: SITE.origin + '/' },
    ],
  });
}
