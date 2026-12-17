// home.mjs: the home page, v2 ("Clubhouse"). Order: hero slideshow (value) > shop by sport > new arrivals >
// fore him / fore her > racket offer > shop by brand > stores (trust) > customer words (proof) > journal > close.
import { SITE, OFFER, STORES, VOICES, PRESS } from '../content.mjs';
import { SPORT_LIST, BRANDS, NEW, GIFT, STATS, IMAGES, C, PRODUCTS } from '../data.mjs';
import { page, u, esc, ico, img, btn, card, kicker, SPORT_PATH, TYPE_PATH, dirOf, pimg } from '../lib.mjs';
import { GUIDES } from './journal-data.mjs';

const has = (n) => !!IMAGES[n];
const pick = (...names) => names.find(has);
const catBySlug = (re) => [...C.values()].find((c) => re.test(c.path));

export function storeCard(s, o = {}) {
  const pic = s.front || s.inside;
  return `<article class="store" data-store data-reveal style="--i:${o.i || 0}">
  <div class="store__pic${pic ? '' : ' store__pic--mark'}">${pic ? img(pic, `${s.label}, ${s.place}`, { sizes: '(max-width: 760px) 100vw, 20vw' }) : '<span aria-hidden="true"></span>'}<span class="store__status" data-hours="${esc(JSON.stringify(s.hours))}" hidden></span></div>
  <div class="store__body"><h3 class="store__name">${esc(s.name)}</h3><p class="store__addr">${esc(s.address)}</p><p class="store__hours">${s.hoursText.map((h) => `<span>${esc(h)}</span>`).join('')}</p></div>
  <div class="store__acts"><a class="btn btn--sm" href="tel:${s.phones[0][1]}"><span>Call</span></a><a class="btn btn--sm" href="${esc(s.map)}" target="_blank" rel="noopener"><span>Directions</span>${ico('ext', 'ico--ext')}</a></div>
</article>`;
}

function slide(o, i) {
  const H = i === 0 ? 'h1' : 'h2';
  return `<figure class="slide${i === 0 ? ' is-on' : ''}" data-slide aria-roledescription="slide" aria-label="${i + 1} of 3"${i === 0 ? '' : ' aria-hidden="true"'}>
    ${img(o.img, o.alt, { sizes: '100vw', eager: i === 0, ai: o.img.startsWith('gen-') })}
    <figcaption class="slide__copy"><div class="wrap--wide"><div>${kicker(o.k)}<${H} class="slide__h">${o.h}</${H}>${o.p ? `<p class="slide__p">${o.p}</p>` : ''}<div class="ctas">${o.ctas}</div></div></div></figcaption>
  </figure>`;
}

