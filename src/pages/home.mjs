// home.mjs: the home page. Section order: two worlds (value) > brand wall > pick your game > new arrivals >
// racket offer > fore him / fore her > the two rooms > stores (trust) > customer words (proof) > journal > close.
import { SITE, OFFER, STORES, VOICES, PRESS } from '../content.mjs';
import { SPORT_LIST, typesIn, BRANDS, NEW, GIFT, STATS, IMAGES, C, PRODUCTS } from '../data.mjs';
import { page, u, esc, ico, img, btn, card, court, divider, kicker, peso, SPORT_PATH, TYPE_PATH, dirOf, pimg } from '../lib.mjs';
import { GUIDES } from './journal-data.mjs';

const has = (n) => !!IMAGES[n];
const pick = (...names) => names.find(has);
const catBySlug = (re) => [...C.values()].find((c) => re.test(c.path));

export function storeCard(s, o = {}) {
  const pic = s.front || s.inside;
  return `<article class="store" data-store data-reveal style="--i:${o.i || 0}">
  <div class="store__pic${pic ? '' : ' store__pic--mark'}">${pic ? img(pic, `${s.label}, ${s.place}`, { sizes: '(max-width: 620px) 100vw, 33vw' }) : '<span aria-hidden="true"></span>'}<span class="store__status" data-hours="${esc(JSON.stringify(s.hours))}" hidden></span></div>
  <div class="store__body"><h3 class="store__name">${esc(s.name)}</h3><p class="store__addr">${esc(s.address)}</p><p class="store__hours">${s.hoursText.map((h) => `<span>${esc(h)}</span>`).join('')}</p></div>
  <div class="store__acts"><a class="btn btn--sm btn--bone" href="tel:${s.phones[0][1]}"><span>Call</span>${ico('phone')}</a><a class="btn btn--sm btn--ghost" href="${esc(s.map)}" target="_blank" rel="noopener"><span>Directions</span>${ico('ext', 'ico--ext')}</a></div>
</article>`;
}

