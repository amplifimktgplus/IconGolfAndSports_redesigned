// shop.mjs: every listing (category, brand, sport, type, him/her, sale, new, search), the product page, the bag,
// the store hub, the sport index and the brand index. Every listing shows products with prices and an add button
// on arrival: no category ever opens on a wall of sub-category tiles.
import { SITE, STORES, OFFER, BRAND_NAMES } from '../content.mjs';
import { SPORT_LIST, SPORTS, TYPES, typesIn, BRANDS, PRODUCTS, NEW, SALE, GIFT, C, P, under, kids, IMAGES, featured } from '../data.mjs';
import { page, u, esc, ico, img, btn, card, court, kicker, logo, peso, crumbs, crumbsLd, badges, live, pimg, dirOf, SPORT_PATH, TYPE_PATH, CAPTURED_HUMAN, SALE_PATH } from '../lib.mjs';

const sportName = (k) => (SPORTS.find((s) => s.key === k) || {}).name || k;
const typeName = (s, t) => ((TYPES[s] || []).find((x) => x.key === t) || {}).name || t;
const STEP = 24;
const PRICE_BANDS = [[0, 2000, 'Under \u20B12,000'], [2000, 5000, '\u20B12,000 to \u20B15,000'], [5000, 10000, '\u20B15,000 to \u20B110,000'], [10000, 20000, '\u20B110,000 to \u20B120,000'], [20000, 0, '\u20B120,000 and up']];

function filtersHTML(items) {
  const count = (fn) => items.filter(fn).length;
  const group = (name, title, opts, open = true) => (opts.length > 1 ? `<details class="fgroup"${open ? ' open' : ''}><summary>${title}${ico('down')}</summary><div class="fopts">${opts.map(([v, label, n]) => `<label class="fopt"><input type="checkbox" name="${name}" value="${esc(v)}"><span>${esc(label)}</span><small>${n}</small></label>`).join('')}</div></details>` : '');
  const brands = [...new Set(items.map((p) => p.brandKey).filter(Boolean))].map((b) => [b, BRAND_NAMES[b] || b, count((p) => p.brandKey === b)]).sort((a, b) => b[2] - a[2]);
  const multiSport = new Set(items.map((p) => p.sport)).size > 1;
  const types = [...new Set(items.map((p) => `${p.sport}:${p.type}`))].map((k) => { const [s, t] = k.split(':'); return [k, multiSport ? `${sportName(s)}: ${typeName(s, t)}` : typeName(s, t), count((p) => `${p.sport}:${p.type}` === k)]; }).sort((a, b) => b[2] - a[2]);
  const prices = PRICE_BANDS.map(([a, b, l]) => [`${a}-${b || ''}`, l, count((p) => p.price >= a && (!b || p.price < b))]).filter((x) => x[2]);
  const flags = [['new', 'New arrivals', count((p) => p.isNew)], ['sale', 'On sale', count((p) => p.sale)], ['gift', 'With freebies', count((p) => p.gift)]].filter((x) => x[2]);
  return `<aside class="filters" aria-label="Filters"><div class="filters__head">Filters<button class="bagd__x" type="button" data-filters-close aria-label="Close filters">${ico('close')}</button></div>
  <form data-filters onsubmit="return false">${group('type', 'Type', types)}${group('brand', 'Brand', brands)}${group('price', 'Price', prices)}${flags.length ? `<details class="fgroup" open><summary>Show${ico('down')}</summary><div class="fopts">${flags.map(([v, l, n]) => `<label class="fopt"><input type="checkbox" name="flag" value="${v}"><span>${l}</span><small>${n}</small></label>`).join('')}</div></details>` : ''}</form>
  <div class="filters__done"><button class="btn btn--ink btn--block" type="button" data-filters-close><span>Show products</span></button></div></aside>`;
}