export function homePage() {
  const brands = BRANDS.filter((b) => b.items.length);
  const sports = SPORT_LIST.filter((s) => ['golf', 'tennis', 'pickleball', 'padel', 'badminton', 'table-tennis', 'swim'].includes(s.key));
  const tileImg = { golf: 'gen-golf-ball', tennis: 'gen-tennis-ball', pickleball: 'gen-pickleball', padel: 'gen-padel', 'table-tennis': 'gen-tabletennis', swim: 'gen-swim' };
  const newGolf = NEW.filter((p) => p.sport === 'golf').slice(0, 12), newRacket = NEW.filter((p) => p.sport !== 'golf').slice(0, 12);
  const shoesM = catBySlug(/\/MENS-GOLF-SHOES-c/), shoesW = catBySlug(/WOMENS-GOLF-SHOES-c/), poloM = catBySlug(/\/MENS-POLO-c/), poloW = catBySlug(/WOMENS-POLO-c/);
  const shoeBrands = [...new Set(PRODUCTS.filter((p) => p.sport === 'golf' && (p.type === 'shoes' || p.type === 'apparel')).map((p) => p.brand))].slice(0, 3).join(', ');

  const slides = [
    { img: pick('gen-golf-course', 'gen-golf-ball'), alt: 'A flagstick on a putting green at golden hour', k: 'Icon Golf &amp; Sports', h: 'Game on.', p: `${esc(SITE.oneStop)}.`,
      ctas: btn('Shop golf', SPORT_PATH('golf'), 'btn--white') + btn('Shop racket sports', '/sports/#racket', 'btn--clear') },
    { img: pick('gen-golf-tee', 'gen-golf-ball'), alt: 'A golf ball on a wooden tee at sunrise', k: 'Shoes and polos, by fit', h: 'Fore him. Fore her.', p: `Golf shoes, polos and the rest of the kit from ${esc(shoeBrands)}.`,
      ctas: btn('Fore Him', '/shop/him/', 'btn--white') + btn('Fore Her', '/shop/her/', 'btn--clear') },
    { img: pick('gen-strings', 'gen-tennis-ball'), alt: 'A tennis racket string bed backlit by low sun', k: 'Racket offer', h: esc(OFFER.title) + '.', p: `${OFFER.lines.map((l) => `${esc(l.brand)}: ${esc(l.get)}`).join('. ')}. ${esc(OFFER.valid)}.`,
      ctas: btn('Shop tennis rackets', TYPE_PATH('tennis', 'rackets'), 'btn--white') },
  ];

  const body = `
<section class="hero" data-slider aria-roledescription="carousel" aria-label="Featured">
  ${slides.map(slide).join('')}
  <div class="hero__ctrl"><div class="hero__dots">${slides.map((s, i) => `<button type="button" data-dot aria-label="Show slide ${i + 1}" aria-current="${i === 0}"></button>`).join('')}</div><button class="hero__pause" type="button" data-pause aria-pressed="false" aria-label="Pause slideshow"></button></div>
</section>

<section class="band" aria-labelledby="sports-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by sport')}<h2 class="h2" id="sports-h">Pick your game</h2></div><a class="link" href="${u('/sports/')}">Every sport ${ico('arrow')}</a></div>
  <div class="sports">${sports.map((s, i) => { const p = s.items.find((x) => x.inStock) || s.items[0]; return `<a class="sport" href="${u(SPORT_PATH(s.key))}" data-reveal style="--i:${i}"><span class="sport__pic">${has(tileImg[s.key]) ? img(tileImg[s.key], '', { sizes: '(max-width: 760px) 44vw, 14vw', ai: true }) : `<img class="is-product" src="${u(pimg(p))}" alt="" width="600" height="600" loading="lazy">`}</span><span class="sport__label"><span>${esc(s.name)}</span><small>${s.items.length}</small></span></a>`; }).join('')}</div>
</div></section>

<section class="band band--grey" aria-labelledby="new-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Just landed')}<h2 class="h2" id="new-h">New arrivals</h2></div>
    <div class="head__tools"><div class="tabs" role="tablist" aria-label="New arrivals by sport"><button role="tab" id="tn-a" aria-selected="true" aria-controls="np-a" type="button">Golf</button><button role="tab" id="tn-b" aria-selected="false" aria-controls="np-b" tabindex="-1" type="button">Racket &amp; more</button></div><a class="link" href="${u('/shop/new-arrivals/')}">Shop all ${ico('arrow')}</a></div></div>
  <div role="tabpanel" id="np-a" aria-labelledby="tn-a"><div class="rail">${(newGolf.length ? newGolf : PRODUCTS.filter((p) => p.sport === 'golf').slice(0, 12)).map((p) => card(p)).join('')}</div></div>
  <div role="tabpanel" id="np-b" aria-labelledby="tn-b" hidden><div class="rail">${(newRacket.length ? newRacket : PRODUCTS.filter((p) => p.sport !== 'golf').slice(0, 12)).map((p) => card(p)).join('')}</div></div>
</div></section>

<section class="band" aria-labelledby="fore-h"><div class="wrap">
  <div class="head">${kicker('Fore Him / Fore Her')}<h2 class="h2" id="fore-h">Shoes and polos, by fit</h2></div>
  <div class="fore">
    <div class="fore__panel" data-reveal><div class="fore__pic">${img('fore-her', 'G/FORE golf shoes on white plinths against a yellow wall', { sizes: '(max-width: 760px) 100vw, 50vw' })}</div><p class="fore__h">Golf shoes</p><div class="fore__links">${shoesM ? `<a class="chip" href="${u(dirOf(shoesM.path))}">Fore Him</a>` : ''}${shoesW ? `<a class="chip" href="${u(dirOf(shoesW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'shoes'))}">All golf shoes</a></div></div>
    <div class="fore__panel" data-reveal style="--i:1"><div class="fore__pic">${img('fore-him', 'Two navy Peter Millar polos and a navy cap', { sizes: '(max-width: 760px) 100vw, 50vw' })}</div><p class="fore__h">Golf polos</p><div class="fore__links">${poloM ? `<a class="chip" href="${u(dirOf(poloM.path))}">Fore Him</a>` : ''}${poloW ? `<a class="chip" href="${u(dirOf(poloW.path))}">Fore Her</a>` : ''}<a class="chip" href="${u(TYPE_PATH('golf', 'apparel'))}">All golf apparel</a></div></div>
  </div>
</div></section>

<section class="offer" aria-labelledby="offer-h">
  <div class="offer__pic" data-depth="0.05">${img(pick('launch-spin', 'gen-strings'), 'A tennis racket swung low over a hard court', { sizes: '(max-width: 900px) 100vw, 55vw' })}</div>
  <div class="offer__copy">${kicker('Racket offer')}<h2 class="h1" id="offer-h">${esc(OFFER.title)}</h2>
    <div class="offer__lines">${OFFER.lines.map((l) => `<div><b>${esc(l.brand)}</b><span>Free: ${esc(l.get)}</span><small>${esc(l.buy)}</small></div>`).join('')}</div>
    <p class="offer__valid">${esc(OFFER.valid)}</p>
    <div class="ctas">${btn('Shop tennis rackets', TYPE_PATH('tennis', 'rackets'), 'btn--white')}${GIFT.length ? btn('Rackets with freebies', '/shop/with-freebies/', 'btn--clear') : ''}</div></div>
</section>

<section class="band" aria-labelledby="brands-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Shop by brand')}<h2 class="h2" id="brands-h">${brands.length} brands, one shop</h2></div><a class="link" href="${u('/brands/')}">Brands A to Z ${ico('arrow')}</a></div>
  <nav class="brandgrid" aria-label="Brands">${brands.map((b) => `<a href="${u(dirOf(b.cat.path))}"><b>${esc(b.name)}</b><small>${b.items.length} product${b.items.length === 1 ? '' : 's'}</small></a>`).join('')}</nav>
</div></section>

<section class="band band--grey" aria-labelledby="stores-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('Visit a store')}<h2 class="h2" id="stores-h">Five stores</h2><p class="lede">Greenhills, Alabang, Quezon City, the pro shop inside the Makati Sports Club, and Clark. ${esc(PRESS.clark)}</p></div><a class="link" href="${u('/icon-branches/')}">Stores and hours ${ico('arrow')}</a></div>
  <div class="stores">${STORES.map((s, i) => storeCard(s, { i })).join('')}</div>
</div></section>

<section class="band" aria-labelledby="voices-h"><div class="wrap">
  <div class="head">${kicker('From customer reviews')}<h2 class="h2" id="voices-h">Said by players</h2></div>
  <div class="voices">${VOICES.map((v, i) => `<figure class="voice" data-reveal style="--i:${i}"><blockquote><q>${esc(v.q)}</q></blockquote><footer><b>${esc(v.who)}</b><span class="voice__stars" aria-label="Customer review">\u25CF\u25CF\u25CF\u25CF\u25CF</span></footer></figure>`).join('')}</div>
  <p style="margin-top:18px;font-size:12.5px;color:var(--ink-3)">Reviews as shown on icongolfandsports.ph, names masked as there.</p>
</div></section>

<section class="band band--grey" aria-labelledby="journal-h"><div class="wrap">
  <div class="head head--split"><div>${kicker('The Clubhouse journal')}<h2 class="h2" id="journal-h">Know your gear</h2></div><a class="link" href="${u('/journal/')}">All guides ${ico('arrow')}</a></div>
  <div class="posts">${GUIDES.slice(0, 3).map((g, i) => `<a class="post" href="${u('/journal/' + g.slug + '/')}" data-reveal style="--i:${i}"><div class="post__pic">${img(pick(g.img, g.fallback), '', { sizes: '(max-width: 900px) 100vw, 33vw', ai: (g.img || '').startsWith('gen-') && has(g.img) })}</div><div class="post__body"><span class="post__k">${esc(g.kicker)}</span><h3 class="post__t">${esc(g.title)}</h3><p class="post__d">${esc(g.dek)}</p></div></a>`).join('')}</div>
</div></section>

<section class="band close" aria-labelledby="close-h"><div class="wrap">
  <h2 class="close__q" id="close-h">${esc(SITE.aboutLead)}.<b>Game on.</b></h2>
  <div class="ctas">${btn('Shop by sport', '/sports/')}${btn('Find a store', '/icon-branches/', 'btn--ghost')}</div>
</div></section>`;

  return page({
    title: '', desc: `${SITE.oneStop}. Golf, tennis, pickleball, padel, badminton and swim gear from ${STATS.brands} brands, five stores in Metro Manila and Clark.`,
    body, shop: true, bodyClass: 'is-home',
    ld: [
      { '@type': 'Organization', '@id': SITE.origin + '/#org', name: SITE.name, url: SITE.origin + '/', logo: 'https://dhgf5mcbrms62.cloudfront.net/30618039/header-GKD8Mj/0fjX4NK-600x600.png', slogan: 'Game On', parentOrganization: { '@type': 'Organization', name: 'Asiatraders Corporation' } },
      { '@type': 'WebSite', '@id': SITE.origin + '/#web', name: SITE.name, url: SITE.origin + '/' },
    ],
  });
}
