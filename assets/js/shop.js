/* shop.js: listings (filter, sort, show more), the product page (gallery, options, add), the bag page and its
   hand-off, search results, and the size-chart lightbox. Reads everything from the page; no hard-coded paths. */
(function (W, d) {
  'use strict';
  const I = W.ICON; if (!I) return;
  const { $, $$, url, peso, esc } = I;
  const on = (el, ev, fn, o) => el && el.addEventListener(ev, fn, o);
  const STEP = 24;

  // ---------------------------------------------------------------- card markup (mirrors src/lib.mjs card())
  function card(x) {
    const sale = x.c && x.c > x.p;
    const quick = JSON.stringify({ id: x.id, n: x.n, b: x.b, p: x.p, i: x.i, u: x.u, live: x.l, opts: x.o || [] });
    return `<article class="card" data-tilt="5"><a class="card__link" href="${url(x.u)}" data-cursor-label="View"><div class="card__media"><img class="card__img" src="${url(x.i)}" alt="${esc(x.n)}" width="600" height="600" loading="lazy">${x.i2 ? `<img class="card__img2" src="${url(x.i2)}" alt="" width="600" height="600" loading="lazy">` : ''}<span class="card__glint"></span><div class="card__badges">${x.nw ? '<span class="badge badge--new">New</span>' : ''}${sale ? `<span class="badge badge--sale">Save ${Math.round((1 - x.p / x.c) * 100)}%</span>` : ''}${x.g ? '<span class="badge badge--gift">With freebies</span>' : ''}</div></div><div class="card__body"><span class="card__brand">${esc(x.b)}</span><h3 class="card__name">${esc(x.n)}</h3><div class="card__price"><b>${peso(x.p)}</b>${sale ? `<s>${peso(x.c)}</s>` : ''}</div></div></a>${x.st === 0 ? '' : `<button class="card__add" type="button" data-quick='${esc(quick).replace(/'/g, '&#39;')}' aria-label="Add ${esc(x.n)} to bag"><svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`}</article>`;
  }

  // ---------------------------------------------------------------- listings
  const grid = $('[data-grid]');
  if (grid && !grid.hasAttribute('data-search-grid')) {
    const cards = $$('.card', grid);
    const form = $('[data-filters]'), sortSel = $('[data-sort]'), more = $('[data-more]'), countEl = $('[data-count-shown]'), active = $('[data-factive]'), empty = $('[data-empty]');
    let limit = STEP;
    const params = new URLSearchParams(location.search);
    if (form) $$('input[type="checkbox"]', form).forEach((c) => { if (params.getAll(c.name).includes(c.value)) c.checked = true; });
    if (sortSel && params.get('sort')) sortSel.value = params.get('sort');
    function state() { const s = {}; if (form) $$('input[type="checkbox"]:checked', form).forEach((c) => (s[c.name] = s[c.name] || []).push(c.value)); return s; }
    function match(el, s) {
      for (const k in s) {
        const v = s[k];
        if (k === 'price') { const p = Number(el.dataset.price); if (!v.some((r) => { const [a, b] = r.split('-').map(Number); return p >= a && (!b || p < b); })) return false; }
        else if (k === 'flag') { if (v.includes('sale') && !el.dataset.sale) return false; if (v.includes('new') && !el.dataset.new) return false; if (v.includes('gift') && !el.dataset.gift) return false; }
        else if (!v.includes(el.dataset[k])) return false;
      }
      return true;
    }
    function apply(keepLimit) {
      if (!keepLimit) limit = STEP;
      const s = state();
      const how = sortSel ? sortSel.value : 'rec';
      const list = cards.filter((el) => match(el, s));
      const key = { rec: (e) => Number(e.dataset.ord), new: (e) => -Number(e.dataset.id), low: (e) => Number(e.dataset.price), high: (e) => -Number(e.dataset.price), az: (e) => e.dataset.name };
      const f = key[how] || key.rec;
      list.sort((a, b) => { const x = f(a), y = f(b); return x < y ? -1 : x > y ? 1 : 0; });
      cards.forEach((el) => { el.hidden = true; });
      list.forEach((el, i) => { grid.appendChild(el); el.hidden = i >= limit; });
      if (countEl) countEl.textContent = list.length.toLocaleString('en-PH');
      if (more) more.hidden = list.length <= limit;
      if (empty) empty.hidden = list.length > 0;
      if (active) active.innerHTML = Object.entries(s).flatMap(([k, vs]) => vs.map((v) => { const inp = $(`input[name="${k}"][value="${CSS.escape(v)}"]`, form); const lab = inp ? inp.closest('label').querySelector('span').textContent : v; return `<button type="button" data-unset="${esc(k)}|${esc(v)}">${esc(lab)}<svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`; })).join('');
      const q = new URLSearchParams(); Object.entries(s).forEach(([k, vs]) => vs.forEach((v) => q.append(k, v))); if (how !== 'rec') q.set('sort', how);
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
    on(form, 'change', () => apply());
    on(sortSel, 'change', () => apply());
    on(more, 'click', () => { limit += STEP; apply(true); });
    on(active, 'click', (e) => { const b = e.target.closest('[data-unset]'); if (!b) return; const [k, v] = b.dataset.unset.split('|'); const inp = $(`input[name="${k}"][value="${CSS.escape(v)}"]`, form); if (inp) { inp.checked = false; apply(); } });
    $$('[data-clear]').forEach((b) => on(b, 'click', () => { $$('input', form).forEach((c) => { c.checked = false; }); apply(); }));
    const fl = $('.filters');
    $$('[data-filters-open]').forEach((b) => on(b, 'click', () => { fl.classList.add('is-open'); d.documentElement.classList.add('sheet-open'); I.evalBar && I.evalBar(); }));
    $$('[data-filters-close]').forEach((b) => on(b, 'click', () => { fl.classList.remove('is-open'); d.documentElement.classList.remove('sheet-open'); I.evalBar && I.evalBar(); }));
    apply(true);
  }

  // ---------------------------------------------------------------- search results page
  const sg = $('[data-search-grid]');
  if (sg) {
    const q = new URLSearchParams(location.search).get('q') || '';
    const inp = $('[data-search-page] input'); if (inp) inp.value = q;
    const title = $('[data-search-title]'), cnt = $('[data-count-shown]'), more = $('[data-more]'), empty = $('[data-empty]');
    I.loadIdx().then(() => {
      const res = q ? I.find(q, 2000) : [];
      let shown = 0;
      const paint = () => { sg.insertAdjacentHTML('beforeend', res.slice(shown, shown + STEP).map(card).join('')); shown += STEP; more.hidden = shown >= res.length; };
      if (title) title.textContent = q ? `\u201C${q}\u201D` : 'Search';
      if (cnt) cnt.textContent = res.length.toLocaleString('en-PH');
      empty.hidden = res.length > 0; paint(); on(more, 'click', paint);
    });
  }

  // ---------------------------------------------------------------- product page
  const pdp = $('[data-pdp]');
  if (pdp) {
    const P = JSON.parse(pdp.dataset.pdp);
    const main = $('[data-gal-main] img'), box = $('[data-gal-main]');
    $$('[data-gal-thumb]').forEach((b) => on(b, 'click', () => { main.src = b.dataset.full; $$('[data-gal-thumb]').forEach((x) => x.setAttribute('aria-current', String(x === b))); }));
    if (I.FINE) { on(box, 'click', () => box.classList.toggle('is-zoom')); on(box, 'pointermove', (e) => { const r = box.getBoundingClientRect(); box.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); box.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); }); on(box, 'pointerleave', () => box.classList.remove('is-zoom')); }
    const qtyOut = $('[data-pdp-qty]');
    let qty = 1;
    $$('[data-pdp-step]').forEach((b) => on(b, 'click', () => { qty = Math.max(1, Math.min(99, qty + Number(b.dataset.pdpStep))); qtyOut.textContent = qty; }));
    function chosen() {
      const sets = $$('fieldset.opt', pdp); let miss = null;
      const o = sets.map((f) => { const c = $('input:checked, select', f); const val = c && (c.tagName === 'SELECT' ? c.value : c.value); f.classList.toggle('is-missing', !val); if (!val && !miss) miss = f; return val ? `${$('legend', f).firstChild.textContent.trim()}: ${val}` : ''; });
      return { miss, o: o.filter(Boolean).join(', ') };
    }
    function addNow(from) {
      const c = chosen();
      if (c.miss) { c.miss.scrollIntoView({ behavior: I.RM ? 'auto' : 'smooth', block: 'center' }); const f = $('input, select', c.miss); f && f.focus({ preventScroll: true }); return false; }
      I.bag.add({ id: P.id, n: P.n, b: P.b, p: P.p, i: P.i, u: P.u, live: P.live, o: c.o, q: qty }, from); return true;
    }
    on($('form', pdp), 'submit', (e) => { e.preventDefault(); addNow($('[data-pdp-add]', pdp)); });
    $$('[data-stick-add]').forEach((b) => on(b, 'click', () => addNow(b)));
    // recently viewed
    const seen = I.ls.get('icon.seen', []).filter((x) => x.id !== P.id); seen.unshift({ id: P.id, n: P.n, b: P.b, p: P.p, i: P.i, u: P.u }); I.ls.set('icon.seen', seen.slice(0, 12));
  }

  // ---------------------------------------------------------------- bag page: lines, delivery or pick-up, the hand-off to the live store
  const bp = $('[data-bagpage]');
  if (bp) {
    const list = $('[data-bp-list]', bp), sum = $('[data-bp-sum]', bp), emptyT = $('template[data-bp-empty]', bp);
    const ship = $('[data-bp-ship]', bp), sub = $('[data-bp-sub]', bp), tot = $('[data-bp-total]', bp), shipRow = $('[data-bp-shiprow]', bp);
    const ful = $$('input[name="ful"]', bp), store = $('[data-bp-store]', bp), storeWrap = $('[data-bp-storewrap]', bp);
    function paint() {
      const items = I.bag.items;
      if (!items.length) { list.innerHTML = emptyT.innerHTML; sum.hidden = true; return; }
      sum.hidden = false; list.innerHTML = items.map(I.lineHTML).join('');
      const t = I.bag.total(); sub.textContent = peso(t); tot.textContent = peso(t); ship.innerHTML = I.shipHTML();
      const pick = ful.find((f) => f.checked && f.value === 'pickup');
      storeWrap.hidden = !pick;
      shipRow.textContent = pick ? 'Free (pick up)' : t >= I.bag.FREE ? 'Free within NCR' : 'Calculated at checkout';
    }
    ful.forEach((f) => on(f, 'change', paint));
    d.addEventListener('bag:change', paint); paint();
    const ho = $('[data-handoff]');
    on($('[data-bp-checkout]', bp), 'click', () => {
      const pick = ful.find((f) => f.checked && f.value === 'pickup');
      $('[data-handoff-ful]', ho).textContent = pick ? `Pick up at ${store.options[store.selectedIndex].text}` : 'Delivery';
      $('[data-handoff-list]', ho).innerHTML = I.bag.items.map((x) => `<li><a href="${esc(x.live)}" target="_blank" rel="noopener">${esc(x.n)}${x.o ? ` <small>(${esc(x.o)})</small>` : ''}<span>${x.q} \u00D7 ${peso(x.p)} \u2197</span></a></li>`).join('');
      I.openSheet(ho, '[data-handoff-x]');
    });
    on($('[data-handoff-x]', ho), 'click', () => I.closeSheet(ho));
    on(ho, 'click', (e) => { if (e.target === ho) I.closeSheet(ho); });
  }

  // ---------------------------------------------------------------- lightbox (size charts)
  const lb = $('[data-lb]');
  if (lb) {
    $$('[data-lb-src]').forEach((b) => on(b, 'click', () => { $('img', lb).src = b.dataset.lbSrc; $('img', lb).alt = b.dataset.lbAlt || ''; I.openSheet(lb, 'button'); }));
    on($('button', lb), 'click', () => I.closeSheet(lb)); on(lb, 'click', (e) => { if (e.target === lb) I.closeSheet(lb); });
  }

  // ---------------------------------------------------------------- recently viewed rail (where a page asks for it)
  const rv = $('[data-recent]');
  if (rv) { const seen = I.ls.get('icon.seen', []).filter((x) => !pdp || x.id !== JSON.parse(pdp.dataset.pdp).id).slice(0, 8); if (seen.length) { $('[data-recent-rail]', rv).innerHTML = seen.map((x) => card({ ...x, st: 0 })).join(''); rv.hidden = false; } }
})(window, document);
