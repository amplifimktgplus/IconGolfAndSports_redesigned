// info.mjs: stores, size guide, careers, return policy, about, contact, delivery and pick-up, FAQ, corporate
// orders (draft), the journal and the 404. Captured words stay as captured; new pages are labelled drafts.
import fs from 'node:fs';
import { SITE, CONTACT, MARKETS, STORES, CAREERS, CHARTS, PRESS, OFFER } from '../content.mjs';
import { STATS, IMAGES, SPORT_LIST, BRANDS } from '../data.mjs';
import { page, u, esc, ico, img, btn, court, kicker, crumbs, crumbsLd, peso, live, CAPTURED_HUMAN, marketLinks, SPORT_PATH, logo, dirOf } from '../lib.mjs';
import { storeCard, logoBand } from './home.mjs';
import { GUIDES } from './journal-data.mjs';

const RETURNS = fs.existsSync(new URL('../data/returns.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('../data/returns.json', import.meta.url), 'utf8')) : null;
const has = (n) => !!IMAGES[n];
const DRAFT = '<p class="draft">Draft page written for this redesign. Wording to be approved by Icon Golf &amp; Sports.</p>';
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hm = (m) => { const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
function phero(o) {
  return `<section class="phero grain${o.light ? ' on-light' : ' lit'}"${o.light ? '' : ' data-spot'}><div class="phero__art" aria-hidden="true" style="color:${o.light ? 'var(--line-ink-2)' : 'rgba(109,164,212,.32)'}">${court(o.art || 'golf')}</div><div class="wrap${o.media ? ' phero__grid' : ''}"><div>${crumbs(o.crumbs)}${o.kicker ? kicker(o.kicker) : ''}<h1>${o.h1}</h1>${o.lede ? `<p class="lede">${o.lede}</p>` : ''}${o.ctas ? `<div class="ctas" style="margin-top:24px">${o.ctas}</div>` : ''}</div>${o.media ? `<div class="phero__media">${o.media}</div>` : ''}</div></section>`;
}
const docNav = (cur) => `<nav class="doc__nav" aria-label="Help">${[['Delivery &amp; pick-up', '/help/delivery/'], ['Return policy', '/products/pages/returns/'], ['Size guide', '/icon-size-guide/'], ['FAQ', '/faq/'], ['Contact us', '/contact/']].map(([t, h]) => `<a href="${u(h)}"${h === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;

export function storesPage() {
  const rows = STORES.map((s, i) => `<article class="storerow" data-store id="${s.key}" data-reveal>
    <div class="store__pic${s.inside || s.front ? '' : ' store__pic--mark'}">${s.inside || s.front ? img(s.inside || s.front, `Inside the ${s.label}`, { sizes: '(max-width: 860px) 100vw, 45vw' }) : '<span aria-hidden="true"></span>'}<span class="store__status" data-hours="${esc(JSON.stringify(s.hours))}" hidden></span></div>
    <div class="storerow__body"><h2 class="storerow__name"><small>${esc(s.label)}</small>${esc(s.name)}</h2><p class="store__addr">${esc(s.address)}</p>
      <dl class="hours">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<dt data-day="${d}">${DAYS[d]}</dt><dd data-day="${d}">${s.hours[d] ? `${hm(s.hours[d][0])} to ${hm(s.hours[d][1])}` : 'Closed'}</dd>`).join('')}</dl>
      <p class="store__hours" style="font-size:13px">As listed: ${s.hoursText.map(esc).join('; ')}</p>
      <div class="ctas">${s.phones.map(([l, t]) => `<a class="btn btn--sm btn--bone" href="tel:${t}"><span>${esc(l)}</span>${ico('phone')}</a>`).join('')}<a class="btn btn--sm btn--ghost" href="${esc(s.map)}" target="_blank" rel="noopener"><span>Get directions</span>${ico('ext', 'ico--ext')}</a></div></div>
  </article>`).join('');
  const body = `${phero({ h1: 'Icon Golf &amp; Sports <span class="it">stores</span>', kicker: 'Five places to gear up', crumbs: [['Home', '/'], ['Stores', null]], lede: 'Greenhills, Alabang, Quezon City, the pro shop inside the Makati Sports Club, and Clark Cityfront Mall. Open-now status is worked out in Manila time from the hours below.', art: 'golf', media: has('front-clark') ? img('front-clark', 'The Icon Golf & Sports storefront at Clark Cityfront Mall', { sizes: '(max-width: 860px) 100vw, 45vw', eager: true }) : '' })}
<section class="band band--tight"><div class="wrap storelist">${rows}</div></section>
<section class="band on-light"><div class="wrap phero__grid" style="align-items:center"><div>${kicker('About us')}<h2 class="h2" style="margin-bottom:18px">${esc(SITE.aboutLead)}</h2><p class="lede">${esc(SITE.aboutBody)}</p><div class="ctas" style="margin-top:24px">${btn('More about Icon', '/about/', 'btn--ink')}</div></div>${has('store-about') ? `<div class="phero__media">${img('store-about', 'An Icon Golf & Sports counter with the ICON sign above it', { sizes: '(max-width: 860px) 100vw, 45vw' })}</div>` : ''}</div></section>`;
  return page({ title: 'Stores', desc: 'Icon Golf & Sports stores in San Juan, Alabang, Quezon City, Makati Sports Club and Clark, with hours, phone numbers and directions.', body, canonical: '/icon-branches',
    ld: [crumbsLd([['Home', '/'], ['Stores', null]]), ...STORES.map((s) => ({ '@type': 'SportingGoodsStore', name: `${SITE.name} ${s.name}`, address: s.address, telephone: s.phones.map((p) => p[1]), url: live('/icon-branches'), parentOrganization: { '@type': 'Organization', name: SITE.name } }))] });
}

export function sizeGuidePage() {
  const body = `${phero({ h1: 'Size <span class="it">guide</span>', kicker: 'Find your fit', crumbs: [['Home', '/'], ['Size guide', null]], lede: 'The size charts Icon publishes for tennis and badminton shoes and for G/FORE golf shoes. Tap a chart to see it full size.', art: 'tennis', light: true })}
<section class="on-light"><div class="wrap doc">${docNav('/icon-size-guide/')}<div class="doc__main"><div class="charts">${CHARTS.map((c) => `<figure class="chartfig"><button type="button" data-lb-src="${u('/assets/img/' + (IMAGES[c.img] || {}).file)}" data-lb-alt="${esc(c.title)}" aria-label="Open ${esc(c.title)} full size">${img(c.img, c.title, { sizes: '(max-width: 860px) 100vw, 50vw' })}</button><figcaption style="padding:12px 16px;font-weight:700">${esc(c.title)}</figcaption></figure>`).join('')}</div></div></div></section>
<div class="lb" data-lb hidden role="dialog" aria-modal="true" aria-label="Size chart"><img src="" alt="" width="1200" height="750"><button type="button" aria-label="Close">${ico('close')}</button></div>`;
  return page({ title: 'Size guide', desc: 'Icon Golf & Sports size charts: tennis and badminton shoes, G/FORE golf shoe sizes and widths.', body, shop: true, canonical: '/icon-size-guide' });
}

export function careersPage() {
  const body = `${phero({ h1: 'Careers', kicker: 'Join the team', crumbs: [['Home', '/'], ['Careers', null]], lede: esc(CAREERS.lead), art: 'tennis', media: has('store-qc') ? img('store-qc', 'Inside the Icon Golf & Sports Quezon City store', { sizes: '(max-width: 860px) 100vw, 45vw', eager: true }) : '' })}
<section class="band band--optic on-light close"><div class="wrap"><h2 class="h1">${esc(CAREERS.h)}</h2><p class="lede" style="margin:18px auto 0">${esc(CAREERS.body)}</p><div class="ctas">${btn('Apply now', CAREERS.apply, 'btn--ink btn--lg', 'mail')}</div></div></section>`;
  return page({ title: 'Careers at Icon Golf', desc: CAREERS.lead, body, canonical: '/careers' });
}

export function returnsPage() {
  const main = RETURNS && RETURNS.html
    ? `<div class="prose">${RETURNS.html}</div><p class="doc__src">As published on icongolfandsports.ph, captured ${esc(RETURNS.captured || CAPTURED_HUMAN())}.</p>`
    : `<div class="prose"><p>Icon's return policy is published on its live store, where it is loaded by the store software and could not be captured for this preview.</p><p>${btn('Read the return policy on the live store', live('/products/pages/returns'), 'btn--ink')}</p><p>For help with a return, contact online orders at <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> or call ${esc(CONTACT.phone.label)}.</p></div>`;
  const body = `${phero({ h1: 'Return <span class="it">policy</span>', kicker: 'Help', crumbs: [['Home', '/'], ['Help', '/help/delivery/'], ['Return policy', null]], art: 'tennis', light: true })}
<section class="on-light"><div class="wrap doc">${docNav('/products/pages/returns/')}<div class="doc__main">${main}</div></div></section>`;
  return page({ title: 'Return Policy', desc: 'Icon Golf & Sports return policy.', body, canonical: '/products/pages/returns' });
}

export function deliveryPage() {
  const body = `${phero({ h1: 'Delivery <span class="it">&amp; pick-up</span>', kicker: 'Help', crumbs: [['Home', '/'], ['Help', null]], art: 'golf', light: true })}
<section class="on-light"><div class="wrap doc">${docNav('/help/delivery/')}<div class="doc__main prose">
  <h2>Free shipping within NCR</h2><p>${esc(SITE.freeShip)} ${esc(SITE.freeShipBanner)}</p>
  <h2>Pick up at a branch</h2>${DRAFT}<p>Proposed for the new site: choose one of the five stores at checkout and collect your order there. Store hours and phone numbers are on the <a href="${u('/icon-branches/')}">stores page</a>.</p>
  <h2>Shop Icon on marketplaces</h2><p>Icon's official stores:</p><ul>${MARKETS.map((m) => `<li><b>${m.where}:</b> ${marketLinks(m)}</li>`).join('')}</ul>
  <h2>Questions about an order</h2><p>Email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>, call ${esc(CONTACT.phone.label)} or ${esc(CONTACT.mobile.label)}.</p>
</div></div></section>`;
  return page({ title: 'Delivery and pick-up', desc: SITE.freeShip, body, canonical: '/help/delivery' });
}

export function contactPage() {
  const body = `${phero({ h1: 'Contact <span class="it">us</span>', kicker: 'Online orders and stores', crumbs: [['Home', '/'], ['Contact us', null]], art: 'tennis', light: true })}
<section class="on-light"><div class="wrap" style="padding-bottom:90px">
  <div class="contacts">
    <div class="ccard">${ico('phone')}<h2>Phone</h2><p>${CONTACT.phone.tel.map((t, i) => `<a href="tel:${t}">${i ? '(02) 8 709 5593' : '(02) 8 709 5591'}</a>`).join(' or ')}</p></div>
    <div class="ccard">${ico('phone')}<h2>Cellphone</h2><p><a href="tel:${CONTACT.mobile.tel[0]}">${esc(CONTACT.mobile.label)}</a></p></div>
    <div class="ccard">${ico('mail')}<h2>Email</h2><p><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p></div>
  </div>
  <div class="head" style="margin-top:60px">${kicker('Or call a store')}<h2 class="h2">Stores</h2></div>
  <div class="stores">${STORES.map((s, i) => storeCard(s, { i })).join('')}</div>
  <div class="prose" style="margin-top:50px"><p><b>Facebook:</b> <a href="${CONTACT.facebookUrl}" target="_blank" rel="noopener">${esc(CONTACT.facebook)}</a>. <b>Instagram:</b> <a href="${CONTACT.instagram.url}" target="_blank" rel="noopener">${CONTACT.instagram.handle}</a>.</p></div>
</div></section>`;
  return page({ title: 'Contact us', desc: `Icon Golf & Sports online orders: ${CONTACT.phone.label}, ${CONTACT.mobile.label}, ${CONTACT.email}.`, body, canonical: '/contact' });
}

// ---------------------------------------------------------------- About us, told as a story (21 Dec 2026)
// The owner: "I want this entire Icon to look more interesting, and tells the story visually beautiful", for the About
// us page, from what Icon's site says now. Icon's own About paragraph, word for word, is split into its four sentences
// and each opens a chapter: who Icon is; the brands (SunStar's line on Asiatraders' distributorships, every logo); every
// game (the sports, with live counts); the five stores (Clark, per SunStar, the first outside Manila); and Game On.
// No date or claim appears that Icon's site or that article does not give.
const ABOUT_TILES = [['golf', 'tile-golf'], ['tennis', 'tile-tennis'], ['badminton', 'tile-badminton'], ['pickleball', 'tile-pickleball'], ['padel', 'tile-padel'], ['table-tennis', 'tile-tabletennis'], ['swim', 'tile-swim']];
const EXCLUSIVE = ['Dunlop', 'Slazenger', 'Honma', 'Babolat', 'G/FORE', 'Peter Millar', 'Rocket'];   // PRESS.distrib, in its order
export function aboutPage() {
  const [who, offers, carries, gameOn] = SITE.aboutBody.split(/(?<=\.)\s+(?=[A-Z])/);
  const tiles = ABOUT_TILES.map(([k, t]) => ({ s: SPORT_LIST.find((x) => x.key === k), t })).filter((x) => x.s && x.s.items.length && has(x.t));
  const more = SPORT_LIST.filter((s) => s.items.length && !tiles.some((x) => x.s.key === s.key));
  const ex = EXCLUSIVE.map((n) => BRANDS.find((b) => b.name.toLowerCase() === n.toLowerCase())).filter((b) => b && b.cat);
  const brands = BRANDS.filter((b) => b.items.length);
  const and = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0] || '');
  const pic = (k, alt, sizes, o = {}) => (k && has(k) ? img(k, alt, { sizes, ...o }) : '');
  const chap = (n, label) => `<p class="ab__k"><b aria-hidden="true">${n}</b><span>${label}</span></p>`;
  const body = `
<section class="ab-hero" aria-labelledby="ab-h">
  <div class="ab-hero__pic">${pic('about-hero', 'The Icon Golf &amp; Sports storefront at golden hour', '100vw', { eager: true })}</div>
  <div class="wrap ab-hero__in">${crumbs([['Home', '/'], ['About us', null]])}<p class="ab-hero__k">About Icon Golf &amp; Sports</p><h1 class="ab-hero__h" id="ab-h">Game <span class="it">on.</span></h1><p class="ab-hero__lede">${esc(SITE.aboutLead)}.</p></div>
  <a class="ab-hero__down" href="#ab-who" aria-label="Read the story">${ico('arrow')}</a>
</section>

<section class="band ab-who" id="ab-who"><div class="wrap ab-who__grid">
  <div class="ab-who__text" data-reveal>${chap('01', 'Who we are')}<h2 class="h2">A one-stop <span class="it">shop.</span></h2><p class="ab__big">${esc(who)}</p><p class="ab__p">${esc(offers)}</p></div>
  <div class="ab-who__pics">
    <div class="ab-who__a" data-reveal>${pic('about-in-sanjuan', 'Inside the San Juan Branch, the Icon wall over the counter', '(max-width: 760px) 50vw, 25vw')}</div>
    <div class="ab-who__b" data-reveal style="--i:1">${pic('about-in-makati', 'A wall of tennis, padel and badminton rackets at the Makati Sports Club Pro Shop', '(max-width: 760px) 50vw, 25vw')}</div>
    <div class="ab-who__c" data-reveal style="--i:2">${pic('about-in-qc', 'Caps, the Icon sign and Babolat rackets at the Quezon City Branch', '(max-width: 760px) 100vw, 50vw')}</div>
  </div>
</div></section>

<div class="ab-band" aria-hidden="true"><div class="ab-band__a">${pic('about-golf', '', '(max-width: 760px) 100vw, 50vw')}</div><div class="ab-band__b">${pic('about-racket', '', '(max-width: 760px) 100vw, 50vw')}</div></div>

<section class="band on-dark ab-brands" aria-labelledby="ab-brands-h"><div class="wrap">
  <div data-reveal>${chap('02', 'The brands')}<h2 class="h2" id="ab-brands-h">Premium international <span class="it">brands.</span></h2><p class="ab__big">${esc(carries)}</p></div>
  <div class="ab-brands__grid">
    <p class="ab-brands__n" data-reveal><b data-count="${brands.length}">${brands.length}</b><span>brands on the shelves</span></p>
    <div class="ab-quote" data-reveal style="--i:1"><blockquote><p>\u201C${esc(PRESS.distrib)}\u201D</p></blockquote><p class="ab-quote__src">${esc(PRESS.source)}. <a href="${PRESS.url}" target="_blank" rel="noopener">Read the article \u2197</a></p>
      <div class="ab-quote__logos">${ex.map((b) => `<a href="${u(dirOf(b.cat.path))}" aria-label="${esc(b.name)}">${logo(b, 'logo--white', false)}</a>`).join('')}</div></div>
  </div>
  <div class="ab-use">${[['about-bags', 'G/FORE golf bags standing in a row on the grass'], ['about-shoes', 'A golfer holding a pair of white golf shoes'], ['about-court', 'A tennis player\'s shoe and shadow on a blue court']].map(([k, alt], i) => `<div class="ab-use__pic" data-reveal style="--i:${i}">${pic(k, alt, '(max-width: 760px) 70vw, 30vw')}</div>`).join('')}</div>
</div>
${logoBand(brands)}</section>

<section class="band ab-games" aria-labelledby="ab-games-h"><div class="wrap">
  <div data-reveal>${chap('03', 'Every game')}<h2 class="h2" id="ab-games-h"><b data-count="${STATS.products}">${STATS.products.toLocaleString('en-PH')}</b> products, <span class="it">every game.</span></h2></div>
  <div class="ab-games__row">${tiles.map(({ s, t }, i) => `<a class="ab-game" href="${u(SPORT_PATH(s.key))}" data-reveal style="--i:${i % 4}"><span class="ab-game__pic">${img(t, '', { sizes: '(max-width: 760px) 60vw, 14vw' })}</span><span class="ab-game__name">${esc(s.name)}</span><span class="ab-game__n"><b data-count="${s.items.length}">${s.items.length}</b> products</span></a>`).join('')}</div>
  ${more.length ? `<p class="ab-games__more">And ${and(more.map((s) => `<a href="${u(SPORT_PATH(s.key))}">${esc(s.name.toLowerCase())}</a>`))}.</p>` : ''}
</div></section>

<section class="band ab-stores" aria-labelledby="ab-stores-h"><div class="wrap">
  <div data-reveal>${chap('04', 'Where to find us')}<h2 class="h2" id="ab-stores-h">${STORES.length === 5 ? 'Five' : STORES.length} <span class="it">stores.</span></h2><p class="ab__big">In Metro Manila and Clark.</p></div>
  <div class="ab-stores__row">${STORES.map((s, i) => `<a class="ab-store${s.key === 'clark' ? ' ab-store--first' : ''}" href="${u('/icon-branches/')}#${s.key}" data-reveal style="--i:${i}"><span class="ab-store__pic">${pic(s.front || s.inside, `${s.label}, ${s.place}`, '(max-width: 760px) 62vw, 20vw')}</span><span class="ab-store__name">${esc(s.label)}</span><span class="ab-store__place">${esc(s.place)}</span>${s.key === 'clark' ? `<span class="ab-store__note">${esc(PRESS.clark)}</span>` : ''}</a>`).join('')}</div>
</div></section>

<section class="ab-close on-dark grain" aria-labelledby="ab-close-h"><div class="ab-close__pic" aria-hidden="true">${pic('about-hero', '', '100vw')}</div><div class="wrap">
  ${chap('05', 'Game on')}<h2 class="sr-only" id="ab-close-h">Game on</h2>
  <p class="ab-close__said">${esc(gameOn).replace(/&quot;Game On&quot;|"Game On"/, '<em>\u201CGame On\u201D</em>')}</p>
  <div class="ctas">${btn('Visit a store', '/icon-branches/', 'btn--white btn--lg', 'pin')}${btn('Shop every sport', '/sports/', 'btn--clear btn--lg')}${btn('Careers', '/careers/', 'btn--clear btn--lg')}</div>
</div></section>`;
  return page({ title: 'About us', desc: SITE.aboutBody, body, canonical: '/about' });
}

// the About page before the story (kept for reference until the owner signs the story off)
export function aboutPageClassic() {
  const body = `${phero({ h1: 'About <span class="it">Icon</span>', kicker: 'Game on', crumbs: [['Home', '/'], ['About us', null]], lede: esc(SITE.aboutLead) + '.', art: 'golf', media: has('front-sanjuan') ? img('front-sanjuan', 'The Icon Golf storefront at Eton Square, Greenhills', { sizes: '(max-width: 860px) 100vw, 45vw', eager: true }) : '' })}
<section class="band on-light"><div class="wrap">
  <div class="facts" style="margin-bottom:56px"><div class="fact"><b data-count="${STATS.brands}">${STATS.brands}</b><span>brands on the shelves</span></div><div class="fact"><b data-count="${STATS.products}">${STATS.products}</b><span>products online</span></div><div class="fact"><b>5</b><span>stores in Metro Manila and Clark</span></div><div class="fact"><b>2023</b><span>Clark opens, the first store outside Manila</span></div></div>
  <div class="phero__grid" style="align-items:start"><div class="prose"><h2>Who we are</h2><p>${esc(SITE.aboutBody)}</p><p>${esc(SITE.oneStop)}.</p></div>
  <div class="prose"><h2>In the press</h2><blockquote><p>\u201C${esc(PRESS.distrib)}\u201D</p></blockquote><p style="font-size:14px">${esc(PRESS.source)}. <a href="${PRESS.url}" target="_blank" rel="noopener">Read the article \u2197</a></p><p>${esc(PRESS.clark)}</p></div></div>
  <div class="ctas" style="margin-top:40px">${btn('Visit a store', '/icon-branches/', 'btn--ink btn--lg', 'pin')}${btn('Careers', '/careers/', 'btn--ghost btn--lg')}</div>
</div></section>`;
  return page({ title: 'About us', desc: SITE.aboutBody, body, canonical: '/about' });
}

export function faqPage() {
  const qa = [
    ['Do you deliver for free?', `<p>${esc(SITE.freeShip)} ${esc(SITE.freeShipBanner)}</p>`],
    ['Is there a racket promo right now?', `<p>${esc(OFFER.title)}. ${OFFER.lines.map((l) => `${esc(l.buy)}: get ${esc(l.get)}.`).join(' ')} ${esc(OFFER.valid)}.</p>`],
    ['Where are your stores and when are they open?', `<ul>${STORES.map((s) => `<li><b>${esc(s.label)}</b>, ${esc(s.place)}: ${s.hoursText.map(esc).join('; ')}</li>`).join('')}</ul><p><a href="${u('/icon-branches/')}">Open the stores page</a></p>`],
    ['Can I pick up my online order at a store?', `${DRAFT}<p>Proposed for the new site: choose a branch at checkout.</p>`],
    ['How do returns work?', `<p>Read the <a href="${u('/products/pages/returns/')}">return policy</a>, or email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>.</p>`],
    ['How do I find my size?', `<p>Our <a href="${u('/icon-size-guide/')}">size guide</a> has the tennis and badminton chart and G/FORE's golf shoe sizes and widths.</p>`],
    ['Can I buy from Icon on Lazada, Shopee or Zalora?', `<ul>${MARKETS.map((m) => `<li><b>${m.where}:</b> ${marketLinks(m)}</li>`).join('')}</ul>`],
    ['How do I contact online orders?', `<p>${esc(CONTACT.phone.label)}, ${esc(CONTACT.mobile.label)}, <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>.</p>`],
    ['Are you hiring?', `<p>${esc(CAREERS.lead)} <a href="${u('/careers/')}">See careers</a>.</p>`],
  ];
  const body = `${phero({ h1: 'Questions, <span class="it">answered</span>', kicker: 'FAQ', crumbs: [['Home', '/'], ['FAQ', null]], art: 'tennis', light: true })}
<section class="on-light"><div class="wrap doc">${docNav('/faq/')}<div class="doc__main"><div class="faq">${qa.map(([q, a]) => `<details><summary>${esc(q)}${ico('plus')}</summary><div class="faq__a">${a}</div></details>`).join('')}</div></div></div></section>`;
  return page({ title: 'FAQ', desc: 'Delivery, stores, returns, sizes and contact for Icon Golf & Sports.', body, canonical: '/faq',
    ld: [{ '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })) }] });
}

// the owner (21 Dec 2026): "Redesign layout here", and the product counts beside the copy are "not necessary here". The
// four things to tell us become four numbered cards (each with a short label over the draft's own line), and the ways to
// reach the team one navy panel, with the email and the first phone number as buttons.
const CORP_ASKS = [
  ['Event and date', 'The event or team, and the date you need everything by.'],
  ['Sport and gear', 'The sport and the products or brands you have in mind.'],
  ['Quantities and sizes', 'Quantities and sizes, if apparel or shoes are involved.'],
  ['Delivery or pick-up', 'Where the order should go: delivery or a branch.'],
];
export function corporatePage() {
  const [tel1, tel2] = CONTACT.phone.tel, n2 = CONTACT.phone.label.replace(/\s*\/\s*(\d+)$/, '').replace(/\d{2}$/, '') + (CONTACT.phone.label.match(/\/\s*(\d+)$/) || [, ''])[1];
  const body = `${phero({ h1: 'Corporate &amp; <span class="it">team orders</span>', kicker: 'For companies, clubs and organisers', crumbs: [['Home', '/'], ['Corporate &amp; team orders', null]], lede: 'Tournament giveaways, team gear and gifts for golfers and racket players, from the brands on our shelves.', art: 'golf' })}
<section class="band on-light corp"><div class="wrap">${DRAFT}
  <div class="corp__head">${kicker('Before you get in touch')}<h2 class="h2">What to tell <span class="it">us.</span></h2></div>
  <ol class="corp__asks">${CORP_ASKS.map(([t, d], i) => `<li data-reveal style="--i:${i}"><span class="corp__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  <div class="corp__talk on-dark">
    <div>${kicker('Talk to us')}<h2 class="h2">Send it to <span class="it">the team.</span></h2><a class="corp__mail" href="mailto:${CONTACT.email}">${CONTACT.email}</a></div>
    <div><div class="ctas">${btn('Email the team', 'mailto:' + CONTACT.email, 'btn--white', 'arrow')}<a class="btn btn--clear" href="tel:${tel1}"><span>Call ${esc(CONTACT.phone.label.replace(/\s*\/.*$/, ''))}</span></a></div>
      ${tel2 ? `<p class="corp__also">Or call <a href="tel:${tel2}">${esc(n2)}</a>, or <a href="${u('/icon-branches/')}">visit one of our ${STORES.length} stores</a>.</p>` : ''}</div>
  </div>
</div></section>`;
  return page({ title: 'Corporate and team orders', desc: 'Corporate and team orders at Icon Golf & Sports.', body, canonical: '/corporate-orders' });
}

export function journalIndex() {
  const body = `${phero({ h1: 'The Clubhouse <span class="it">journal</span>', kicker: 'Guides', crumbs: [['Home', '/'], ['Journal', null]], lede: 'Short guides to choosing gear, written for the court and the course.', art: 'golf' })}
<section class="band band--tight"><div class="wrap"><div class="posts">${GUIDES.map((g, i) => `<a class="post" href="${u('/journal/' + g.slug + '/')}" data-reveal style="--i:${i % 3}"><div class="post__pic">${img(has(g.img) ? g.img : g.fallback, '', { sizes: '(max-width: 900px) 100vw, 33vw', ai: (g.img || '').startsWith('gen-') && has(g.img) })}</div><div class="post__body"><span class="post__k">${esc(g.kicker)}</span><h2 class="post__t">${esc(g.title)}</h2><p class="post__d">${esc(g.dek)}</p></div></a>`).join('')}</div></div></section>`;
  return page({ title: 'The Clubhouse journal', desc: 'Guides to choosing tennis rackets, pickleball paddles, padel racquets, golf bags and golf shoes.', body, canonical: '/journal' });
}
export function articlePage(g) {
  const cr = [['Home', '/'], ['Journal', '/journal/'], [g.title, null]];
  const pic = has(g.img) ? g.img : g.fallback;
  const body = `<section class="on-light article"><div class="wrap">${crumbs(cr)}
  <header class="article__head">${kicker(esc(g.kicker))}<h1>${esc(g.title)}</h1><p class="article__meta">${esc(g.dek)}</p></header>
  ${pic ? `<div class="phero__media" style="margin-top:34px;aspect-ratio:21/9">${img(pic, '', { sizes: '100vw', eager: true, ai: pic.startsWith('gen-') })}</div>` : ''}
  <div class="article__body"><div class="prose">${DRAFT}${g.body}</div>
  <aside class="article__aside">${kicker('Shop the guide')}${g.shop.map(([t, h]) => btn(t, h, 'btn--ink btn--block')).join('')}${btn('Ask a store', '/icon-branches/', 'btn--ghost btn--block', 'pin')}</aside></div>
</div></section>`;
  return page({ title: g.title, desc: g.dek, body, ogType: 'article', canonical: '/journal/' + g.slug, ld: [crumbsLd(cr), { '@type': 'Article', headline: g.title, description: g.dek, publisher: { '@type': 'Organization', name: SITE.name } }] });
}

// ---------------------------------------------------------------- the journal, modern ways (21 Dec 2026)
// The owner: "Come up with modern-looking versions of design layout for" the journal and its tennis racket guide. Two
// options pages; on each a switch (site.js [data-optswitch]) shows one version at a time, Current being the page as it is
// (styles/journal-options.css; the small behaviours in site.js under "journal options"). Every word is the guides' own
// (journal-data.mjs); the reading time is worked out from them at about 200 words a minute.
const readMins = (g) => Math.max(1, Math.round(g.body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 200));
const jpic = (g, sizes, o = {}) => img(has(g.img) ? g.img : g.fallback, '', { sizes, ...o });
const optSeg = (names) => names.map((n, i) => `<button type="button" data-n="${i}" aria-pressed="${i ? 'false' : 'true'}">${i ? `<b>${i}</b>` : ''}${n}</button>`).join('');
const optBar = (target, names, keys, notes, label) => `<div class="hvbar" data-optswitch data-target="${target}" data-names="${esc(JSON.stringify(keys))}" data-notes="${esc(JSON.stringify(notes))}"><div class="hvbar__seg" role="group" aria-label="${label}">${optSeg(names)}</div><p class="hvbar__note" data-optnote aria-live="polite">${notes[0]}</p></div>`;
const JX_NOTES = [
  'The journal as it is now: three cards to a row, each a photo, its sport, its title and its line.',
  'Cover story: the newest guide large, the rest in a grid under it, and the sports at the top to filter by.',
  'Index: the guides as a numbered list in large type. Point at one and its photo follows the pointer; on a phone the photo sits in the row.',
  'Bento: the guides in one grid of mixed sizes, the first one tall, each photo with its words beside or under it.',
];
export function journalOptionsPage() {
  const G = GUIDES, href = (g) => u('/journal/' + g.slug + '/'), k = (g) => `<span class="jx-k">${esc(g.kicker)}<i>${readMins(g)} min read</i></span>`;
  const sports = [...new Set(G.map((g) => g.kicker))];
  const [lead, ...rest] = G;
  const current = `<div class="posts">${G.map((g) => `<a class="post" href="${href(g)}"><div class="post__pic">${jpic(g, '(max-width: 900px) 100vw, 33vw')}</div><div class="post__body"><span class="post__k">${esc(g.kicker)}</span><h2 class="post__t">${esc(g.title)}</h2><p class="post__d">${esc(g.dek)}</p></div></a>`).join('')}</div>`;
  const cover = `<div class="jx-chips" role="group" aria-label="Show guides for">${['All', ...sports].map((s, i) => `<button type="button" data-jx-f="${i ? esc(s) : ''}" aria-pressed="${i ? 'false' : 'true'}">${esc(s)}</button>`).join('')}</div>
    <a class="jx-lead" href="${href(lead)}" data-sport="${esc(lead.kicker)}"><span class="jx-lead__pic">${jpic(lead, '(max-width: 900px) 100vw, 58vw')}</span><span class="jx-lead__body">${k(lead)}<span class="jx-lead__t">${esc(lead.title)}</span><span class="jx-d">${esc(lead.dek)}</span><span class="jx-go">Read the guide ${ico('arrow')}</span></span></a>
    <div class="jx-grid">${rest.map((g) => `<a class="jx-card" href="${href(g)}" data-sport="${esc(g.kicker)}"><span class="jx-card__pic">${jpic(g, '(max-width: 760px) 100vw, 25vw')}</span>${k(g)}<span class="jx-card__t">${esc(g.title)}</span></a>`).join('')}</div>`;
  const list = `<ol class="jx-list" data-jx-list>${G.map((g, i) => `<li><a class="jx-row" href="${href(g)}"><span class="jx-row__n">${String(i + 1).padStart(2, '0')}</span><span class="jx-row__t">${esc(g.title)}</span><span class="jx-row__m"><b>${esc(g.kicker)}</b><span>${esc(g.dek)}</span></span><span class="jx-row__go">${ico('arrow')}</span><span class="jx-row__pic" aria-hidden="true">${jpic(g, '(max-width: 760px) 100vw, 24vw')}</span></a></li>`).join('')}</ol>`;
  const bento = `<div class="jx-bento">${G.map((g, i) => `<a class="jx-b jx-b--${i}" href="${href(g)}"><span class="jx-b__pic">${jpic(g, i ? '(max-width: 900px) 100vw, 30vw' : '(max-width: 900px) 100vw, 46vw')}</span><span class="jx-b__body">${k(g)}<span class="jx-b__t">${esc(g.title)}</span>${i ? '' : `<span class="jx-d">${esc(g.dek)}</span>`}</span></a>`).join('')}</div>`;
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">The journal, <span class="it">four ways.</span></h1><p class="lede">The journal page with a switch: Current is the page as it is now, then three modern layouts of the same five guides. Each one is live: point, click and resize.</p></div></section>
${optBar('.jx', ['Current', 'Cover story', 'Index', 'Bento'], ['current', 'cover', 'index', 'bento'], JX_NOTES, 'Journal layout')}
${phero({ h1: 'The Clubhouse <span class="it">journal</span>', kicker: 'Guides', crumbs: [['Home', '/'], ['Journal', null]], lede: 'Short guides to choosing gear, written for the court and the course.', art: 'golf' })}
<section class="band band--tight"><div class="wrap jx">
  <div class="jx-v jx-v--current">${current}</div>
  <div class="jx-v jx-v--cover">${cover}</div>
  <div class="jx-v jx-v--index">${list}</div>
  <div class="jx-v jx-v--bento">${bento}</div>
</div></section>`;
  return page({ title: 'Journal layout options', desc: 'Four live layouts for the Icon Golf & Sports journal: the current one and three modern versions.', body });
}

const AX_NOTES = [
  'The guide as it is now: its title, a wide photo, then the text with the shop buttons beside it.',
  'Immersive: the photo across the screen, the title large under it, a contents list that follows you down the page and a bar that fills as you read.',
  'Split: the photo holds still on one half while the guide scrolls on the other, each section numbered.',
  'Editorial: one centred column, a large first letter, the sections set off by rules, and the other guides at the end.',
];
export function articleOptionsPage() {
  const g = GUIDES.find((x) => x.slug === 'choosing-a-tennis-racket') || GUIDES[0];
  const pic = has(g.img) ? g.img : g.fallback, mins = readMins(g);
  const secs = [...g.body.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
  const ids = (p) => { let n = 0; return g.body.replace(/<h2>/g, () => `<h2 id="${p}-s${++n}">`); };   // each version its own ids
  const cr = crumbs([['Home', '/'], ['Journal', '/journal/'], [g.title, null]]);
  const shop = (cls) => `${g.shop.map(([t, h]) => btn(t, h, cls)).join('')}${btn('Ask a store', '/icon-branches/', 'btn--ghost' + (cls.includes('block') ? ' btn--block' : ''), 'pin')}`;
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  const current = `<div class="wrap">${cr}
  <header class="article__head">${kicker(esc(g.kicker))}<h1>${esc(g.title)}</h1><p class="article__meta">${esc(g.dek)}</p></header>
  <div class="phero__media" style="margin-top:34px;aspect-ratio:21/9">${img(pic, '', { sizes: '100vw' })}</div>
  <div class="article__body"><div class="prose">${DRAFT}${g.body}</div>
  <aside class="article__aside">${kicker('Shop the guide')}${shop('btn--ink btn--block')}</aside></div></div>`;
  const immersive = `<div class="axi__bar" aria-hidden="true"><i></i></div>
  <div class="axi__hero">${img(pic, '', { sizes: '100vw' })}</div>
  <div class="wrap"><header class="axi__head">${cr}<p class="axi__k">${esc(g.kicker)}</p><h1 class="axi__h">${esc(g.title)}</h1><p class="axi__dek">${esc(g.dek)}</p><p class="axi__meta"><span>${mins} min read</span><span>${secs.length} sections</span></p></header>
  <div class="axi__grid"><nav class="axi__toc" aria-label="In this guide"><p>In this guide</p><ol>${secs.map((s, i) => `<li><a href="#axi-s${i + 1}">${s}</a></li>`).join('')}</ol></nav>
  <div class="axi__body prose">${DRAFT}${ids('axi')}</div>
  <aside class="axi__shop">${kicker('Shop the guide')}${shop('btn--ink btn--block')}</aside></div></div>`;
  const split = `<div class="axs"><div class="axs__pic">${img(pic, '', { sizes: '(max-width: 900px) 100vw, 50vw' })}</div>
  <div class="axs__text">${cr}<p class="axs__k">${esc(g.kicker)}<i>${mins} min read</i></p><h1 class="axs__h">${esc(g.title)}</h1><p class="axs__dek">${esc(g.dek)}</p>
  <div class="axs__body prose">${DRAFT}${ids('axs')}</div><div class="axs__shop">${kicker('Shop the guide')}<div class="ctas">${shop('btn--ink')}</div></div></div></div>`;
  const editorial = `<div class="wrap axe"><header class="axe__head">${cr}<p class="axe__k">${esc(g.kicker)}</p><h1 class="axe__h">${esc(g.title)}</h1><p class="axe__dek">${esc(g.dek)}</p><p class="axe__meta">${mins} min read<span></span>${secs.length} sections</p></header>
  <div class="axe__pic">${img(pic, '', { sizes: '(max-width: 900px) 100vw, 72vw' })}</div>
  <div class="axe__body prose">${DRAFT}${ids('axe')}</div>
  <div class="axe__shop">${kicker('Shop the guide')}<div class="ctas">${shop('btn--ink')}</div></div>
  <section class="axe__more" aria-labelledby="axe-more"><h2 id="axe-more">More guides</h2><div class="axe__cards">${others.map((x) => `<a class="axe__card" href="${u('/journal/' + x.slug + '/')}"><span class="axe__card-pic">${jpic(x, '(max-width: 760px) 50vw, 18vw')}</span><span class="jx-k">${esc(x.kicker)}<i>${readMins(x)} min read</i></span><span class="axe__card-t">${esc(x.title)}</span></a>`).join('')}</div></section></div>`;
  const body = `
<section class="band opt__intro"><div class="wrap">${kicker('Design options')}<h1 class="h1">A journal guide, <span class="it">four ways.</span></h1><p class="lede">The tennis racket guide with a switch: Current is the page as it is now, then three modern layouts of the same words. Scroll each one through.</p></div></section>
${optBar('.ax', ['Current', 'Immersive', 'Split', 'Editorial'], ['current', 'immersive', 'split', 'editorial'], AX_NOTES, 'Guide layout')}
<section class="on-light article ax">
  <div class="ax-v ax-v--current">${current}</div>
  <div class="ax-v ax-v--immersive" data-axi>${immersive}</div>
  <div class="ax-v ax-v--split">${split}</div>
  <div class="ax-v ax-v--editorial">${editorial}</div>
</section>`;
  return page({ title: 'Journal guide layout options', desc: 'Four live layouts for an Icon Golf & Sports journal guide: the current one and three modern versions.', body });
}

export function notFound() {
  const body = `<section class="band lost grain"><div class="wrap"><b>404</b><h1 class="h2" style="margin:16px 0">Out of bounds.</h1><p class="lede" style="margin-inline:auto">That page is not here. Take a drop and play on.</p><div class="ctas" style="justify-content:center;margin-top:26px">${btn('Back to home', '/', 'btn--lg')}${btn('Search products', '/products/search/', 'btn--lg btn--ghost', 'search')}</div></div></section>`;
  return page({ title: 'Page not found', body, canonical: '/404' });
}

export function forwardPage(to, title) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${esc(title)}</title><meta http-equiv="refresh" content="0; url=${esc(u(to))}"><link rel="canonical" href="${esc(live(to.replace(/\/$/, '')))}"></head><body><p><a href="${esc(u(to))}">${esc(title)}</a></p></body></html>`;
}