export function homePage() {
  const golf = SPORT_LIST.find((s) => s.key === 'golf');
  const racket = SPORT_LIST.filter((s) => ['tennis', 'pickleball', 'padel', 'badminton', 'table-tennis'].includes(s.key));
  const racketN = racket.reduce((n, s) => n + s.items.length, 0);
  const brands = BRANDS.filter((b) => b.items.length);
  const half = Math.ceil(brands.length / 2);
  const row = (list) => list.map((b) => `<a href="${u(dirOf(b.cat.path))}">${esc(b.name)}</a>`).join('');
  const tileImg = { golf: 'gen-golf-ball', tennis: 'gen-strings', pickleball: 'gen-pickleball', padel: 'gen-padel', badminton: 'gen-shuttle', 'table-tennis': 'gen-tabletennis', swim: 'gen-swim' };
  const newGolf = NEW.filter((p) => p.sport === 'golf').slice(0, 12), newRacket = NEW.filter((p) => p.sport !== 'golf').slice(0, 12);
  const gifts = GIFT.slice(0, 2);
  const shoesM = catBySlug(/MENS-GOLF-SHOES-c/), shoesW = catBySlug(/WOMENS-GOLF-SHOES-c/), poloM = catBySlug(/\/MENS-POLO-c/), poloW = catBySlug(/WOMENS-POLO-c/);
  const golfTypes = typesIn('golf').sort((a, b) => b.items.length - a.items.length);

  const body = `
<section class="hero grain" data-hero data-spot aria-labelledby="hero-h">
  <div class="hero__worlds" data-worlds>
    <a class="world world--golf" href="${u(SPORT_PATH('golf'))}" data-world="golf" data-cursor-label="Golf">
      <div class="world__media" data-depth="0.08">${img(pick('gen-golf-ball', 'hero-golf'), 'A white golf ball on a mown fairway at golden hour', { sizes: '(max-width: 760px) 100vw, 60vw', eager: true, ai: has('gen-golf-ball') })}</div>
      <div class="world__lines" aria-hidden="true" style="color:rgba(223,255,79,.55)">${court('golf')}</div>
      <span class="world__tag"><span>The golf world</span><b>${golf ? golf.items.length.toLocaleString('en-PH') : ''} products</b></span>
      <span class="world__go">Shop golf ${ico('arrow')}</span>
    </a>
    <a class="world world--racket" href="${u('/sports/#racket')}" data-world="racket" data-cursor-label="Racket">
      <div class="world__media" data-depth="0.08">${img(pick('gen-tennis-ball', 'hero-racket'), 'A yellow tennis ball on a court baseline at golden hour', { sizes: '(max-width: 760px) 100vw, 60vw', eager: true, ai: has('gen-tennis-ball') })}</div>
      <div class="world__lines" aria-hidden="true" style="color:rgba(244,241,234,.5)">${court('tennis')}</div>
      <span class="world__tag"><span>The racket world</span><b>${racketN.toLocaleString('en-PH')} products</b></span>
      <span class="world__go">Shop racket sports ${ico('arrow')}</span>
    </a>
  </div>
  <span class="hero__net" aria-hidden="true"></span>
  <canvas class="hero__ball" data-ball="golf" width="270" height="270" aria-label="A 3D ball. Drag to spin it." role="img"></canvas>
  <div class="hero__copy wrap--wide">
    <h1 class="hero__h1" id="hero-h"><span class="hero__kick">Icon Golf &amp; Sports</span><span class="hero__mega">Game <span class="it">on.</span></span></h1>
    <p class="hero__lede">${esc(SITE.oneStop)}.</p>
    <div class="ctas">${btn('Shop golf', SPORT_PATH('golf'), 'btn--lg')}${btn('Shop racket sports', '/sports/#racket', 'btn--lg btn--bone')}</div>
    <p class="hero__meta"><span><b>${STATS.brands}</b> brands</span><span><b>${STATS.products.toLocaleString('en-PH')}</b> products</span><span><b>5</b> stores</span><span>${esc(SITE.freeShip)}</span></p>
  </div>
</section>

<section class="marq" aria-label="Shop by brand">
  <div class="marq__row">${row(brands.slice(0, half))}<span aria-hidden="true" style="display:contents">${row(brands.slice(0, half)).replace(/<a /g, '<a tabindex="-1" ')}</span></div>
  <div class="marq__row marq__row--rev">${row(brands.slice(half))}<span aria-hidden="true" style="display:contents">${row(brands.slice(half)).replace(/<a /g, '<a tabindex="-1" ')}</span></div>
</section>

<section class="band" aria-labelledby="games-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by sport')}<h2 class="h2" id="games-h" data-words>Pick your <span class="it acc">game.</span></h2></div>${btn('Every sport', '/sports/', 'btn--ghost')}</div>
  <div class="games">${SPORT_LIST.map((s, i) => `<a class="game${s.key === 'golf' ? '' : ''}" href="${u(SPORT_PATH(s.key))}" data-tilt="6" data-reveal style="--i:${i % 4}">
    ${has(tileImg[s.key]) ? `<span class="game__court" style="opacity:.5">${img(tileImg[s.key], '', { sizes: '(max-width: 560px) 50vw, 40vw', ai: true, cls: 'game__photo' })}</span>` : ''}
    <span class="game__court" style="color:${s.world === 'golf' ? 'var(--optic)' : 'var(--bone)'}">${court(s.key)}</span><span class="game__glint"></span>
    <span class="game__top"><span class="game__n"><small>Products</small><span data-count="${s.items.length}">${s.items.length}</span></span><span class="game__go">${ico('arrow')}</span></span>
    <span><span class="game__name">${esc(s.name)}</span><span class="game__thumbs">${s.items.filter((p) => p.inStock).slice(0, 3).map((p) => `<img src="${u(pimg(p))}" alt="" width="54" height="54" loading="lazy">`).join('')}</span></span>
  </a>`).join('')}</div>
</div></section>

${divider('fairway', 'var(--ink)', 'var(--bone)')}
<section class="band band--bone on-light" aria-labelledby="new-h" style="padding-top:clamp(40px,5vw,70px)"><div class="wrap">
  <div class="head head--split"><div>${kicker('Just landed')}<h2 class="h2" id="new-h" data-words>New <span class="it acc">arrivals.</span></h2></div>
    <div class="tabs" role="tablist" aria-label="New arrivals by world"><button role="tab" id="tn-a" aria-selected="true" aria-controls="np-a" type="button">Golf</button><button role="tab" id="tn-b" aria-selected="false" aria-controls="np-b" tabindex="-1" type="button">Racket &amp; more</button></div></div>
  <div role="tabpanel" id="np-a" aria-labelledby="tn-a"><div class="rail" id="rail-a">${(newGolf.length ? newGolf : PRODUCTS.filter((p) => p.sport === 'golf').slice(0, 12)).map((p) => card(p)).join('')}</div></div>
  <div role="tabpanel" id="np-b" aria-labelledby="tn-b" hidden><div class="rail" id="rail-b">${(newRacket.length ? newRacket : PRODUCTS.filter((p) => p.sport !== 'golf').slice(0, 12)).map((p) => card(p)).join('')}</div></div>
  <div class="ctas" style="margin-top:28px;justify-content:space-between;align-items:center">${btn('All new arrivals', '/shop/new-arrivals/', 'btn--ink')}<div class="rail-nav" data-rail-nav="rail-a"><button type="button" data-dir="-1" aria-label="Scroll back">${ico('arrow').replace('<path d="M5 12h14M13 6l6 6-6 6"/>', '<path d="M19 12H5M11 6l-6 6 6 6"/>')}</button><button type="button" data-dir="1" aria-label="Scroll on">${ico('arrow')}</button></div></div>
</div></section>

<section class="band launch" aria-labelledby="launch-h"><span class="court" aria-hidden="true"></span><div class="wrap launch__grid">
  <div class="launch__copy">${kicker('Racket offer', '')}<h2 class="h2" id="launch-h">${esc(OFFER.title)}</h2>
    <p class="launch__score" aria-hidden="true">1<i>+</i>1</p>
    <div class="launch__offers">${OFFER.lines.map((l) => `<div class="offer"><small>${esc(l.buy)}</small><b>${esc(l.brand)}</b><span>Free: ${esc(l.get)}</span></div>`).join('')}</div>
    <p class="launch__valid">${esc(OFFER.valid)}</p>
    <div class="ctas" style="margin-top:22px">${btn('Shop tennis rackets', TYPE_PATH('tennis', 'rackets'), 'btn--ink btn--lg')}</div></div>
  <div>${has('launch-spin') ? `<div class="launch__media" data-depth="0.05">${img('launch-spin', 'A tennis racket swung low over a hard court, the background streaked with motion', { sizes: '(max-width: 960px) 100vw, 45vw' })}</div>` : ''}
    ${gifts.length ? `<div class="launch__cards">${gifts.map((p) => card(p)).join('')}</div>` : ''}</div>
</div></section>

<section class="band band--bone on-light" aria-labelledby="fore-h"><div class="wrap">
  <div class="head">${kicker('Shoes and polos, by fit')}<h2 class="h2" id="fore-h" data-words>Fore him. <span class="it acc">Fore her.</span></h2></div>
  <div class="fore">
    <div class="fore__panel" data-reveal>${img('fore-her', 'G/FORE golf shoes on white plinths against a yellow wall', { sizes: '(max-width: 760px) 100vw, 50vw' })}<p class="fore__h"><span class="it">Golf</span>Shoes</p><div class="fore__links">${shoesM ? `<a class="chip" href="${u(dirOf(shoesM.path))}">Fore Him</a>` : ''}${shoesW ? `<a class="chip" href="${u(dirOf(shoesW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'shoes'))}">All golf shoes</a></div></div>
    <div class="fore__panel" data-reveal style="--i:1">${img('fore-him', 'Two navy Peter Millar polos and a navy cap', { sizes: '(max-width: 760px) 100vw, 50vw' })}<p class="fore__h"><span class="it">Golf</span>Polos</p><div class="fore__links">${poloM ? `<a class="chip" href="${u(dirOf(poloM.path))}">Fore Him</a>` : ''}${poloW ? `<a class="chip" href="${u(dirOf(poloW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u('/shop/him/')}">Everything for him</a><a class="chip" href="${u('/shop/her/')}">Everything for her</a></div></div>
  </div>
</div></section>

<section class="rooms" aria-label="The golf room and the racket room">
  <div class="room room--golf grain"><span class="court" aria-hidden="true"></span>${kicker('The golf room')}<h2 class="room__h">Every club,<span class="it">every round.</span></h2>
    <ul class="room__list" role="list">${golfTypes.slice(0, 8).map((t) => `<li><a href="${u(TYPE_PATH('golf', t.key))}">${t.name}<small>${t.items.length}</small>${ico('arrow')}</a></li>`).join('')}</ul>
    ${has('couple-wide') ? `<div class="room__img">${img('couple-wide', 'Two golfers in Honma apparel on a green hilltop, a red Honma caddie bag between them', { sizes: '(max-width: 900px) 100vw, 50vw' })}</div>` : ''}</div>
  <div class="room room--racket"><span class="court" aria-hidden="true"></span><p class="kicker" style="color:var(--ink)">The racket room</p><h2 class="room__h">Every match,<span class="it">every rally.</span></h2>
    <ul class="room__list" role="list">${racket.map((s) => `<li><a href="${u(SPORT_PATH(s.key))}">${s.name}<small>${s.items.length}</small>${ico('arrow')}</a></li>`).join('')}${typesIn('tennis').filter((t) => ['rackets', 'shoes', 'strings'].includes(t.key)).map((t) => `<li><a href="${u(TYPE_PATH('tennis', t.key))}">Tennis ${t.name.toLowerCase()}<small>${t.items.length}</small>${ico('arrow')}</a></li>`).join('')}</ul>
    ${has('hero-racket') ? `<div class="room__img">${img('hero-racket', 'A tennis shoe pushing off a blue hard court, a racket shadow beside it', { sizes: '(max-width: 900px) 100vw, 50vw' })}</div>` : ''}</div>
</section>

<section class="band lit grain" data-spot aria-labelledby="stores-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Visit a store')}<h2 class="h2" id="stores-h" data-words>Five places to <span class="it acc">gear up.</span></h2><p class="lede">Greenhills, Alabang, Quezon City, the pro shop inside the Makati Sports Club, and Clark. ${esc(PRESS.clark)}</p></div>${btn('All stores and hours', '/icon-branches/', 'btn--ghost')}</div>
  <div class="stores">${STORES.map((s, i) => storeCard(s, { i: i % 3 })).join('')}</div>
</div></section>

${divider('service', 'var(--ink)', 'var(--bone)')}
<section class="band band--bone on-light" aria-labelledby="voices-h" style="padding-top:clamp(36px,4vw,60px)"><div class="wrap">
  <div class="head">${kicker('From customer reviews')}<h2 class="h2" id="voices-h" data-words>Said by <span class="it acc">players.</span></h2></div>
  <div class="voices">${VOICES.map((v, i) => `<figure class="voice" data-reveal style="--i:${i}"><blockquote><q>${esc(v.q)}</q></blockquote><footer><b>${esc(v.who)}</b><span class="voice__stars" aria-label="Customer review">\u25CF\u25CF\u25CF\u25CF\u25CF</span></footer></figure>`).join('')}</div>
  <p style="margin-top:18px;font-size:13px;color:var(--ink-text-3)">Reviews as shown on icongolfandsports.ph, names masked as there.</p>
</div></section>

<section class="band" aria-labelledby="journal-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('The Clubhouse journal')}<h2 class="h2" id="journal-h" data-words>Know your <span class="it acc">gear.</span></h2></div>${btn('All guides', '/journal/', 'btn--ghost')}</div>
  <div class="posts">${GUIDES.slice(0, 3).map((g, i) => `<a class="post" href="${u('/journal/' + g.slug + '/')}" data-reveal style="--i:${i}"><div class="post__pic">${img(pick(g.img, g.fallback), '', { sizes: '(max-width: 900px) 100vw, 33vw', ai: (g.img || '').startsWith('gen-') && has(g.img) })}</div><div class="post__body"><span class="post__k">${esc(g.kicker)}</span><h3 class="post__t">${esc(g.title)}</h3><p class="post__d">${esc(g.dek)}</p></div></a>`).join('')}</div>
</div></section>

<section class="band band--ink2 lit close" data-spot aria-labelledby="close-h"><div class="wrap">
  <h2 class="close__q" id="close-h">${esc(SITE.aboutLead)}. <b>Game on.</b></h2>
  <div class="ctas">${btn('Shop by sport', '/sports/', 'btn--lg')}${btn('Find a store', '/icon-branches/', 'btn--lg btn--ghost', 'pin')}</div>
</div></section>`;

  return page({
    title: '', desc: `${SITE.oneStop}. Golf, tennis, pickleball, padel, badminton and swim gear from ${STATS.brands} brands, five stores in Metro Manila and Clark.`,
    body, splash: true, ball: true, shop: true, bodyClass: 'is-home',
    ld: [
      { '@type': 'Organization', '@id': SITE.origin + '/#org', name: SITE.name, url: SITE.origin + '/', logo: 'https://dhgf5mcbrms62.cloudfront.net/30618039/header-GKD8Mj/0fjX4NK-600x600.png', slogan: 'Game On', parentOrganization: { '@type': 'Organization', name: 'Asiatraders Corporation' } },
      { '@type': 'WebSite', '@id': SITE.origin + '/#web', name: SITE.name, url: SITE.origin + '/' },
    ],
  });
}