export function listingPage(o) {
  const items = o.items;
  const body = `
<section class="lhead band grain${o.light ? ' on-light' : ''}" aria-labelledby="lh"><div class="lhead__art" aria-hidden="true" style="color:${o.light ? 'var(--line-ink-2)' : 'rgba(109,164,212,.4)'}">${court(o.art || 'tennis')}</div><div class="wrap">
  ${crumbs(o.crumbs)}
  <div class="lhead__grid"><div>${o.brand ? `<p class="lhead__brand">${logo(o.brand, 'logo--ink')}</p>` : ''}${o.kicker ? kicker(esc(o.kicker)) : ''}<h1 id="lh">${esc(o.h1)}</h1>${o.lede ? `<p class="lede">${o.lede}</p>` : ''}</div>
  <p class="lhead__count"><b>${items.length}</b><span>${items.length === 1 ? 'product' : 'products'}</span></p></div>
  ${o.chips && o.chips.length ? `<div class="lhead__sub"><div class="chips">${o.chips.map(([label, href, n, cur]) => `<a class="chip" href="${u(href)}"${cur ? ' aria-current="page"' : ''}>${esc(label)}${n != null ? ` <small>${n}</small>` : ''}</a>`).join('')}</div></div>` : ''}
</div></section>
<div class="lbar"><div class="wrap lbar__in">
  <button class="btn btn--sm btn--ink lbar__filter" type="button" data-filters-open><span>Filter</span>${ico('filter')}</button>
  <p class="lbar__count"><b data-count-shown>${items.length}</b> shown</p>
  <label class="sr" for="sort">Sort products</label><select id="sort" data-sort><option value="rec">Featured</option><option value="new">Newest</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="az">Name, A to Z</option></select>
</div></div>
<section class="on-light" aria-label="Products"><div class="wrap shop">
  ${filtersHTML(items)}
  <div><div class="factive" data-factive></div>
    <div class="grid" data-grid>${items.map((p, i) => card(p, { ord: i, hidden: i >= STEP })).join('')}</div>
    <div class="empty" data-empty hidden><p>No products match these filters.</p><button class="btn btn--ink" type="button" data-clear><span>Clear filters</span></button></div>
    <div class="more"><button class="btn btn--ink btn--lg" type="button" data-more${items.length > STEP ? '' : ' hidden'}><span>Show more</span>${ico('plus')}</button></div>
    ${o.after || ''}
  </div>
</div></section>`;
  return page({ title: o.title || o.h1, desc: o.desc, canonical: o.canonical, body, shop: true, ld: [crumbsLd(o.crumbs), { '@type': 'CollectionPage', name: o.h1, numberOfItems: items.length }] });
}

// ---------------------------------------------------------------- source categories, at their own addresses
const artFor = (items) => { const s = {}; items.forEach((p) => { s[p.sport] = (s[p.sport] || 0) + 1; }); return Object.entries(s).sort((a, b) => b[1] - a[1])[0]?.[0] || 'tennis'; };
const chainOf = (c) => { const out = []; let k = c, n = 0; while (k && n++ < 8) { out.unshift(k); k = C.get(k.parent); } return out; };
export function categoryPage(c) {
  const items = under(c);
  const chain = chainOf(c);
  const subs = kids(c).filter((k) => under(k).length).map((k) => [k.name, dirOf(k.path), under(k).length]);
  const parent = C.get(c.parent);
  const isBrand = !c.parent && BRAND_NAMES[c.name.toUpperCase()];
  const cr = [['Home', '/'], ['Store', '/products/'], ...chain.slice(0, -1).map((k) => [k.name, dirOf(k.path)]), [c.name, null]];
  return listingPage({
    h1: c.name, title: isBrand ? `${BRAND_NAMES[c.name.toUpperCase()]}` : `${c.name}${parent ? ' | ' + parent.name : ''}`,
    kicker: isBrand ? 'Brand' : parent ? parent.name : 'Store', crumbs: cr, items, art: artFor(items), brand: isBrand || null,
    chips: subs.length ? (parent && !subs.length ? [] : subs) : (parent ? kids(parent).filter((k) => under(k).length).map((k) => [k.name, dirOf(k.path), under(k).length, k.id === c.id]) : []),
    desc: `${c.name} at Icon Golf & Sports: ${items.length} products with prices, from ${[...new Set(items.map((p) => p.brand))].slice(0, 4).join(', ')}.`,
  });
}

