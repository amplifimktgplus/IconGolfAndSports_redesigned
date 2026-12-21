// home.mjs: the home page, v3 (the two versions combined). Order: the storefront, alive (value) > brand ticker >
// pick your game > new arrivals > the two rooms > fore him / fore her > brands > stores (trust) >
// customer words (proof) > journal > the ICON ball and Icon's own line (close).
import { SITE, OFFER, STORES, VOICES, PRESS } from '../content.mjs';
import { SPORT_LIST, BRANDS, NEW, STATS, IMAGES, C, PRODUCTS, typesIn } from '../data.mjs';
import { page, u, esc, ico, img, btn, card, kicker, divider, logo, peso, SPORT_PATH, TYPE_PATH, dirOf, pimg, court } from '../lib.mjs';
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
export function logoBand(brands) {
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
// the sports a brand covers at Icon, most in-stock products first (the photo-free options on /options/brands/ show them)
const brandSports = (b) => {
  const c = {};
  b.items.filter((p) => p.inStock).forEach((p) => { c[p.sport] = (c[p.sport] || 0) + 1; });
  return Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k]) => (SPORT_LIST.find((s) => s.key === k) || {}).name || k).join(' · ');
};
function concave(brands) {
  const start = brands.reduce((m, b, i) => (b.items.length > brands[m].items.length ? i : m), 0), b0 = brands[start];
  const cards = brands.map((b, i) => {
    const p = brandPhoto(b), n = plural(b.items.length, 'product'), sp = brandSports(b);
    return `<li class="cc__item"><a class="cc__card" href="${u(dirOf(b.cat.path))}" draggable="false" data-name="${esc(b.name)}" data-sub="${n}"><span class="cc__pic">${p ? `<img src="${u(pimg(p))}" alt="" width="400" height="400" loading="lazy" decoding="async" draggable="false">` : ''}</span><span class="cc__logo">${logo(b, 'logo--ink')}</span><span class="cc__meta" aria-hidden="true"><b>${n}</b>${sp ? `<i>${esc(sp)}</i>` : ''}</span><span class="sr-only">, ${n}</span></a></li>`;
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

// The racket offer's own section (a photo beside the offer) was removed on 21 Dec 2026 at the owner's request ("this
// section looks a dupe of our deals carousel"): the reel's first slide carries the same offer.

// option 1, ticket: one compact coupon; the main part carries the 1 + 1 and the terms, a perforation, and one stub per
// brand with its logo, the free item and the way in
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

// ---------------------------------------------------------------- reviews: the current section and two options (/options/reviews/)
// The three reviews are Icon's own, as shown on icongolfandsports.ph with the names masked as there.
export function voicesCurrent() {
  return `<section class="band" aria-labelledby="voices-h"><div class="wrap">
  <div class="head">${kicker('From customer reviews')}<h2 class="h2" id="voices-h" data-words>Said by <span class="it">players.</span></h2></div>
  <div class="voices">${VOICES.map((v, i) => `<figure class="voice" data-reveal style="--i:${i}"><blockquote><q>${esc(v.q)}</q></blockquote><footer><b>${esc(v.who)}</b><span class="voice__stars" aria-label="Customer review">\u25CF\u25CF\u25CF\u25CF\u25CF</span></footer></figure>`).join('')}</div>
  <p style="margin-top:18px;font-size:12.5px;color:var(--ink-3)">Reviews as shown on icongolfandsports.ph, names masked as there.</p>
</div></section>`;
}
export function voicesSpot() {
  return `<section class="band on-dark vspot" aria-labelledby="vspot-h" data-vspot>
  <div class="wrap vspot__in">
    <div class="vspot__side">${kicker('From customer reviews')}<h2 class="h2" id="vspot-h" data-words>Said by <span class="it">players.</span></h2>
      <div class="vspot__nav"><p class="vspot__count" aria-hidden="true"><b data-vspot-n>01</b><span>/ ${String(VOICES.length).padStart(2, '0')}</span></p>
        <div class="vspot__ctl"><button class="vspot__btn vspot__btn--prev" type="button" data-vspot-prev aria-label="Previous review">${ico('arrow')}</button><button class="vspot__btn" type="button" data-vspot-next aria-label="Next review">${ico('arrow')}</button></div></div></div>
    <div class="vspot__stage" aria-live="polite" aria-roledescription="carousel">
      <span class="vspot__mark" aria-hidden="true">\u201C</span>
      <div class="vspot__qs">${VOICES.map((v, i) => `<figure class="vspot__q${i ? '' : ' is-on'}" data-vspot-q aria-hidden="${i ? 'true' : 'false'}"><blockquote><p>${esc(v.q)}</p></blockquote><figcaption><b>${esc(v.who)}</b><span>Customer review, icongolfandsports.ph</span></figcaption></figure>`).join('')}</div>
      <div class="vspot__bars" aria-hidden="true">${VOICES.map((v, i) => `<span${i ? '' : ' class="is-on"'}><i></i></span>`).join('')}</div>
    </div>
  </div>
  <p class="wrap vspot__src">Reviews as shown on icongolfandsports.ph, names masked as there.</p>
</section>`;
}
export function voicesDeck() {
  return `<section class="band vdeck" aria-labelledby="vdeck-h" data-vdeck>
  <div class="wrap vdeck__in">
    <div class="vdeck__side">${kicker('From customer reviews')}<h2 class="h2" id="vdeck-h" data-words>Said by <span class="it">players.</span></h2>
      <p class="vdeck__hint"><span class="f">Point at a card, or tap it, to bring it to the front.</span><span class="t">Swipe through the cards.</span></p><p class="vdeck__src">Reviews as shown on icongolfandsports.ph, names masked as there.</p></div>
    <ol class="vdeck__cards" data-vdeck-cards>${VOICES.map((v, i) => `<li class="vcard" style="--i:${i}" tabindex="0" data-vcard><span class="vcard__top"><b>Review ${String(i + 1).padStart(2, '0')}</b><i class="vcard__dot" aria-hidden="true"></i></span><blockquote><p>${esc(v.q)}</p></blockquote><span class="vcard__who"><b>${esc(v.who)}</b><small>icongolfandsports.ph</small></span></li>`).join('')}</ol>
  </div>
</section>`;
}
// Option 3: the board. A split-flap scoreboard: each review flips into place tile by tile; the reviewers are its rows.
// Without script the first review shows as plain text; the board itself is decorative and the text is read out.
export function voicesBoard() {
  const pad = (n) => String(n).padStart(2, '0');
  return `<section class="band on-dark vboard" aria-labelledby="vboard-h" data-vboard data-quotes='${JSON.stringify(VOICES.map((v) => v.q)).replace(/'/g, '&#39;')}'>
  <div class="wrap">
    <div class="vboard__head">${kicker('From customer reviews')}<h2 class="h2" id="vboard-h" data-words>Said by <span class="it">players.</span></h2></div>
    <div class="vboard__frame">
      <div class="vboard__top" aria-hidden="true"><span><i class="vboard__dot"></i>Icon clubhouse board</span><span class="vboard__count"><b data-vboard-n>01</b> / ${pad(VOICES.length)}</span></div>
      <div class="vboard__grid" data-vboard-grid><p class="vboard__plain">${esc(VOICES[0].q)}</p></div>
      <p class="vboard__live" aria-live="polite" data-vboard-live>${esc(VOICES[0].q)}</p>
      <ol class="vboard__rows">${VOICES.map((v, i) => `<li><button class="vboard__row${i ? '' : ' is-on'}" type="button" data-vboard-row="${i}" aria-pressed="${i ? 'false' : 'true'}"><span class="vboard__pos">${pad(i + 1)}</span><span class="vboard__name">${esc(v.who)}</span><span class="vboard__src">icongolfandsports.ph</span><span class="vboard__prog" aria-hidden="true"><i></i></span></button></li>`).join('')}</ol>
    </div>
    <p class="vboard__note">Reviews as shown on icongolfandsports.ph, names masked as there.</p>
  </div>
</section>`;
}
// Option 4: the scroll story. The section holds still while you scroll through it and the reviews light up word by word.
export function voicesStory() {
  const pad = (n) => String(n).padStart(2, '0');
  let w = 0;
  // the opening and closing marks ride on the first and last words, so they light with them
  const words = (q) => { const ws = esc(q).split(/\s+/); return ws.map((x, i) => `<span class="w" style="--w:${w++}">${i ? '' : '\u201C'}${x}${i === ws.length - 1 ? '\u201D' : ''}</span>`).join(' '); };
  return `<section class="vstory" aria-labelledby="vstory-h" data-vstory>
  <div class="vstory__pin">
    <div class="vstory__glow" aria-hidden="true"></div>
    <div class="wrap vstory__in">
      <div class="vstory__side">${kicker('From customer reviews')}<h2 class="h2" id="vstory-h">Said by <span class="it">players.</span></h2>
        <ol class="vstory__who">${VOICES.map((v, i) => `<li data-vstory-who="${i}"><span class="vstory__n">${pad(i + 1)}</span><b>${esc(v.who)}</b><small>icongolfandsports.ph</small></li>`).join('')}</ol>
        <p class="vstory__note">Reviews as shown on icongolfandsports.ph, names masked as there.</p></div>
      <div class="vstory__text">${VOICES.map((v, i) => `<blockquote class="vstory__q" data-vstory-q="${i}"><p>${words(v.q)}</p></blockquote>`).join('')}</div>
    </div>
    <div class="vstory__rail" aria-hidden="true"><i data-vstory-bar></i></div>
  </div>
</section>`;
}
export function reviewsOptionsPage() {
  const label = (n, name, note) => `<div class="optsec"><div class="wrap"><p class="opt__n">${n}</p><h2 class="opt__name">${name}</h2><p class="opt__note">${note}</p></div></div>`;
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">The reviews, <span class="it">five ways.</span></h1><p class="lede">The current section first, then four options. Each one is live: hover, click, scroll, swipe on a phone, or use the arrow keys.</p></div></section>
${label('Current', 'Three columns', 'On the home page now: the three reviews side by side, each under a rule.')}
${voicesCurrent()}
${label('Option 1', 'Spotlight', 'One review at a time, large, on Icon navy. It moves on by itself, with a progress bar for each review and a scoreboard count; it pauses while you point at it, and the arrows, keyboard and a swipe change it.')}
${voicesSpot()}
${label('Option 2', 'Scorecards', 'The three reviews dealt like a hand of scorecards. The card you point at, focus or tap rises to the front and the others fan out. On a phone they become a deck you swipe through.')}
${voicesDeck()}
${label('Option 3', 'The board', 'A split-flap scoreboard, the kind that hangs in a clubhouse. Each review flips into place tile by tile, then the board moves on to the next; the reviewers are its rows, so tapping a name flips the board to their review. It holds still while you point at it.')}
${voicesBoard()}
${label('Option 4', 'Scroll story', 'The section holds still while you scroll through it, and the reviews light up word by word as you go. Each reviewer comes forward as their review completes, under a slow light in Icon blue. Scroll on and the page carries on.')}
${voicesStory()}`;
  return page({ title: 'Reviews section options', desc: 'Five live options for the reviews section on the Icon Golf & Sports home page.', body });
}

// ---------------------------------------------------------------- hover options (/options/hover/, 18 Dec 2026)
// The owner asked for the site to "feel more alive, maybe hover animations". One bench of the site's real pieces
// (buttons, links, chips, sport tiles, product cards, journal cards, and the header's menus) and a switch that dresses
// the whole page in one hover style (styles/hover-options.css, scoped under html[data-hv]; site.js). "Current" is the
// site as it is. The owner picks one, and that one then becomes the site's.
// ---------------------------------------------------------------- Shop by brand without photos (/options/brands/, 21 Dec 2026)
// The owner: "show me versions of this without the product images". The brand ring as on the home page, and a switch
// (site.js [data-optswitch]) that sets data-v on it (styles/brand-options.css). Current is the ring as it is now.
const BRAND_NOTES = [
  'On the home page now: each card shows the brand\'s flagship product photo over its logo.',
  'White cards and no photo: the brand\'s logo large, with its product count and its main sports beneath.',
  'Icon-navy cards: the logo in white over a blue rule, the count and the sports in sky blue.',
  'No cards at all: the logos stand on the ring by themselves over their reflections, the one in front in ink and the rest greyed back.',
];
export function brandsOptionsPage() {
  const brands = BRANDS.filter((b) => b.items.length);
  const seg = ['Current', 'Logo', 'Night', 'Float'].map((n, i) => `<button type="button" data-n="${i}" aria-pressed="${i ? 'false' : 'true'}">${i ? `<b>${i}</b>` : ''}${n}</button>`).join('');
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">Shop by brand, <span class="it">without the photos.</span></h1><p class="lede">The brand ring from the home page, with a switch: Current is the ring as it is now, with a product photo on each card, then three versions without photos. Each one is live: drag the ring, use the arrows, or click a card at the side.</p></div></section>
<div class="hvbar" data-optswitch data-target=".cc" data-names="${esc(JSON.stringify(['current', 'logo', 'night', 'float']))}" data-notes="${esc(JSON.stringify(BRAND_NOTES))}"><div class="hvbar__seg" role="group" aria-label="Brand card style">${seg}</div><p class="hvbar__note" data-optnote aria-live="polite">${BRAND_NOTES[0]}</p></div>
<section class="band" aria-labelledby="brands-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by brand')}<h2 class="h2" id="brands-h">${brands.length} brands, <span class="it">one shop.</span></h2></div><a class="link" href="${u('/brands/')}">Brands A to Z ${ico('arrow')}</a></div>
  ${concave(brands)}
</div></section>`;
  return page({ title: 'Shop by brand options', desc: 'Four live versions of the Shop by brand ring on the Icon Golf & Sports home page: the current one and three without product photos.', body });
}

const HV_NOTES = [
  'The site as it is now: colours change, photos zoom gently, underlines come and go.',
  'Colour sweeps through buttons and chips, lines draw in and out, cards lift on a blue rule, arrows go out and come back.',
  'Things answer the pointer: buttons and chips lean toward it, labels roll over, photos and cards tilt under a moving glint.',
  'A court line draws itself around what you point at, links get a rolling ball, and each sport tile draws its own court over the photo.',
];
export function hoverOptionsPage() {
  const tileKey = { golf: 'tile-golf', tennis: 'tile-tennis', pickleball: 'tile-pickleball', padel: 'tile-padel', badminton: 'tile-badminton', 'table-tennis': 'tile-tabletennis', swim: 'tile-swim' };
  const sports = SPORT_LIST.filter((s) => tileKey[s.key] && has(tileKey[s.key]));
  // the court drawn whole (the helper crops to fill; here it sits inside the tile, turned upright by the CSS)
  const courtArt = (k) => court(k).replace('xMidYMid slice', 'xMidYMid meet');
  const pool = NEW.length >= 8 ? NEW : PRODUCTS;
  const cards = [...pool.filter((p) => p.sport === 'golf').slice(0, 4), ...pool.filter((p) => p.sport !== 'golf').slice(0, 4)];
  const chips = typesIn('golf').sort((a, b) => b.items.length - a.items.length).slice(0, 5);
  const seg = ['Current', 'Sweep', 'Kinetic', 'Court lines'].map((n, i) => `<button type="button" data-n="${i}" aria-pressed="${i ? 'false' : 'true'}">${i ? `<b>${i}</b>` : ''}${n}</button>`).join('');
  const h = (t) => `<p class="hvb__h">${t}</p>`;
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">Hover, <span class="it">four ways.</span></h1><p class="lede">The site's own pieces on one page, and a switch that dresses the whole page in one hover style: Current is the site as it is now, then three options. Everything here takes the style, the menus in the header included. A phone has no hover, so there each style shows a press instead; open this page on a computer to see the hovers.</p></div></section>
<div class="hvbar" data-hvswitch data-notes="${esc(JSON.stringify(HV_NOTES))}"><div class="hvbar__seg" role="group" aria-label="Hover style">${seg}</div><p class="hvbar__note" data-hvnote aria-live="polite">${HV_NOTES[0]}</p></div>
<section class="band hvb" aria-label="Buttons, links and chips"><div class="wrap">
  ${h('Buttons, links and chips')}
  <div class="hvb__row">${btn('Shop golf', SPORT_PATH('golf'))}${btn('Find a store', '/icon-branches/', 'btn--ghost')}${btn('Shop the offer', '/sports/tennis/', 'btn--optic')}<a class="link" href="${u('/sports/')}">Every sport ${ico('arrow')}</a></div>
  <div class="hvb__row hvb__chips">${chips.map((t) => `<a class="chip" href="${u(TYPE_PATH('golf', t.key))}">${esc(t.name)}<small>${t.items.length}</small></a>`).join('')}</div>
  <div class="hvb__dark">${btn('Shop now', '/shop/new-arrivals/', 'btn--white')}${btn('Our stores', '/icon-branches/', 'btn--clear')}</div>
</div></section>
<section class="band hvb" aria-label="Shop by sport"><div class="wrap">
  ${h('Shop by sport')}
  <div class="sports">${sports.map((s, i) => `<a class="sport" href="${u(SPORT_PATH(s.key))}" data-reveal style="--i:${i}"><span class="sport__pic" data-tilt="5">${img(tileKey[s.key], '', { sizes: '(max-width: 760px) 44vw, 14vw' })}<span class="sport__court" aria-hidden="true">${courtArt(s.key)}</span></span><span class="sport__label"><span>${esc(s.name)}</span><small>${s.items.length}</small></span></a>`).join('')}</div>
</div></section>
<section class="band band--grey hvb" aria-label="Product cards"><div class="wrap">
  ${h('Product cards')}
  <div class="rail">${cards.map((p) => card(p)).join('')}</div>
</div></section>
<section class="band hvb" aria-label="Journal cards"><div class="wrap">
  ${h('The journal')}
  <div class="posts">${GUIDES.slice(0, 3).map((g, i) => `<a class="post" href="${u('/journal/' + g.slug + '/')}" data-reveal style="--i:${i}"><div class="post__pic">${img(pick(g.img, g.fallback), '', { sizes: '(max-width: 900px) 100vw, 33vw', ai: (g.img || '').startsWith('gen-') && has(g.img) })}</div><div class="post__body"><span class="post__k">${esc(g.kicker)}</span><h3 class="post__t">${esc(g.title)}</h3><p class="post__d">${esc(g.dek)}</p></div></a>`).join('')}</div>
</div></section>`;
  return page({ title: 'Hover options', desc: 'Four live hover styles for the Icon Golf & Sports site: the current one and three options.', body });
}

// ---------------------------------------------------------------- the promo reel and free delivery (18 Dec 2026)
// The owner asked for the live site's slider banners to be remade ("those look really cheap"): seven slides in one
// system (styles/promos.css, site.js), every word read off the live slides (audit/raw/index.html and the owner's
// screenshots) or the catalogue, every picture a catalogue product photo or the photography cut out of Icon's own
// slides, with no baked-in lettering (tools/promo_images.py). The Blue Tees Series 4 Ultra and the Voice Caddie L6 are
// not in the captured catalogue, so their buttons open the brand's page. Icon's free-delivery slide is its own band.
// 21 Dec 2026, the owner: four slides stand on their own banner art (offer, Rocket, Babolat, G/FORE); the Babolat and
// G/FORE art is light (Babolat yellow, a white haze), so those two slides wear dark words and an ink button
// (tone 'light'); the Voice Caddie L6 slide is hidden ("hide remove this banner"), and so is the new arrivals slide
// ("exclude this banner"); both are kept here for when they return.
// The indicator under the reel is the capsule the owner picked from three options (styles/promos.css).
const byId = (id) => PRODUCTS.find((p) => String(p.id) === String(id));
const brandHref = (key) => { const b = BRANDS.find((x) => x.key === key); return b && b.cat ? dirOf(b.cat.path) : '/brands/'; };
function promoReel() {
  const pic = (name, cls, sizes, alt = '') => (has(name) ? img(name, alt, { sizes, cls }) : '');
  const chips = (l) => `<ul class="pslide__chips">${l.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  const kick = (brands, label, dark) => `<p class="pslide__k">${brands.map((b) => logo(b, dark ? 'logo--white' : 'logo--ink')).join('')}<span>${label}</span></p>`;
  // every slide is one picture filling the whole card (the owner, 18 Dec 2026: "banner graphics ... should utilize entire
  // card space"), the words over its dark left side
  const vis = (inner) => `<div class="pslide__vis">${inner}</div>`;
  const set = (inner) => `<div class="pslide__set">${inner}</div>`;
  // a real photograph across the whole card, as on the Blue Tees slide the owner held up as the model (18 Dec 2026)
  const bg = (name) => pic(name, 'pslide__bg', '(max-width: 760px) 86vw, 84vw', '');
  const table = byId(217898031);
  // the sale slide stands on the G/FORE bags actually at 40% off in the catalogue (Golf Bags, compare-at price set)
  const bags = [496435964, 560043925, 560037621].map(byId).filter((p) => p && p.compare && Math.round((1 - p.price / p.compare) * 100) === 40);
  // the Babolat slide speaks for the brand as a whole (the owner, 21 Dec 2026: "change babolat copy to a general babolat
  // line"): the headline is Babolat's own, read off Icon's live Babolat slide ("Rock the courts"), and the line names only
  // what Icon has in stock from Babolat: the kinds of gear, and the sports it has Babolat rackets for
  const bab = PRODUCTS.filter((p) => p.brand === 'Babolat' && p.inStock);
  const and = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] || '');
  const babKinds = [['rackets', /^(rackets|racquets)$/], ['shoes', /^shoes$/], ['bags', /^bags$/]].filter(([, re]) => bab.some((p) => re.test(p.type))).map(([k]) => k);
  const babSports = ['tennis', 'padel', 'badminton'].filter((s) => bab.some((p) => p.sport === s && /^(rackets|racquets)$/.test(p.type)));
  const sets = PRODUCTS.filter((p) => p.brand === 'Rocket' && p.sport === 'badminton' && p.inStock);
  const setPrice = sets.length && sets.every((p) => p.price === sets[0].price) ? `${peso(sets[0].price)} each` : sets.length ? `from ${peso(Math.min(...sets.map((p) => p.price)))}` : '';
  const S = [];
  S.push({ hide: true, tone: 'dark', mod: 'arrivals', label: 'New arrivals', html: `
    ${vis(bg('promo-ph-arrivals'))}
    <div class="pslide__copy">${kick(['Rocket'], 'Badminton', true)}
      <h3 class="pslide__h">New <span class="it">arrivals.</span></h3>
      <p class="pslide__p">See the latest in sports equipment${setPrice ? `, like the Rocket Fuel badminton racket sets at ${setPrice}` : ''}.</p>
      <div class="pslide__cta">${btn('Shop now', brandHref('ROCKET'), 'btn--white')}<a class="pslide__more" href="${u('/shop/new-arrivals/')}">All new arrivals ${ico('arrow')}</a></div></div>` });
  S.push({ tone: 'dark', mod: 'offer', label: OFFER.title, html: `
    ${vis(bg('promo-ph-offer'))}
    <div class="pslide__copy">${kick(['Dunlop', 'Babolat'], 'Racket offer', true)}
      <h3 class="pslide__h">Buy 1 racket, <span class="it">get 1 free item.</span></h3>
      <dl class="pslide__deal">${OFFER.lines.map((l) => `<div><dt>${esc(l.brand)}</dt><dd>${esc(l.get)}</dd></div>`).join('')}</dl>
      <p class="pslide__fine">On regular-priced Dunlop and Babolat tennis rackets. ${esc(OFFER.valid)}.</p>
      <div class="pslide__cta">${btn('Shop tennis rackets', TYPE_PATH('tennis', 'rackets'), 'btn--white')}</div></div>` });
  S.push({ tone: 'dark', mod: 'bluetees', label: 'Blue Tees Series 4 Ultra', html: `
    ${vis(set(pic('promo-bluetees', 'pslide__photo', '(max-width: 760px) 86vw, 60vw', 'The Blue Tees Series 4 Ultra rangefinder and its case, in a black golf bag')))}
    <div class="pslide__copy">${kick(['Blue Tees Golf'], 'Laser rangefinder', true)}
      <h3 class="pslide__h">Series 4 <span class="it">Ultra.</span></h3>
      <p class="pslide__p">The high-end, premium laser rangefinder from Blue Tees, with its most advanced technology to date.</p>
      ${chips(['Flag lock up to 350 yards', 'OLED display', 'IP54 weather resistant'])}
      <div class="pslide__cta">${btn('Shop Blue Tees', brandHref('BLUE TEES GOLF'), 'btn--white')}</div></div>` });
  if (table) S.push({ tone: 'dark', mod: 'table', label: 'Rocket table tennis table', html: `
    ${vis(bg('promo-ph-table'))}
    <div class="pslide__copy">${kick(['Rocket'], 'Table tennis', true)}
      <h3 class="pslide__h">Serve.<br> Smash. <span class="it">Score.</span></h3>
      <p class="pslide__p">The ${esc(table.name)}, ${peso(table.price)}.</p>
      <div class="pslide__cta">${btn('Buy now', dirOf(table.path), 'btn--white')}</div></div>` });
  if (bab.length) S.push({ tone: 'light', mod: 'strike', label: 'Babolat', html: `
    ${vis(bg('promo-ph-strike'))}
    <div class="pslide__copy">${kick(['Babolat'], 'Racket sports', false)}
      <h3 class="pslide__h">Rock <span class="it">the courts.</span></h3>
      <p class="pslide__p">Babolat ${and(babKinds)}${babSports.length ? ` for ${and(babSports)}` : ''}.</p>
      <div class="pslide__cta">${btn('Shop Babolat', brandHref('BABOLAT'), 'btn--ink')}</div></div>` });
  if (bags.length) S.push({ tone: 'light', mod: 'sale', label: '40% off golf bags', html: `
    ${vis(bg('promo-ph-sale'))}
    <div class="pslide__copy">${kick(['G/FORE'], 'Golf bags', false)}
      <h3 class="pslide__h pslide__h--big">40% <span class="it">off.</span></h3>
      <p class="pslide__p">Select styles. Don't miss out.</p>
      <div class="pslide__cta">${btn('Shop golf bags', TYPE_PATH('golf', 'bags'), 'btn--ink')}</div></div>` });
  S.push({ hide: true, tone: 'dark', mod: 'l6', label: 'Voice Caddie L6', html: `
    ${vis(bg('promo-ph-l6'))}
    <div class="pslide__copy">${kick(['Voice Caddie'], 'Laser rangefinder', true)}
      <h3 class="pslide__h">L6. <span class="it">Fast, durable.</span></h3>
      <p class="pslide__p">Advanced pin filtration, and fast, accurate measuring with Spot Measuring and Pin Tracer.</p>
      ${chips(['Spot Measuring', 'Pin Tracer', 'Colour OLED display'])}
      <div class="pslide__cta">${btn('Shop Voice Caddie', brandHref('VOICE CADDIE'), 'btn--white')}</div></div>` });
  const on = S.filter((s) => !s.hide), n = on.length, two = (i) => String(i).padStart(2, '0');
  return `<section class="band reel" aria-labelledby="reel-h" data-reel>
  <div class="wrap"><div class="head head--split"><div>${kicker('On now')}<h2 class="h2" id="reel-h" data-words>The latest <span class="it">at Icon.</span></h2></div>
    <div class="reel__nav"><span class="reel__count" aria-hidden="true"><b data-reel-n>01</b> / ${two(n)}</span><button class="reel__play" type="button" data-reel-play aria-pressed="false" aria-label="Pause the slides"></button><button class="reel__btn reel__btn--prev" type="button" data-reel-prev aria-label="Previous slide">${ico('arrow')}</button><button class="reel__btn" type="button" data-reel-next aria-label="Next slide">${ico('arrow')}</button></div></div></div>
  <div class="reel__track" data-reel-track tabindex="0" role="region" aria-roledescription="carousel" aria-label="Offers and new gear">
    ${on.map((s, i) => `<article class="pslide pslide--${s.tone} pslide--${s.mod}${i ? '' : ' is-on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}: ${esc(s.label)}">${s.html}</article>`).join('\n    ')}
  </div>
  <div class="wrap"><div class="reel__bars">${on.map((s, i) => `<button type="button" aria-label="Slide ${i + 1} of ${n}: ${esc(s.label)}"${i ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div></div>
</section>`;
}
// Icon's first slide, "Free delivery for website orders above PHP 3,500. Valid for NCR customers only. Order now!",
// as a slim marquee (the owner, 18 Dec 2026: "this doesn't have to be this big, it can be an animated marquee"). The
// whole strip is one link; the moving words are hidden from screen readers, which read the link's own name instead.
function shipBand() {
  const item = `<span class="shipq__i">${ico('truck')}<b>Free delivery</b><span>On website orders above <em>${peso(SITE.freeAt)}</em></span><span>NCR (Metro Manila) only</span><span class="shipq__go">Order now ${ico('arrow')}</span></span>`;
  const half = `<span class="shipq__half">${item.repeat(4)}</span>`;
  return `<a class="shipq" href="${u('/sports/')}" aria-label="Free delivery on website orders above ${peso(SITE.freeAt)}, for NCR (Metro Manila) customers only. Order now.">
  <span class="shipq__run" aria-hidden="true">${half}${half}</span>
</a>`;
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

${promoReel()}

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

${shipBand()}

${roomsShowcase(roomData())}

<section class="band" aria-labelledby="fore-h"><div class="wrap">
  <div class="head">${kicker('Fore Him / Fore Her')}<h2 class="h2" id="fore-h" data-words>Shoes and polos, <span class="it">by fit.</span></h2></div>
  <div class="fore">
    <div class="fore__panel" data-reveal><div class="fore__pic">${has('fore-shoes') ? img('fore-shoes', 'A golfer on the fairway holding a pair of white G/FORE golf shoes in a gloved hand', { sizes: '(max-width: 760px) 100vw, 50vw' }) : img('fore-her', 'G/FORE golf shoes on white plinths against a yellow wall', { sizes: '(max-width: 760px) 100vw, 50vw' })}</div><div class="fore__bar"><p class="fore__h">Golf shoes</p><div class="fore__links">${shoesM ? `<a class="chip" href="${u(dirOf(shoesM.path))}">Fore Him</a>` : ''}${shoesW ? `<a class="chip" href="${u(dirOf(shoesW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'shoes'))}">All golf shoes</a></div></div></div>
    <div class="fore__panel" data-reveal style="--i:1"><div class="fore__pic">${has('fore-polos') ? img('fore-polos', 'A man and a woman in golf wear beside a golf cart by a lake', { sizes: '(max-width: 760px) 100vw, 50vw' }) : img('fore-him', 'Two navy Peter Millar polos and a navy cap', { sizes: '(max-width: 760px) 100vw, 50vw' })}</div><div class="fore__bar"><p class="fore__h">Golf polos</p><div class="fore__links">${poloM ? `<a class="chip" href="${u(dirOf(poloM.path))}">Fore Him</a>` : ''}${poloW ? `<a class="chip" href="${u(dirOf(poloW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'apparel'))}">All golf apparel</a></div></div></div>
  </div>
</div></section>

<section class="band" aria-labelledby="brands-h" style="padding-top:clamp(28px,3vw,48px)"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by brand')}<h2 class="h2" id="brands-h" data-words>${brands.length} brands, <span class="it">one shop.</span></h2></div><a class="link" href="${u('/brands/')}">Brands A to Z ${ico('arrow')}</a></div>
  ${concave(brands)}
</div></section>

<section class="band band--grey" aria-labelledby="stores-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Visit a store')}<h2 class="h2" id="stores-h" data-words>Five places to <span class="it">gear up.</span></h2><p class="lede">Greenhills, Alabang, Quezon City, the pro shop inside the Makati Sports Club, and Clark. ${esc(PRESS.clark)}</p></div><a class="link" href="${u('/icon-branches/')}">Stores and hours ${ico('arrow')}</a></div>
  <div class="stores">${STORES.map((s, i) => storeCard(s, { i })).join('')}</div>
</div></section>

${voicesSpot()}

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