// ---------------------------------------------------------------- sports and types
export function sportPage(s) {
  const types = typesIn(s.key);
  return listingPage({
    h1: s.name, kicker: 'Shop by sport', items: s.items, art: s.key, crumbs: [['Home', '/'], ['Sports', '/sports/'], [s.name, null]],
    chips: types.map((t) => [t.name, TYPE_PATH(s.key, t.key), t.items.length]),
    lede: `${s.items.length} ${s.name.toLowerCase()} products from ${[...new Set(s.items.map((p) => p.brand))].length} brands, every one with its price and an add-to-bag button.`,
    desc: `Shop ${s.name.toLowerCase()} at Icon Golf & Sports: ${types.map((t) => t.name.toLowerCase()).join(', ')}.`,
    canonical: SPORT_PATH(s.key).replace(/\/$/, ''),
  });
}
export function typePage(s, t) {
  const types = typesIn(s.key);
  return listingPage({
    h1: t.name.toLowerCase().includes(s.name.toLowerCase()) ? t.name : ['accessories', 'apparel', 'bags', 'balls', 'shoes', 'strings', 'training'].includes(t.key) ? `${s.name} ${t.name.toLowerCase()}` : t.name,
    kicker: s.name, items: t.items, art: s.key, crumbs: [['Home', '/'], ['Sports', '/sports/'], [s.name, SPORT_PATH(s.key)], [t.name, null]],
    chips: types.map((x) => [x.name, TYPE_PATH(s.key, x.key), x.items.length, x.key === t.key]),
    desc: `${t.name} for ${s.name.toLowerCase()} at Icon Golf & Sports: ${t.items.length} products.`, canonical: TYPE_PATH(s.key, t.key).replace(/\/$/, ''),
  });
}
export function flatPage(path, h1, kick, items, lede, light) {
  return listingPage({ h1, kicker: kick, items, lede, crumbs: [['Home', '/'], ['Store', '/products/'], [h1, null]], art: artFor(items), light, desc: `${h1} at Icon Golf & Sports: ${items.length} products.`, canonical: path.replace(/\/$/, '') });
}

// ---------------------------------------------------------------- product page
const galleryOf = (p) => { const g = []; for (const x of [...(p.gallery || []), ...(p.images || [])]) if (x && !g.includes(x)) g.push(x); return g.slice(0, 8); };
export function productPage(p) {
  const g = galleryOf(p);
  const main = g[0] || u(pimg(p));
  const t = typeName(p.sport, p.type);
  const cr = [['Home', '/'], ['Store', '/products/'], [sportName(p.sport), SPORT_PATH(p.sport)], [t, TYPE_PATH(p.sport, p.type)], [p.name, null]];
  const related = featured(PRODUCTS.filter((x) => x.id !== p.id && x.sport === p.sport && x.type === p.type)).slice(0, 10);
  const fit = /shoes|apparel|gloves/.test(p.type);
  const opt = (o, j) => (o.v.length <= 14
    ? `<fieldset class="opt"><legend>${esc(o.n)}${fit && /size/i.test(o.n) ? ` <a href="${u('/icon-size-guide/')}">Size guide</a>` : ''}</legend><div class="opt__vals">${o.v.map((v, k) => `<label class="opt__v"><input type="radio" name="o${j}" value="${esc(v)}"${o.v.length === 1 && k === 0 ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('')}</div></fieldset>`
    : `<fieldset class="opt"><legend>${esc(o.n)}</legend><label class="sr" for="o${j}">${esc(o.n)}</label><select id="o${j}" name="o${j}"><option value="">Choose ${esc(o.n.toLowerCase())}</option>${o.v.map((v) => `<option>${esc(v)}</option>`).join('')}</select></fieldset>`);
  const pdpData = esc(JSON.stringify({ id: p.id, n: p.name, b: p.brand, p: p.price, i: pimg(p), u: dirOf(p.path), live: live(p.path) }));
  const body = `
<section class="on-light pdp"><div class="wrap">
  ${crumbs(cr)}
  <div class="pdp__grid" data-pdp="${pdpData}">
    <div class="gal">
      <div class="gal__thumbs" aria-label="Product photos">${g.length > 1 ? g.map((x, i) => `<button type="button" data-gal-thumb data-full="${esc(x)}" aria-current="${i === 0}" aria-label="Photo ${i + 1} of ${g.length}"><img src="${esc(x)}" alt="" width="76" height="76" loading="lazy"></button>`).join('') : ''}</div>
      <div class="gal__main" data-gal-main data-cursor-label="Zoom"><img src="${esc(main)}" alt="${esc(p.name)}" width="1000" height="1000" fetchpriority="high"><div class="card__badges">${badges(p)}</div></div>
    </div>
    <div class="pdp__info">
      ${p.brandCat && C.get(p.brandCat) ? `<a class="pdp__brand" href="${u(dirOf(C.get(p.brandCat).path))}">${esc(p.brand)}</a>` : `<span class="pdp__brand">${esc(p.brand)}</span>`}
      <h1 class="pdp__name">${esc(p.name)}</h1>
      <div class="pdp__price"><b>${peso(p.price)}</b>${p.compare ? `<s>${peso(p.compare)}</s><span class="badge badge--sale">Save ${peso(p.compare - p.price)}</span>` : ''}</div>
      ${p.gift ? `<p class="pdp__ribbon"><span class="badge badge--gift">${ico('gift')} With freebies</span> <small>${esc(OFFER.title)}. ${esc(OFFER.valid)}.</small></p>` : ''}
      <form class="pdp__form" novalidate>
        ${p.options.map(opt).join('')}
        <div class="pdp__buy"><div class="qty"><button type="button" data-pdp-step="-1" aria-label="One less">\u2212</button><output data-pdp-qty aria-live="polite">1</output><button type="button" data-pdp-step="1" aria-label="One more">+</button></div>
          ${p.inStock ? `<button class="btn btn--ink btn--lg btn--block" type="submit" data-pdp-add><span>Add to bag</span>${ico('bag')}</button>` : `<a class="btn btn--bone btn--lg btn--block" href="${u('/icon-branches/')}"><span>Sold out online. Ask a store</span>${ico('pin')}</a>`}</div>
      </form>
      <ul class="pdp__perks" role="list">
        <li>${ico('truck')}<span><b>Free shipping within NCR</b><small>On website orders of ${peso(SITE.freeAt)} and up, as on the live store.</small></span></li>
        <li>${ico('store')}<span><b>Pick up at a branch</b><small>Proposed for the new site: choose Greenhills, Alabang, Quezon City, Makati Sports Club or Clark at checkout.</small></span></li>
        <li>${ico('back')}<span><b>Return policy</b><small><a href="${u('/products/pages/returns/')}">Read how returns work</a></small></span></li>
        ${fit ? `<li>${ico('ruler')}<span><b>Find your size</b><small><a href="${u('/icon-size-guide/')}">Open the size guide</a></small></span></li>` : ''}
      </ul>
      ${p.desc ? `<details class="acc" open><summary>Details${ico('plus')}</summary><div class="acc__body">${p.desc}</div></details>` : ''}
      <details class="acc"><summary>Ask a store${ico('plus')}</summary><div class="acc__body"><p>Call a branch to check sizes and stock before you visit.</p><ul>${STORES.map((s) => `<li><b>${esc(s.name)}:</b> ${s.phones.map(([l, t]) => `<a href="tel:${t}">${esc(l)}</a>`).join(' or ')}</li>`).join('')}</ul></div></details>
      <p class="pdp__stamp">Price${p.stockText ? ' and stock' : ''} as captured from icongolfandsports.ph on ${CAPTURED_HUMAN()}${p.stockText ? ` (${esc(p.stockText.toLowerCase())})` : ''}. <a href="${esc(live(p.path))}" target="_blank" rel="noopener">See it on the live store \u2197</a></p>
    </div>
  </div>
</div></section>
${related.length ? `<section class="band band--tight" aria-labelledby="rel-h"><div class="wrap"><div class="head head--split"><div>${kicker('More ' + t.toLowerCase())}<h2 class="h2" id="rel-h">You may also like</h2></div>${btn('See all ' + t.toLowerCase(), TYPE_PATH(p.sport, p.type), 'btn--ghost')}</div><div class="rail">${related.map((x) => card(x)).join('')}</div></div></section>` : ''}
<section class="band band--tight" data-recent hidden aria-labelledby="rv-h"><div class="wrap"><div class="head"><h2 class="h3" id="rv-h">Recently viewed</h2></div><div class="rail" data-recent-rail></div></div></section>`;
  return page({
    title: p.name, desc: `${p.name} by ${p.brand}, ${peso(p.price)} at Icon Golf & Sports.`, body, shop: true, stickProduct: p, ogType: 'product', ogImage: main,
    ld: [crumbsLd(cr), { '@type': 'Product', name: p.name, image: g.slice(0, 4), brand: { '@type': 'Brand', name: p.brand }, url: live(p.path), offers: { '@type': 'Offer', priceCurrency: 'PHP', price: p.price, availability: `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`, url: live(p.path) } }],
  });
}

// ---------------------------------------------------------------- bag
export function cartPage() {
  const body = `
<section class="on-light" style="padding-block:28px 0"><div class="wrap">${crumbs([['Home', '/'], ['Store', '/products/'], ['Your bag', null]])}<h1 class="h1" style="margin-bottom:26px">Your bag</h1></div></section>
<section class="on-light"><div class="wrap bagp" data-bagpage>
  <div><div data-bp-ship class="bagd__ship" style="padding:0 0 16px;border:0"></div><div class="bagp__list" data-bp-list></div></div>
  <template data-bp-empty><div class="bagd__empty" style="justify-items:start;text-align:left"><p>Your bag is empty.</p>${btn('Shop new arrivals', '/shop/new-arrivals/', 'btn--ink')}</div></template>
  <aside class="sumcard" data-bp-sum hidden>
    <h2>Summary</h2>
    <div class="sumrow"><span>Subtotal</span><b data-bp-sub></b></div>
    <fieldset class="ful" style="border:0;padding:0;margin:0"><legend class="sr">Delivery or pick-up</legend>
      <label class="ful__opt"><input type="radio" name="ful" value="ship" checked><span><b>Deliver to me</b><small>${esc(SITE.freeShip)}</small></span></label>
      <label class="ful__opt"><input type="radio" name="ful" value="pickup"><span><b>Pick up at a branch</b><small>Proposed for the new site. Free.</small><span data-bp-storewrap hidden><label class="sr" for="bp-store">Branch</label><select id="bp-store" data-bp-store>${STORES.map((s) => `<option value="${s.key}">${esc(s.label)}, ${esc(s.place)}</option>`).join('')}</select></span></span></label>
    </fieldset>
    <div class="sumrow"><span>Shipping</span><span data-bp-shiprow></span></div>
    <div class="sumrow sumrow--total"><span>Total</span><b data-bp-total></b></div>
    <button class="btn btn--ink btn--lg btn--block" type="button" data-bp-checkout><span>Check out</span>${ico('arrow')}</button>
    <p class="bagd__note">Preview build: payment runs on Icon's live store, so checkout hands you over there with your list.</p>
  </aside>
</div></section>
<div class="handoff" data-handoff hidden role="dialog" aria-modal="true" aria-labelledby="ho-h"><div class="handoff__card">
  <div style="display:flex;justify-content:space-between;gap:12px;align-items:start"><h2 id="ho-h">Finish on the live store</h2><button class="bagd__x" type="button" data-handoff-x aria-label="Close">${ico('close')}</button></div>
  <p>This redesign is a preview. In the finished site this step is Icon's secure checkout. For now, open each item on icongolfandsports.ph to buy it there.</p>
  <p><b>Your choice:</b> <span data-handoff-ful></span></p>
  <ul data-handoff-list></ul>
</div></div>`;
  return page({ title: 'Your bag', desc: 'Your Icon Golf & Sports bag.', body, shop: true, canonical: '/products/cart' });
}

// ---------------------------------------------------------------- search results
export function searchPage() {
  const body = `
<section class="lhead band grain" aria-labelledby="lh"><div class="wrap">${crumbs([['Home', '/'], ['Store', '/products/'], ['Search', null]])}
  <div class="lhead__grid"><div>${kicker('Search')}<h1 id="lh" data-search-title>Search</h1></div><p class="lhead__count"><b data-count-shown>0</b><span>results</span></p></div>
  <form class="drawer__search" data-search-page data-search-form="/products/search/" role="search" style="margin-top:24px;max-width:min(100%,40rem)">${ico('search')}<label class="sr" for="pq">Search products</label><input id="pq" type="search" name="q" placeholder="Search products, brands, sports" autocomplete="off"></form>
</div></section>
<section class="on-light"><div class="wrap" style="padding-block:34px 90px">
  <div class="grid" data-grid data-search-grid></div>
  <div class="empty" data-empty hidden><p>No products match yet. Try a brand, a sport or a simpler word.</p>${btn('Shop by sport', '/sports/', 'btn--ink')}</div>
  <div class="more"><button class="btn btn--ink btn--lg" type="button" data-more hidden><span>Show more</span>${ico('plus')}</button></div>
</div></section>`;
  return page({ title: 'Search', desc: 'Search the Icon Golf & Sports catalogue.', body, shop: true, canonical: '/products/search' });
}

// ---------------------------------------------------------------- store hub, sports index, brands index
function sportTiles(list) {
  return `<div class="types">${list.map((s) => `<a class="type" href="${u(SPORT_PATH(s.key))}" data-reveal><span><b>${esc(s.name)}</b><small>${s.items.length} product${s.items.length === 1 ? '' : 's'}</small></span>${ico('arrow')}${s.items[0] ? `<img src="${u(pimg(s.items.find((p) => p.inStock) || s.items[0]))}" alt="" width="84" height="84" loading="lazy">` : ''}</a>`).join('')}</div>`;
}
export function storeHub() {
  const body = `
<section class="phero grain lit" data-spot><div class="phero__art" aria-hidden="true" style="color:rgba(109,164,212,.35)">${court('tennis')}</div><div class="wrap">
  ${crumbs([['Home', '/'], ['Store', null]])}${kicker('Store')}<h1>Shop <span class="it">every game.</span></h1>
  <p class="lede">${esc(SITE.oneStop)}.</p>
  <div class="ctas" style="margin-top:24px">${btn('New arrivals', '/shop/new-arrivals/', 'btn--lg')}${btn('Sale', SALE_PATH(), 'btn--lg btn--ghost')}</div></div></section>
<section class="band band--tight"><div class="wrap"><div class="head">${kicker('By sport')}<h2 class="h2">Pick your game</h2></div>${sportTiles(SPORT_LIST)}</div></section>
<section class="band band--tight band--ink2"><div class="wrap"><div class="head head--split"><div>${kicker('Our brands')}<h2 class="h2">Shop by brand</h2></div>${btn('Brands A to Z', '/brands/', 'btn--ghost')}</div>${brandCards(BRANDS.filter((b) => b.items.length))}</div></section>
<section class="band on-light"><div class="wrap"><div class="head head--split"><div>${kicker('Just landed')}<h2 class="h2">New arrivals</h2></div>${btn('See all', '/shop/new-arrivals/', 'btn--ink')}</div><div class="rail">${NEW.slice(0, 12).map((p) => card(p)).join('')}</div>
  ${SALE.length ? `<div class="head head--split" style="margin-top:60px"><div>${kicker('Sale')}<h2 class="h2">On sale now</h2></div>${btn('See all', SALE_PATH(), 'btn--ink')}</div><div class="rail">${SALE.slice(0, 12).map((p) => card(p)).join('')}</div>` : ''}</div></section>`;
  return page({ title: 'Store', desc: `Shop ${PRODUCTS.length} products by sport and brand at Icon Golf & Sports.`, body, shop: true, canonical: '/products/' });
}
function brandCards(list) {
  return `<div class="brands">${list.map((b, i) => `<a class="brandcard" href="${u(dirOf(b.cat.path))}" data-reveal style="--i:${i % 4}"><div class="brandcard__head">${logo(b, 'logo--ink')}<small>${b.items.length} product${b.items.length === 1 ? '' : 's'}</small></div><div class="brandcard__sports">${[...new Set(b.items.map((p) => sportName(p.sport)))].slice(0, 3).map((s) => `<span>${esc(s)}</span>`).join('')}</div><span class="brandcard__thumbs" aria-hidden="true">${b.items.filter((p) => p.inStock).slice(0, 3).map((p) => `<img src="${u(pimg(p))}" alt="" width="86" height="86" loading="lazy">`).join('')}</span></a>`).join('')}</div>`;
}
export function brandsPage() {
  const list = BRANDS.filter((b) => b.items.length);
  const body = `
<section class="phero grain"><div class="phero__art" aria-hidden="true" style="color:rgba(109,164,212,.3)">${court('golf')}</div><div class="wrap">${crumbs([['Home', '/'], ['Brands', null]])}${kicker('Our brands')}<h1>${list.length} brands. <span class="it">One shop.</span></h1>
  <p class="lede">Every label Icon carries, from golf to racket sports to swim. Each brand page opens on its products, with prices.</p></div></section>
<section class="band band--tight"><div class="wrap">${brandCards(list)}</div></section>`;
  return page({ title: 'Brands', desc: `All ${list.length} brands at Icon Golf & Sports.`, body, canonical: '/brands' });
}
export function sportsIndex() {
  const racket = SPORT_LIST.filter((s) => s.world === 'racket'), golf = SPORT_LIST.filter((s) => s.world === 'golf'), more = SPORT_LIST.filter((s) => s.world === 'more');
  const block = (id, h, list) => `<section class="band band--tight" id="${id}" aria-labelledby="${id}-h"><div class="wrap"><div class="head">${kicker(h)}<h2 class="h2" id="${id}-h">${h}</h2></div>
    ${list.map((s) => `<div style="margin-bottom:34px"><h3 class="h3" style="margin-bottom:14px"><a href="${u(SPORT_PATH(s.key))}" style="text-decoration:none">${esc(s.name)} <small style="font:600 14px var(--f-ui);color:var(--text-3)">${s.items.length}</small></a></h3><div class="types">${typesIn(s.key).map((t) => `<a class="type" href="${u(TYPE_PATH(s.key, t.key))}"><span><b>${esc(t.name)}</b><small>${t.items.length} product${t.items.length === 1 ? '' : 's'}</small></span>${ico('arrow')}<img src="${u(pimg(t.items.find((p) => p.inStock) || t.items[0]))}" alt="" width="84" height="84" loading="lazy"></a>`).join('')}</div></div>`).join('')}</div></section>`;
  const body = `<section class="phero grain"><div class="phero__art" aria-hidden="true" style="color:rgba(109,164,212,.3)">${court('tennis')}</div><div class="wrap">${crumbs([['Home', '/'], ['Sports', null]])}${kicker('Shop by sport')}<h1>Every <span class="it">game.</span></h1><p class="lede">Golf, racket sports and more, sorted the way you shop: by sport, then by what you need.</p></div></section>
  ${block('golf', 'The golf world', golf)}${block('racket', 'The racket world', racket)}${more.length ? block('more', 'More sports', more) : ''}`;
  return page({ title: 'Shop by sport', desc: 'Shop golf, tennis, pickleball, padel, badminton, table tennis and swim at Icon Golf & Sports.', body, canonical: '/sports' });
}
