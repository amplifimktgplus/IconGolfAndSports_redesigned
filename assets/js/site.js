/* site.js: chrome and motion for every page. No framework, no dependency.
   Every URL is read from the page (html[data-root] + root-relative paths), never hard-coded, so the same build
   works under any sub-path. Everything that moves is off under reduced motion and the page reads without script. */
(function (W, d) {
  'use strict';
  const root = d.documentElement;
  const ROOT = root.dataset.root || './';
  const RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = W.matchMedia('(pointer: fine)').matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const on = (el, ev, fn, o) => el && el.addEventListener(ev, fn, o);
  const ls = { get: (k, f) => { try { const v = localStorage.getItem(k); return v == null ? f : JSON.parse(v); } catch (e) { return f; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  const url = (p) => (/^(https?:|mailto:|tel:|#)/.test(p) ? p : ROOT + p.replace(/^\//, ''));
  // loops rest off screen (21 Dec 2026): a [data-loop] element's CSS animations hold while it is out of view (base.css)
  if ('IntersectionObserver' in W) {
    const restIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-resting', !e.isIntersecting)), { rootMargin: '120px 0px' });
    d.querySelectorAll('[data-loop]').forEach((el) => restIO.observe(el));
  }
  const peso = (n) => '\u20B1' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FREE = Number(root.dataset.free || 3500);
  W.ICON = { $, $$, url, peso, esc, ls, RM, FINE };

  // ---------------------------------------------------------------- promo rotator (pauses on hover and in a hidden tab)
  const msgs = $$('.promo__msg');
  if (msgs.length > 1 && !RM) {
    let i = 0, hold = false;
    on($('.promo'), 'mouseenter', () => { hold = true; }); on($('.promo'), 'mouseleave', () => { hold = false; });
    setInterval(() => {
      if (hold || d.hidden) return;
      const a = msgs[i]; i = (i + 1) % msgs.length; const b = msgs[i];
      a.classList.add('is-out'); a.classList.remove('is-on'); b.classList.remove('is-out'); b.classList.add('is-on');
      setTimeout(() => a.classList.remove('is-out'), 700);
      if (b.scrollWidth > b.clientWidth + 4) { b.classList.add('is-long'); b.style.setProperty('--w', b.scrollWidth + 'px'); }
    }, 5200);
  }

  // ---------------------------------------------------------------- header, mega panels, scrim
  const hdr = $('[data-hdr]');
  const scrim = d.createElement('div'); scrim.className = 'scrim'; d.body.appendChild(scrim);
  let megaOpen = null, megaT = 0, megaAt = 0;
  function setMega(btn, open) {
    const panel = btn && d.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    if (open) {
      if (megaOpen && megaOpen !== btn) setMega(megaOpen, false);
      const pv = Math.max(0, ($('.promo') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom);
      root.style.setProperty('--promo-vis', pv + 'px');
      panel.hidden = false; requestAnimationFrame(() => panel.classList.add('is-open'));
      if (megaOpen !== btn) megaAt = Date.now();
      btn.setAttribute('aria-expanded', 'true'); megaOpen = btn; scrim.classList.add('is-on'); hdr && hdr.classList.add('is-solid');
    } else {
      panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
      setTimeout(() => { if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true; }, 300);
      if (megaOpen === btn) { megaOpen = null; scrim.classList.remove('is-on'); }
    }
  }
  $$('[data-mega]').forEach((btn) => {
    const panel = d.getElementById(btn.getAttribute('aria-controls'));
    // a click that lands just after the hover opened the panel keeps it open, rather than closing it again
    on(btn, 'click', () => { const isOpen = btn.getAttribute('aria-expanded') === 'true'; if (isOpen && FINE && Date.now() - megaAt < 500) return; setMega(btn, !isOpen); });
    if (FINE) {
      const li = btn.closest('li');
      on(li, 'mouseenter', () => { clearTimeout(megaT); megaT = setTimeout(() => setMega(btn, true), megaOpen ? 0 : 140); });
      on(li, 'mouseleave', () => { clearTimeout(megaT); megaT = setTimeout(() => setMega(btn, false), 180); });
      on(panel, 'mouseenter', () => clearTimeout(megaT));
      on(panel, 'mouseleave', () => { clearTimeout(megaT); megaT = setTimeout(() => setMega(btn, false), 220); });
    }
  });
  on(scrim, 'click', () => megaOpen && setMega(megaOpen, false));
  on(d, 'keydown', (e) => { if (e.key === 'Escape') { if (megaOpen) { const b = megaOpen; setMega(b, false); b.focus(); } closeSheets(); } });
  const q = new URLSearchParams(location.search);
  if (q.get('mega')) { const b = $(`[data-mega="${q.get('mega')}"]`); if (b) setTimeout(() => setMega(b, true), 400); }

  // ---------------------------------------------------------------- drawer (phones and tablets)
  const burger = $('[data-burger]'), drawer = $('#drawer');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.hidden = !open; burger && burger.setAttribute('aria-expanded', String(open));
    root.classList.toggle('drawer-open', open); evalBar();
    if (open) { const f = $('a, button, input', drawer); f && f.focus(); } else burger && burger.focus();
  }
  on(burger, 'click', () => setDrawer(drawer.hidden));
  $$('[data-drawer-close]').forEach((b) => on(b, 'click', () => setDrawer(false)));
  on(drawer, 'click', (e) => { if (e.target.closest('a')) setDrawer(false); });
  on(W, 'resize', () => { if (W.innerWidth > 1180 && drawer && !drawer.hidden) setDrawer(false); }, { passive: true });

  // ---------------------------------------------------------------- sheets: search, bag drawer, quick add
  const sheets = [];
  function openSheet(el, focusSel) {
    if (!el) return; el.hidden = false; root.classList.add('sheet-open');
    requestAnimationFrame(() => el.classList.add('is-open')); sheets.push(el); evalBar();
    const f = $(focusSel || 'input, button, a', el); f && setTimeout(() => f.focus(), 60);
  }
  function closeSheet(el) {
    if (!el || el.hidden) return; el.classList.remove('is-open');
    const done = () => { el.hidden = true; }; el.classList.contains('bagd') ? setTimeout(done, 450) : done();
    const i = sheets.indexOf(el); if (i > -1) sheets.splice(i, 1);
    if (!sheets.length) root.classList.remove('sheet-open'); evalBar();
  }
  function closeSheets() { [...sheets].forEach(closeSheet); }
  W.ICON.openSheet = openSheet; W.ICON.closeSheet = closeSheet;

  // search: the index loads on first open (assets/search.json), results as you type
  const search = $('[data-search]');
  let idx = null, idxP = null;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9/.]+/g, ' ').trim();
  function loadIdx() { if (!idxP) idxP = fetch(url(search.dataset.src)).then((r) => r.json()).then((j) => { idx = j.map((x) => ({ ...x, h: norm([x.n, x.b, x.s, x.t].join(' ')) })); return idx; }).catch(() => (idx = [])); return idxP; }
  function find(term, limit) {
    const t = norm(term).split(' ').filter(Boolean); if (!t.length || !idx) return [];
    const out = [];
    for (const x of idx) { let ok = true, score = 0; for (const w of t) { const k = x.h.indexOf(w); if (k < 0) { ok = false; break; } score += k === 0 || x.h[k - 1] === ' ' ? 2 : 1; } if (ok) out.push([score, x]); }
    out.sort((a, b) => b[0] - a[0]); return out.slice(0, limit).map((o) => o[1]);
  }
  W.ICON.find = find; W.ICON.loadIdx = loadIdx;
  if (search) {
    const inp = $('input', search), res = $('[data-search-res]', search), hint = $('[data-search-hint]', search), all = $('[data-search-all]', search);
    $$('[data-search-open]').forEach((b) => on(b, 'click', () => { openSheet(search, 'input'); loadIdx(); }));
    on($('[data-search-x]', search), 'click', () => closeSheet(search));
    on(search, 'click', (e) => { if (e.target === search) closeSheet(search); });
    const render = () => {
      const v = inp.value.trim();
      if (!v) { res.innerHTML = ''; hint.textContent = hint.dataset.idle; all.hidden = true; return; }
      const r = find(v, 12);
      hint.textContent = r.length ? `Top matches for \u201C${v}\u201D` : `No products match \u201C${v}\u201D yet. Try a brand or a sport.`;
      res.innerHTML = r.map((x) => `<a class="search__item" href="${url(x.u)}"><img src="${url(x.i)}" alt="" width="64" height="64" loading="lazy"><span><b>${esc(x.n)}</b><span>${peso(x.p)}</span></span></a>`).join('');
      all.hidden = !r.length; all.href = url(all.dataset.base) + '?q=' + encodeURIComponent(v);
    };
    let tt = 0; on(inp, 'input', () => { clearTimeout(tt); tt = setTimeout(() => loadIdx().then(render), 90); });
    on($('form', search), 'submit', (e) => { e.preventDefault(); const v = inp.value.trim(); if (v) location.href = url(all.dataset.base) + '?q=' + encodeURIComponent(v); });
  }
  $$('[data-search-form]').forEach((f) => on(f, 'submit', (e) => { e.preventDefault(); const v = $('input', f).value.trim(); if (v) location.href = url(f.dataset.searchForm) + '?q=' + encodeURIComponent(v); }));

  // ---------------------------------------------------------------- the bag (localStorage, shared by every page)
  const KEY = 'icon.bag.v1';
  const bag = { items: ls.get(KEY, []) };
  const count = () => bag.items.reduce((s, x) => s + x.q, 0);
  const total = () => bag.items.reduce((s, x) => s + x.q * x.p, 0);
  function save() { ls.set(KEY, bag.items); paintCount(); renderDrawer(); d.dispatchEvent(new CustomEvent('bag:change')); }
  function paintCount(bump) {
    $$('[data-bag-count]').forEach((el) => { const n = count(); el.textContent = n; el.classList.toggle('has', n > 0); if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
    $$('[data-bag-open]').forEach((b) => b.setAttribute('aria-label', `Bag, ${count()} item${count() === 1 ? '' : 's'}`));
  }
  function add(item, from) {
    const k = item.id + '|' + (item.o || '');
    const hit = bag.items.find((x) => x.k === k);
    if (hit) hit.q = Math.min(99, hit.q + (item.q || 1)); else bag.items.push({ ...item, k, q: item.q || 1 });
    save(); paintCount(true); toss(from);
    const bd = $('[data-bagd]'); if (bd && !$('[data-bagpage]')) openSheet(bd, '[data-bagd-x]');
  }
  function setQty(k, q) { const x = bag.items.find((i) => i.k === k); if (!x) return; if (q <= 0) bag.items = bag.items.filter((i) => i.k !== k); else x.q = Math.min(99, q); save(); }
  W.ICON.bag = { get items() { return bag.items; }, add, setQty, total, count, FREE };
  // a ball tossed from the button to the bag
  function toss(from) {
    if (RM || !from) return; const to = $$('[data-bag-open]').find((b) => b.offsetParent); if (!to) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const ball = d.createElement('i'); ball.setAttribute('aria-hidden', 'true');
    ball.style.cssText = `position:fixed;z-index:200;left:${a.left + a.width / 2 - 9}px;top:${a.top + a.height / 2 - 9}px;width:18px;height:18px;border-radius:50%;background:#FFFFFF;box-shadow:inset -3px -4px 6px rgba(21,33,48,.3),0 2px 6px rgba(21,33,48,.25);pointer-events:none`;
    d.body.appendChild(ball);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    ball.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx * .5}px,${Math.min(dy, 0) - 120}px) scale(1.2)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.5)` }], { duration: 700, easing: 'cubic-bezier(.45,0,.25,1)' }).onfinish = () => ball.remove();
  }
  function lineHTML(x) {
    return `<div class="line" data-k="${esc(x.k)}"><a href="${url(x.u)}"><img src="${url(x.i)}" alt="" width="76" height="76" loading="lazy"></a><div><a class="line__name" href="${url(x.u)}">${esc(x.n)}</a>${x.o ? `<p class="line__opt">${esc(x.o)}</p>` : ''}<div class="qty"><button type="button" data-q="-1" aria-label="One less">\u2212</button><output aria-live="polite">${x.q}</output><button type="button" data-q="1" aria-label="One more">+</button></div><div><button class="line__rm" type="button" data-rm>Remove</button></div></div><p class="line__price">${peso(x.p * x.q)}</p></div>`;
  }
  function shipHTML() {
    const t = total(), left = Math.max(0, FREE - t), p = Math.min(100, (t / FREE) * 100);
    return `${left > 0 ? `Add <b>${peso(left)}</b> more for free shipping within NCR.` : '<b>Free shipping within NCR</b> unlocked on this order.'}<div class="meter${left > 0 ? '' : ' is-full'}" style="--p:${p}%"><i></i></div>`;
  }
  W.ICON.lineHTML = lineHTML; W.ICON.shipHTML = shipHTML;
  function renderDrawer() {
    const bd = $('[data-bagd]'); if (!bd) return;
    const list = $('[data-bagd-list]', bd), foot = $('[data-bagd-foot]', bd), ship = $('[data-bagd-ship]', bd);
    if (!bag.items.length) { list.innerHTML = $('template[data-bag-empty]', bd).innerHTML; foot.hidden = true; ship.hidden = true; return; }
    list.innerHTML = bag.items.map(lineHTML).join(''); foot.hidden = false; ship.hidden = false;
    ship.innerHTML = shipHTML(); $('[data-bagd-total]', bd).textContent = peso(total());
  }
  on(d, 'click', (e) => {
    const qb = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (qb || rm) { const ln = e.target.closest('[data-k]'); const x = bag.items.find((i) => i.k === ln.dataset.k); if (!x) return; setQty(x.k, rm ? 0 : x.q + Number(qb.dataset.q)); }
  });
  $$('[data-bag-open]').forEach((b) => on(b, 'click', () => { const bd = $('[data-bagd]'); if ($('[data-bagpage]')) { location.hash = ''; return; } renderDrawer(); openSheet(bd, '[data-bagd-x]'); }));
  const bd0 = $('[data-bagd]');
  if (bd0) { on($('[data-bagd-x]', bd0), 'click', () => closeSheet(bd0)); on(W, 'storage', (e) => { if (e.key === KEY) { bag.items = ls.get(KEY, []); paintCount(); renderDrawer(); d.dispatchEvent(new CustomEvent('bag:change')); } }); }
  paintCount(); renderDrawer();

  // quick add: products without options go straight in; the rest open a small sheet to pick
  const qs = $('[data-qsheet]');
  function quick(btn) {
    const p = JSON.parse(btn.dataset.quick);
    if (!p.opts || !p.opts.length) { add({ id: p.id, n: p.n, b: p.b, p: p.p, i: p.i, u: p.u, live: p.live }, btn); btn.classList.add('is-done'); setTimeout(() => btn.classList.remove('is-done'), 1400); return; }
    $('[data-qsheet-name]', qs).textContent = p.n; $('[data-qsheet-price]', qs).textContent = peso(p.p);
    const img = $('[data-qsheet-img]', qs); img.src = url(p.i); img.alt = '';
    $('[data-qsheet-opts]', qs).innerHTML = p.opts.map((o, j) => `<fieldset class="opt"><legend>${esc(o.n)}</legend><div class="opt__vals">${o.v.map((v, k) => `<label class="opt__v"><input type="radio" name="qo${j}" value="${esc(v)}"${o.v.length === 1 && k === 0 ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('')}</div></fieldset>`).join('');
    qs._p = p; qs._btn = btn; openSheet(qs, 'input');
  }
  on(d, 'click', (e) => { const b = e.target.closest('[data-quick]'); if (b) { e.preventDefault(); quick(b); } });
  if (qs) {
    on($('[data-qsheet-x]', qs), 'click', () => closeSheet(qs));
    on(qs, 'click', (e) => { if (e.target === qs) closeSheet(qs); });
    on($('form', qs), 'submit', (e) => {
      e.preventDefault(); const p = qs._p; const sets = $$('fieldset', qs); let miss = false;
      const o = sets.map((f) => { const c = $('input:checked', f); f.classList.toggle('is-missing', !c); if (!c) miss = true; return c ? `${$('legend', f).textContent}: ${c.value}` : ''; });
      if (miss) return;
      add({ id: p.id, n: p.n, b: p.b, p: p.p, i: p.i, u: p.u, live: p.live, o: o.join(', ') }, qs._btn); closeSheet(qs);
    });
  }

  // ---------------------------------------------------------------- sticky bar (past the hero, gone at the footer, while typing or with a sheet open; x hides it for the session)
  const bar = $('[data-stick]'), ftr = $('[data-ftr]');
  let footerIn = false, typing = false, barOff = ss.get('icon.bar') === 'off', barWant = false;
  function evalBar() {
    if (!bar || barOff) return;
    const onNow = W.scrollY > W.innerHeight * 0.72 && !footerIn && !typing && (!drawer || drawer.hidden) && !sheets.length && !$('.filters.is-open');
    barWant = onNow;
    if (onNow) { bar.hidden = false; requestAnimationFrame(() => { if (barWant) bar.classList.add('is-on'); }); root.style.setProperty('--bottom-stack', (bar.offsetHeight || 76) + 'px'); }
    else { bar.classList.remove('is-on'); root.style.setProperty('--bottom-stack', '0px'); }
  }
  W.ICON.evalBar = evalBar;
  if (bar) {
    bar.hidden = false;
    on($('[data-stick-x]', bar), 'click', () => { barOff = true; ss.set('icon.bar', 'off'); bar.classList.remove('is-on'); root.style.setProperty('--bottom-stack', '0px'); });
    if (ftr && 'IntersectionObserver' in W) new IntersectionObserver((en) => { footerIn = en[0].isIntersecting; evalBar(); }, { rootMargin: '0px 0px -25% 0px' }).observe(ftr);
    on(d, 'focusin', (e) => { if (e.target.matches('input, textarea, select')) { typing = true; evalBar(); } });
    on(d, 'focusout', (e) => { if (e.target.matches('input, textarea, select')) { typing = false; setTimeout(evalBar, 140); } });
  }

  // ---------------------------------------------------------------- reveal, split words, counters, dividers
  $$('[data-words]').forEach((el) => {
    let i = 0; const frag = d.createDocumentFragment();
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; } const w = d.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = `<span style="--i:${i++}">${esc(t)}</span>`; frag.appendChild(w); });
      else { const w = d.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true'); const s = d.createElement('span'); s.style.setProperty('--i', i++); s.appendChild(n.cloneNode(true)); w.appendChild(s); frag.appendChild(w); }
    });
    el.textContent = ''; el.appendChild(frag); el.classList.add('words');
  });
  function countUp(el) {
    const to = Number(el.dataset.count); if (RM || !to) { el.textContent = to.toLocaleString('en-PH'); return; }
    const t0 = performance.now(), dur = 1200;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e).toLocaleString('en-PH'); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const revealEls = $$('[data-reveal], .words, [data-count], .divider');
  if ('IntersectionObserver' in W && !RM) {
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (!x.isIntersecting) return; x.target.classList.add('is-in'); if (x.target.dataset.count) countUp(x.target); io.unobserve(x.target); }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    revealEls.forEach((el) => io.observe(el));
    setTimeout(() => root.classList.add('reveal-all'), 3500);
  } else { root.classList.add('reveal-all'); revealEls.forEach((el) => { el.classList.add('is-in'); if (el.dataset.count) el.textContent = Number(el.dataset.count).toLocaleString('en-PH'); }); }
  $$('.divider path.draw, .divider line.draw').forEach((p) => { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength())); } catch (e) { /* not rendered */ } });

  // ---------------------------------------------------------------- tabs and rails
  $$('[role="tablist"]').forEach((tl) => {
    const tabs = $$('[role="tab"]', tl);
    const pick = (t) => { tabs.forEach((x) => { const sel = x === t; x.setAttribute('aria-selected', String(sel)); x.tabIndex = sel ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !sel; }); };
    tabs.forEach((t, i) => { on(t, 'click', () => pick(t)); on(t, 'keydown', (e) => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); pick(n); } }); });
  });
  $$('[data-rail-nav]').forEach((nav) => { const rail = d.getElementById(nav.dataset.railNav); $$('button', nav).forEach((b) => on(b, 'click', () => rail && rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth * .8, behavior: RM ? 'auto' : 'smooth' }))); });

  // ---------------------------------------------------------------- store status, worked out in Manila time from the hours on record
  const dayFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false });
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hm = (m) => { const h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = ((h + 11) % 12) + 1; return mm ? `${h12}:${String(mm).padStart(2, '0')} ${ap}` : `${h12} ${ap}`; };
  function storeStatus(hours) {
    const parts = Object.fromEntries(dayFmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
    const day = DAYS.indexOf(parts.weekday), now = (Number(parts.hour) % 24) * 60 + Number(parts.minute);
    const today = hours[day];
    if (today && now >= today[0] && now < today[1]) return { open: true, text: `Open now, until ${hm(today[1])}`, day };
    for (let k = 0; k < 8; k++) { const dd = (day + k) % 7, h = hours[dd]; if (h && (k > 0 || now < h[0])) return { open: false, text: `Closed, opens ${k === 0 ? 'today' : k === 1 ? 'tomorrow' : DAYS[dd]} ${hm(h[0])}`, day }; }
    return { open: false, text: 'Closed', day };
  }
  $$('[data-hours]').forEach((el) => { const h = JSON.parse(el.dataset.hours); const s = storeStatus(h); el.textContent = s.text; el.classList.toggle('is-open', s.open); el.hidden = false; const tbl = el.closest('[data-store]') && $(`[data-day="${s.day}"]`, el.closest('[data-store]')); if (tbl) tbl.classList.add('is-today'); });

  // ---------------------------------------------------------------- pointer: tilt + glint, key light, magnetic buttons, cursor
  if (FINE && !RM) {
    $$('[data-tilt]').forEach((el) => {
      const max = Number(el.dataset.tilt) || 6;
      on(el, 'pointermove', (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--ry', ((x - .5) * max).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * max).toFixed(2) + 'deg'); el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%'); });
      on(el, 'pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    $$('[data-spot]').forEach((el) => on(el, 'pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--lx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--ly', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); }));
    const cur = $('[data-cursor]');
    if (cur) {
      root.classList.add('has-cursor'); let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
      const loop = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; cur.style.transform = `translate(${cx}px, ${cy}px)`; raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0; };
      on(d, 'pointermove', (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(loop); const t = e.target.closest('[data-cursor-label], a, button, label, select, input'); const lab = t && t.closest('[data-cursor-label]'); cur.classList.toggle('is-label', !!lab); cur.classList.toggle('is-link', !!t && !lab); $('span', cur).textContent = lab ? lab.dataset.cursorLabel : ''; }, { passive: true });
      on(d, 'pointerleave', () => { x = y = -100; });
    }
  }

  // ---------------------------------------------------------------- scroll loop: header state, sticky bar, parallax
  const depthEls = (!RM && W.innerWidth > 760) ? $$('[data-depth]') : [];
  const inView = new Set();
  if (depthEls.length && 'IntersectionObserver' in W) { const io = new IntersectionObserver((en) => en.forEach((x) => (x.isIntersecting ? inView.add(x.target) : inView.delete(x.target))), { rootMargin: '20% 0px' }); depthEls.forEach((el) => io.observe(el)); }
  let ticking = false, lastY = W.scrollY;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false; const y = W.scrollY, vh = W.innerHeight;
      hdr && hdr.classList.toggle('is-solid', y > 24 || !!megaOpen);
      if (hdr) {
        const busy = !!megaOpen || (drawer && !drawer.hidden) || sheets.length;
        const hide = !busy && y > 320 && y > lastY + 4 ? true : (y < lastY - 4 || y < 160 || busy) ? false : hdr.classList.contains('is-hidden');
        hdr.classList.toggle('is-hidden', hide); root.classList.toggle('hdr-hidden', hide);
      }
      lastY = y;
      evalBar();
      // every picture's position is read first and every transform written after (one style pass a frame, not one per
      // picture), and only a transform that changed is written (21 Dec 2026, smoothness pass)
      const moves = [];
      inView.forEach((el) => { const r = el.getBoundingClientRect(); moves.push([el, (-((r.top + r.height / 2 - vh / 2) / vh) * Number(el.dataset.depth) * 100).toFixed(1)]); });
      moves.forEach(([el, v]) => { if (el._py !== v) { el._py = v; el.style.transform = `translate3d(0, ${v}px, 0)`; } });
    });
  }
  on(W, 'scroll', onScroll, { passive: true }); onScroll();

  // ---------------------------------------------------------------- hero slideshow
  const sl = $('[data-slider]');
  if (sl) {
    const slides = $$('[data-slide]', sl), dots = $$('[data-dot]', sl), pb = $('[data-pause]', sl);
    const DUR = 7000; let i = 0, t = 0, paused = RM, hold = false;
    sl.style.setProperty('--dur', DUR + 'ms');
    const show = (k) => {
      i = (k + slides.length) % slides.length;
      slides.forEach((s, j) => { s.classList.toggle('is-on', j === i); s.setAttribute('aria-hidden', String(j !== i)); $$('a, button', s).forEach((x) => { x.tabIndex = j === i ? 0 : -1; }); });
      dots.forEach((b, j) => { b.setAttribute('aria-current', String(j === i)); const c = b.cloneNode(true); b.replaceWith(c); dots[j] = c; c.addEventListener('click', () => { show(j); arm(); }); });
    };
    const arm = () => { clearTimeout(t); if (!paused && !hold && !d.hidden) t = setTimeout(() => { show(i + 1); arm(); }, DUR); };
    const setPaused = (v) => { paused = v; sl.classList.toggle('is-paused', v); if (pb) { pb.setAttribute('aria-pressed', String(v)); pb.setAttribute('aria-label', v ? 'Play slideshow' : 'Pause slideshow'); pb.innerHTML = v ? '<svg class="ico" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>' : '<svg class="ico" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'; } arm(); };
    on(pb, 'click', () => setPaused(!paused));
    on(sl, 'mouseenter', () => { hold = true; sl.classList.add('is-paused'); clearTimeout(t); });
    on(sl, 'mouseleave', () => { hold = false; if (!paused) sl.classList.remove('is-paused'); arm(); });
    on(sl, 'focusin', () => { hold = true; clearTimeout(t); });
    on(sl, 'focusout', () => { hold = false; arm(); });
    on(d, 'visibilitychange', arm);
    show(0); setPaused(paused);
  }



  // ---------------------------------------------------------------- splash: once per session, any input skips it
  const sp = $('[data-splash]');
  if (sp && root.classList.contains('splash-on')) {
    sp.hidden = false; ss.set('icon.splash', '1');
    let gone = false; const end = () => { if (gone) return; gone = true; sp.classList.add('is-out'); setTimeout(() => { sp.hidden = true; root.classList.remove('splash-on'); }, 760); };
    setTimeout(end, 2000); ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => on(W, ev, end, { once: true, passive: true }));
  }

  // ---------------------------------------------------------------- "Game on.": each letter answers the pointer (variable proximity)
  // A letter's weight follows its distance from the pointer: the word's own weight far away, light right under the
  // pointer, with a smooth gaussian falloff. Archivo is variable, so this is one axis, eased every frame. The first time a
  // word comes into view a soft sweep crosses it once, so touch screens see it too. Off under reduced motion.
  const vps = $$('[data-vp]');
  if (vps.length && !RM) {
    const LIGHT = 250;
    const items = vps.map((el) => {
      const c = el.cloneNode(true); c.querySelectorAll('br').forEach((b) => b.replaceWith(' '));
      const text = c.textContent.replace(/\s+/g, ' ').trim();
      const wrap = d.createElement('span'); wrap.className = 'vp__in'; wrap.setAttribute('aria-hidden', 'true');
      while (el.firstChild) wrap.appendChild(el.firstChild);
      if (getComputedStyle(el).display.includes('flex')) wrap.style.display = 'contents';
      const letters = [];
      const walk = (node) => [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const w = d.createElement('span'); w.className = 'vp__w';
          for (const ch of n.textContent) { if (/\s/.test(ch)) { w.appendChild(d.createTextNode(ch)); continue; } const s = d.createElement('span'); s.className = 'vp__l'; s.textContent = ch; w.appendChild(s); letters.push(s); }
          n.replaceWith(w);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
      walk(wrap);
      if (!el.closest('[aria-hidden="true"]')) { const sr = d.createElement('span'); sr.className = 'sr-only'; sr.textContent = text; el.appendChild(sr); }
      el.appendChild(wrap);
      const base = parseFloat(getComputedStyle(el).fontWeight) || 800;
      return { el, letters, base, cur: letters.map(() => base), put: letters.map(() => Math.round(base)), seen: false, sweep: 0 };
    });
    let px = -1e4, py = -1e4, raf3 = 0;
    const frame = (t) => {
      raf3 = 0; let busy = false;
      const live = items.map((it) => {
        const r = it.el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > innerHeight + 40) return null;
        const rad = (parseFloat(getComputedStyle(it.el).fontSize) || 40) * 1.7;
        let x = px, y = py;
        if (it.sweep) { const k = (t - it.sweep) / 1500; if (k >= 1) it.sweep = 0; else { busy = true; if (k > 0) { x = r.left - rad + (r.width + 2 * rad) * k; y = r.top + r.height / 2; } } }
        return { it, x, y, rad, rects: it.letters.map((l) => l.getBoundingClientRect()) };
      });
      live.forEach((v) => {
        if (!v) return;
        const s2 = 2 * (v.rad / 2) * (v.rad / 2);
        v.it.letters.forEach((l, i) => {
          const b = v.rects[i], dx = v.x - (b.left + b.width / 2), dy = v.y - (b.top + b.height / 2);
          const target = v.it.base - (v.it.base - LIGHT) * Math.exp(-(dx * dx + dy * dy) / s2);
          const c = v.it.cur[i] + (target - v.it.cur[i]) * 0.2;
          if (Math.abs(c - v.it.cur[i]) > 0.3) busy = true;
          // only a weight that changed is written: an unchanged write still costs a style pass on every scroll frame
          v.it.cur[i] = c; const wt = Math.round(c); if (v.it.put[i] !== wt) { v.it.put[i] = wt; l.style.fontWeight = String(wt); }
        });
      });
      if (busy) raf3 = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf3) raf3 = requestAnimationFrame(frame); };
    if (FINE) on(W, 'pointermove', (e) => { px = e.clientX; py = e.clientY; kick(); }, { passive: true });
    on(W, 'scroll', kick, { passive: true });
    const seenIO = new IntersectionObserver((es) => es.forEach((e) => { const it = items.find((x) => x.el === e.target); if (e.isIntersecting && it && !it.seen) { it.seen = true; it.sweep = performance.now() + 300; kick(); } }), { threshold: 0.6 });
    items.forEach((it) => seenIO.observe(it.el));
  }

  // ---------------------------------------------------------------- the rooms: a soft light and a preview card follow the pointer
  const rm = $('[data-rooms]');
  if (rm && FINE && !RM) {
    const card = $('.rm__float', rm);
    let fx = 0, fy = 0, tx = 0, ty = 0, live = false, primed = false, raf4 = 0;
    const step = () => {
      raf4 = 0; const nx = fx + (tx - fx) * 0.2, ny = fy + (ty - fy) * 0.2, vx = nx - fx; fx = nx; fy = ny;
      card.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0) rotate(${Math.max(-7, Math.min(7, vx * 0.5)).toFixed(2)}deg)`;
      // the card follows until it has caught up, then rests; the next pointer move wakes it (it used to keep drawing
      // every frame for as long as the pointer sat on a row: smoothness pass, 21 Dec 2026)
      if (Math.abs(tx - fx) + Math.abs(ty - fy) > 0.5) raf4 = requestAnimationFrame(step);
    };
    $$('[data-room]', rm).forEach((room) => on(room, 'pointermove', (e) => { const b = room.getBoundingClientRect(); room.style.setProperty('--mx', `${Math.round(e.clientX - b.left)}px`); room.style.setProperty('--my', `${Math.round(e.clientY - b.top)}px`); }, { passive: true }));
    on(rm, 'pointermove', (e) => {
      const w = card.offsetWidth || 190;
      // above and to the right of the pointer, so the row being read stays clear
      tx = e.clientX + 24 + w > innerWidth ? e.clientX - w - 24 : e.clientX + 24; ty = e.clientY - w - 20 < 8 ? e.clientY + 28 : e.clientY - w - 20;
      if (!primed) { fx = tx; fy = ty; primed = true; }
      if (!raf4) raf4 = requestAnimationFrame(step);
    }, { passive: true });
    on(rm, 'pointerleave', () => { primed = false; });
    $$('.rm__row[data-preview]', rm).forEach((row) => {
      on(row, 'pointerenter', () => { card.style.backgroundImage = `url("${row.dataset.preview}")`; card.classList.add('is-on'); live = true; if (!raf4) raf4 = requestAnimationFrame(step); });
      on(row, 'pointerleave', () => { card.classList.remove('is-on'); live = false; });
    });
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $$('.rm__row[data-preview]', rm).forEach((r) => { const i = new Image(); i.src = r.dataset.preview; }); o.disconnect(); } }, { rootMargin: '400px' }).observe(rm);
  }

  // ---------------------------------------------------------------- rooms option 2 (showcase): the panel follows the row under the
  // pointer or keyboard focus; the room switch recolours the whole section
  $$('[data-showcase]').forEach((sc) => {
    $$('.rs__room', sc).forEach((room) => {
      const rows = $$('.rs__row', room), cards = $$('.rs__card', room);
      const show = (i) => { rows.forEach((r, k) => r.classList.toggle('is-on', k === i)); cards.forEach((c, k) => { c.classList.toggle('is-on', k === i); c.inert = k !== i; }); };
      rows.forEach((r, i) => { on(r, 'pointerenter', () => show(i)); on(r, 'focus', () => show(i)); });
    });
    const sync = () => { const sel = $('[role="tab"][aria-selected="true"]', sc); if (sel) sc.dataset.world = sel.id.replace('rs-t-', ''); };
    $$('[role="tab"]', sc).forEach((t) => { on(t, 'click', sync); on(t, 'keyup', sync); });
  });

  // ---------------------------------------------------------------- options switches (21 Dec 2026)
  // An options page's switch sets data-v on its targets (data-target, a selector) to the chosen version's name
  // (data-names); the first version is the site as it is, with no data-v. The choice is kept in the address (#name),
  // so a link opens on one. Used by /options/brands/ and the journal options.
  $$('[data-optswitch]').forEach((sw) => {
    let names = [], notes = [];
    try { names = JSON.parse(sw.dataset.names || '[]'); notes = JSON.parse(sw.dataset.notes || '[]'); } catch (e) { return; }
    const targets = sw.dataset.target ? $$(sw.dataset.target) : [], note = $('[data-optnote]', sw);
    const set = (n, keep) => {
      n = Math.max(0, Math.min(names.length - 1, n | 0));
      targets.forEach((t) => { if (n) t.dataset.v = names[n]; else delete t.dataset.v; });
      $$('button[data-n]', sw).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
      if (note && notes[n]) note.textContent = notes[n];
      if (keep) history.replaceState(null, '', n ? '#' + names[n] : location.pathname + location.search);
    };
    $$('button[data-n]', sw).forEach((b) => on(b, 'click', () => set(Number(b.dataset.n), true)));
    set(Math.max(0, names.indexOf(location.hash.slice(1))), false);
  });

  // ---------------------------------------------------------------- the journal (21 Dec 2026, the owner's picks)
  // The journal, the cover story: the sports at the top filter the guides. A guide, immersive: a bar along the top fills
  // as the guide is read, and the contents list marks the section in view.
  $$('.jx-chips').forEach((chips) => {
    const scope = chips.parentElement;
    $$('button', chips).forEach((b) => on(b, 'click', () => {
      const f = b.dataset.jxF;
      $$('button', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-sport]', scope).forEach((c) => c.classList.toggle('is-out', !!f && c.dataset.sport !== f));
    }));
  });
  $$('[data-axi]').forEach((axi) => {
    const bar = $('.axi__bar i', axi), body = $('.axi__body', axi), links = $$('.axi__toc a', axi);
    if (!bar || !body) return;
    const upd = () => {
      if (!axi.offsetParent) return;   // another version is showing
      const r = body.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.3 - r.top) / Math.max(1, r.height - innerHeight * 0.4)));
      bar.style.setProperty('--p', p.toFixed(4));
    };
    on(W, 'scroll', upd, { passive: true }); on(W, 'resize', upd); upd();
    if ('IntersectionObserver' in W) {
      const io = new IntersectionObserver((en) => en.forEach((x) => {
        if (x.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + x.target.id));
      }), { rootMargin: '-20% 0px -70% 0px' });
      $$('h2[id]', body).forEach((h) => io.observe(h));
    }
  });

  // ---------------------------------------------------------------- shop by brand: the concave carousel
  // Each card stands on the inside of a cylinder (out to the ring's centre, turn, back by the radius), so the ones at
  // the sides turn in and come forward. Drag, swipe sideways, the arrow keys or the buttons turn the ring; a side card
  // clicked comes round to the front, and the front card opens its brand. It loops, and fans open the first time it
  // comes into view. Under reduced motion it moves without easing and does not fan.
  $$('[data-concave]').forEach((root) => {
    const stage = $('.cc__stage', root), items = $$('.cc__item', root), cards = items.map((li) => $('.cc__card', li)), N = items.length;
    if (!stage || N < 3) return;
    const cap = $('.cc__cap', root), capB = cap && $('b', cap), capS = cap && $('span', cap), count = $('.cc__count b', root);
    const capTail = capS ? capS.innerHTML.replace(/^[^<]*/, '') : '';
    root.classList.add('is-3d');
    const wrap = (x) => x - N * Math.round(x / N);
    let pos = +root.dataset.start || 0, target = pos, open = RM ? 1 : 0.3, opening = RM, active = -1, raf = 0, G = {};
    let down = false, drag = false, x0 = 0, p0 = 0, moved = 0, lx = 0, lt = 0, v = 0, wheelT = 0;
    const measure = () => {
      const w = cards[0].offsetWidth || 200, R = w * 2.9;
      G = { R, step: 1.1 * w / R, pitch: 1.1 * w };
      stage.style.setProperty('--P', Math.round(R * 1.6) + 'px');
    };
    const render = () => {
      for (let i = 0; i < N; i++) {
        const a = wrap(i - pos) * G.step * open, m = Math.abs(a);
        items[i].style.transform = `translateZ(${G.R.toFixed(1)}px) rotateY(${(-a * 57.29578).toFixed(3)}deg) translateZ(${(-G.R).toFixed(1)}px)`;
        items[i].style.opacity = m < 0.95 ? '' : Math.max(0, 1 - (m - 0.95) / 0.35).toFixed(3);
        items[i].classList.toggle('is-off', m > 1.3);
      }
      const k = ((Math.round(pos) % N) + N) % N;
      if (k === active) return;
      active = k;
      items.forEach((li, i) => li.classList.toggle('is-active', i === k));
      const c = cards[k];
      if (cap) { cap.href = c.href; capB.textContent = c.dataset.name; capS.innerHTML = c.dataset.sub + ', shop the brand ' + capTail; }
      if (count) count.textContent = String(k + 1).padStart(2, '0');
    };
    const tick = () => {
      raf = 0;
      if (!drag) { pos += (target - pos) * (RM ? 1 : 0.13); if (Math.abs(target - pos) < 0.0006) pos = target; }
      if (opening && open < 1) { open += (1 - open) * 0.07 + 0.003; if (open > 0.999) open = 1; }
      render();
      if (drag || pos !== target || (opening && open < 1)) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const go = (t) => { target = t; kick(); };
    const nearest = (i) => Math.round(pos + wrap(i - pos));
    measure(); render();
    if (!RM && 'IntersectionObserver' in W) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { opening = true; kick(); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(root);
    } else { open = 1; render(); }

    on(stage, 'pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true; drag = false; moved = 0; x0 = lx = e.clientX; lt = performance.now(); v = 0;
    });
    on(stage, 'pointermove', (e) => {
      if (!down) return;
      if (!drag) {
        if (Math.abs(e.clientX - x0) < 6) return;
        drag = true; moved = 6; p0 = pos; x0 = e.clientX; stage.classList.add('is-drag');
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* the drag still works without capture */ }
      }
      moved = Math.max(moved, 6 + Math.abs(e.clientX - x0));
      pos = p0 - (e.clientX - x0) / G.pitch;
      const now = performance.now(), dt = now - lt;
      if (dt > 0) { v = 0.75 * v + 0.25 * (-(e.clientX - lx) / G.pitch / dt); lx = e.clientX; lt = now; }
      kick();
    });
    const release = () => {
      if (!down) return;
      down = false;
      if (!drag) return;
      drag = false; stage.classList.remove('is-drag');
      const fling = performance.now() - lt > 90 ? 0 : v;   // a pointer held still before letting go throws nothing
      go(Math.round(pos + Math.max(-3, Math.min(3, fling * 260))));
    };
    on(stage, 'pointerup', release); on(stage, 'pointercancel', release); on(stage, 'lostpointercapture', release);
    on(stage, 'dragstart', (e) => e.preventDefault());
    on(stage, 'wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
      e.preventDefault();
      pos += e.deltaX / G.pitch; target = pos; kick();
      clearTimeout(wheelT); wheelT = setTimeout(() => go(Math.round(pos)), 160);
    }, { passive: false });
    cards.forEach((c, i) => {
      on(c, 'click', (e) => {
        if (e.detail && moved >= 6) { e.preventDefault(); return; }
        if (Math.abs(wrap(i - pos)) > 0.5) { e.preventDefault(); go(nearest(i)); }
      });
      on(c, 'focus', () => { if (c.matches(':focus-visible')) go(nearest(i)); });
    });
    on(root, 'keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const t = Math.round(target) + (e.key === 'ArrowRight' ? 1 : -1), k = ((t % N) + N) % N;
      go(t);
      if (stage.contains(d.activeElement)) cards[k].focus({ preventScroll: true });
    });
    on($('[data-cc-prev]', root), 'click', () => go(Math.round(target) - 1));
    on($('[data-cc-next]', root), 'click', () => go(Math.round(target) + 1));
    on(W, 'resize', () => { measure(); render(); });
  });

  // ---------------------------------------------------------------- reviews option 1: Spotlight. The bar's own animation
  // moves it on (animationend), so pausing the bar (hover, focus, off screen) pauses the change too.
  $$('[data-vspot]').forEach((root) => {
    const qs = $$('[data-vspot-q]', root), bars = $$('.vspot__bars span', root), n = $('[data-vspot-n]', root), N = qs.length;
    let k = 0;
    const show = (t) => {
      k = ((t % N) + N) % N;
      qs.forEach((q, i) => { q.classList.toggle('is-on', i === k); q.setAttribute('aria-hidden', i === k ? 'false' : 'true'); });
      bars.forEach((b, i) => { b.classList.toggle('is-done', i < k); b.classList.remove('is-on'); const bar = b.firstElementChild; bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; });
      bars[k].classList.add('is-on');
      if (n) n.textContent = String(k + 1).padStart(2, '0');
    };
    bars.forEach((b) => on(b.firstElementChild, 'animationend', () => { if (!RM) show(k + 1); }));
    on($('[data-vspot-next]', root), 'click', () => show(k + 1));
    on($('[data-vspot-prev]', root), 'click', () => show(k - 1));
    let hover = false, focus = false, seen = true;
    // off screen the bar is taken off, not held (a held animation still ticks every frame); back in view the review's
    // time starts again (smoothness pass, 21 Dec 2026)
    const sync = () => { root.classList.toggle('is-paused', hover || focus || !seen); root.classList.toggle('is-away', !seen); };
    on(root, 'mouseenter', () => { hover = true; sync(); });
    on(root, 'mouseleave', () => { hover = false; sync(); });
    on(root, 'focusin', () => { focus = true; sync(); });
    on(root, 'focusout', () => { setTimeout(() => { focus = root.contains(d.activeElement); sync(); }, 0); });
    on(root, 'keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); show(k + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); show(k - 1); } });
    let x0 = null;
    on(root, 'pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    on(root, 'pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(k + (dx < 0 ? 1 : -1)); });
    if ('IntersectionObserver' in W) new IntersectionObserver((es) => { seen = es[0].isIntersecting; sync(); }, { threshold: 0.35 }).observe(root);
    show(0);
  });

  // ---------------------------------------------------------------- reviews option 2: Scorecards. The card under the
  // pointer (or in focus) rises; the cards before it fan left, the ones after fan right. A tap keeps a card in front.
  $$('[data-vdeck]').forEach((root) => {
    const list = $('[data-vdeck-cards]', root), cards = $$('[data-vcard]', root);
    let pinned = -1;
    const front = (i) => {
      list.classList.toggle('is-fanned', i > -1);
      cards.forEach((c, j) => { c.classList.toggle('is-on', j === i); c.classList.toggle('is-left', i > -1 && j < i); c.classList.toggle('is-right', i > -1 && j > i); });
    };
    cards.forEach((c, i) => {
      if (FINE) on(c, 'mouseenter', () => front(i));
      on(c, 'focus', () => front(i));
      on(c, 'click', () => { pinned = pinned === i ? -1 : i; front(pinned); });
      on(c, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinned = pinned === i ? -1 : i; front(pinned); } });
    });
    if (FINE) on(list, 'mouseleave', () => front(pinned));
    on(list, 'focusout', () => { setTimeout(() => { if (!list.contains(d.activeElement)) front(pinned); }, 0); });
  });

  // ---------------------------------------------------------------- reviews option 3: The board. A split-flap display:
  // tiles sized to the width, each review word-wrapped and centred; every tile flips through a few letters before it
  // settles, in a cascade from the top left. The active row's bar moves the board on; it starts when first seen.
  $$('[data-vboard]').forEach((root) => {
    let quotes = [];
    try { quotes = JSON.parse(root.dataset.quotes || '[]'); } catch (e) { return; }
    const grid = $('[data-vboard-grid]', root), rows = $$('[data-vboard-row]', root), live = $('[data-vboard-live]', root), num = $('[data-vboard-n]', root);
    if (!quotes.length || !grid) return;
    const CH = 'ABCDEFGHIJKLMNOPRSTUVWY0123456789';
    let cols = 0, nrows = 0, cells = [], k = 0, started = false, run = 0;
    const wrapLines = (text, c) => {
      const lines = []; let line = '';
      text.toUpperCase().split(/\s+/).forEach((w) => { const t = line ? line + ' ' + w : w; if (t.length <= c) line = t; else { if (line) lines.push(line); line = w.slice(0, c); } });
      if (line) lines.push(line);
      return lines;
    };
    const layout = () => {
      const small = W.matchMedia('(max-width: 56.25em)').matches, tw = small ? 20 : 34, gap = small ? 2 : 3;
      const c = Math.max(10, Math.floor((grid.clientWidth + gap) / (tw + gap)));
      const r = Math.max(...quotes.map((q) => wrapLines(q, c).length));
      if (c === cols && r === nrows && cells.length) return false;
      cols = c; nrows = r;
      grid.style.setProperty('--cols', c); grid.style.setProperty('--rows', r);
      grid.textContent = ''; cells = [];
      for (let i = 0; i < c * r; i++) { const s = d.createElement('span'); s.className = 'sf is-blank'; s.textContent = ' '; grid.appendChild(s); cells.push(s); }
      grid.setAttribute('aria-hidden', 'true');
      return true;
    };
    const target = (q) => {
      const lines = wrapLines(q, cols), out = new Array(cols * nrows).fill(' '), top = Math.floor((nrows - lines.length) / 2);
      lines.forEach((line, li) => { const left = Math.floor((cols - line.length) / 2); Array.from(line).forEach((ch, ci) => { out[(top + li) * cols + left + ci] = ch; }); });
      return out;
    };
    const setCell = (s, ch) => { s.textContent = ch; s.classList.toggle('is-blank', ch === ' '); };
    const flipTo = (q, instant) => {
      const t = target(q), my = ++run;
      cells.forEach((s, i) => {
        const want = t[i];
        if (s.textContent === want) return;
        if (instant || RM) { setCell(s, want); return; }
        const steps = 2 + Math.floor(Math.random() * 3);
        let n = 0;
        setTimeout(function tick() {
          if (my !== run) return;
          s.classList.remove('is-flip'); void s.offsetWidth; s.classList.add('is-flip');
          if (n++ < steps) { setCell(s, CH[Math.floor(Math.random() * CH.length)]); setTimeout(tick, 60); } else setCell(s, want);
        }, (i % cols) * 20 + Math.floor(i / cols) * 70);
      });
    };
    const show = (i, user) => {
      k = ((i % quotes.length) + quotes.length) % quotes.length;
      rows.forEach((r, j) => { r.classList.toggle('is-on', j === k); r.setAttribute('aria-pressed', j === k ? 'true' : 'false'); const bar = $('.vboard__prog i', r); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; });
      if (num) num.textContent = String(k + 1).padStart(2, '0');
      if (live) { live.setAttribute('aria-live', user ? 'polite' : 'off'); live.textContent = quotes[k]; }
      flipTo(quotes[k]);
    };
    rows.forEach((r, j) => {
      on(r, 'click', () => show(j, true));
      on($('.vboard__prog i', r), 'animationend', () => { if (!RM && r.classList.contains('is-on')) show(k + 1); });
    });
    let hover = false, focus = false, seen = false;
    const sync = () => root.classList.toggle('is-paused', hover || focus || !seen);
    on(root, 'mouseenter', () => { hover = true; sync(); });
    on(root, 'mouseleave', () => { hover = false; sync(); });
    on(root, 'focusin', () => { focus = true; sync(); });
    on(root, 'focusout', () => { setTimeout(() => { focus = root.contains(d.activeElement); sync(); }, 0); });
    const start = () => { if (started) return; started = true; layout(); show(0); };
    if ('IntersectionObserver' in W) new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) start(); sync(); }, { threshold: 0.3 }).observe(root);
    else { seen = true; start(); }
    let rt = 0;
    on(W, 'resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (started && layout()) flipTo(quotes[k], true); }, 150); });
  });

  // ---------------------------------------------------------------- reviews option 4: Scroll story. While the section is
  // pinned, scroll progress lights the words in order; the reviewer whose words are lighting comes forward.
  $$('[data-vstory]').forEach((root) => {
    const words = $$('.w', root), qs = $$('[data-vstory-q]', root), who = $$('[data-vstory-who]', root);
    if (RM) { words.forEach((w) => w.classList.add('is-lit')); who.forEach((x) => x.classList.add('is-on')); return; }
    const ends = []; qs.reduce((sum, q) => { const t = sum + $$('.w', q).length; ends.push(t); return t; }, 0);
    const total = words.length;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = root.getBoundingClientRect(), range = Math.max(1, root.offsetHeight - W.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / range));
      root.style.setProperty('--p', p.toFixed(4));
      const lit = Math.round(Math.min(1, p / 0.88) * total);
      words.forEach((w, i) => { w.classList.toggle('is-lit', i < lit); w.classList.toggle('is-last', i === lit - 1 && lit < total); });
      let cur = -1;
      ends.forEach((e, i) => { if (lit > (i ? ends[i - 1] : 0)) cur = i; });
      who.forEach((x, i) => { x.classList.toggle('is-on', i === cur); x.classList.toggle('is-done', i < cur); });
    };
    on(W, 'scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    on(W, 'resize', update);
    update();
  });

  // ---------------------------------------------------------------- the hover lab (/options/hover/, 18 Dec 2026)
  // The switch dresses the whole page in one hover style: html[data-hv] = 1 Sweep, 2 Kinetic, 3 Court lines (none =
  // the site as it is), kept in the address (#sweep, #kinetic, #court) so a link opens on one. It wraps labels for the
  // rolling text (the copy hidden from screen readers), and runs Kinetic's pointer work only while Kinetic is on, on a
  // real pointer, with motion allowed.
  const hvSwitch = $('[data-hvswitch]');
  if (hvSwitch) {
    const names = ['current', 'sweep', 'kinetic', 'court'];
    let notes = []; try { notes = JSON.parse(hvSwitch.dataset.notes || '[]'); } catch (e) { notes = []; }
    const note = $('[data-hvnote]', hvSwitch);
    const set = (n, keep) => {
      n = Math.max(0, Math.min(3, n | 0));
      if (n) root.dataset.hv = String(n); else delete root.dataset.hv;
      $$('button[data-n]', hvSwitch).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
      if (note && notes[n]) note.textContent = notes[n];
      if (keep) history.replaceState(null, '', n ? '#' + names[n] : location.pathname + location.search);
    };
    $$('button[data-n]', hvSwitch).forEach((b) => on(b, 'click', () => set(Number(b.dataset.n), true)));
    set(Math.max(0, names.indexOf(location.hash.slice(1))), false);
    $$('.btn > span:first-child, .link, .nav__btn, .nav__link, .chip').forEach((el) => {
      const t = Array.from(el.childNodes).find((c) => c.nodeType === 3 && c.textContent.trim());
      if (!t) return;
      const s = d.createElement('span'), a = d.createElement('span');
      s.className = 'hv-r'; a.textContent = t.textContent.trim();
      const b = a.cloneNode(true); b.setAttribute('aria-hidden', 'true');
      s.append(a, b);
      const lead = t.textContent.match(/^\s*/)[0], trail = t.textContent.match(/\s*$/)[0];
      t.replaceWith(...[lead ? d.createTextNode(lead) : null, s, trail ? d.createTextNode(trail) : null].filter(Boolean));
    });
    const HOVER = W.matchMedia('(hover: hover) and (pointer: fine)');
    const live = () => root.dataset.hv === '2' && HOVER.matches && !RM;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    $$('.btn, .chip, .hdr__ic').forEach((el) => {
      on(el, 'pointermove', (e) => {
        if (!live()) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--hmx', clamp((e.clientX - r.left - r.width / 2) * 0.25, 8).toFixed(1) + 'px');
        el.style.setProperty('--hmy', clamp((e.clientY - r.top - r.height / 2) * 0.35, 5).toFixed(1) + 'px');
        el.classList.add('is-mag');
      });
      on(el, 'pointerleave', () => { el.style.removeProperty('--hmx'); el.style.removeProperty('--hmy'); el.classList.remove('is-mag'); });
    });
    const TILT = ['--hrx', '--hry', '--hgx', '--hgy', '--hpx', '--hpy'];
    $$('.card__media, .sport__pic, .post__pic, .mega__feat').forEach((el) => {
      on(el, 'pointermove', (e) => {
        if (!live()) return;
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--hry', ((x - 0.5) * 12).toFixed(2) + 'deg');
        el.style.setProperty('--hrx', ((0.5 - y) * 12).toFixed(2) + 'deg');
        el.style.setProperty('--hgx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--hgy', (y * 100).toFixed(1) + '%');
        el.style.setProperty('--hpx', ((x - 0.5) * -10).toFixed(1) + 'px');
        el.style.setProperty('--hpy', ((y - 0.5) * -10).toFixed(1) + 'px');
        el.classList.add('is-tilt');
      });
      on(el, 'pointerleave', () => { TILT.forEach((p) => el.style.removeProperty(p)); el.classList.remove('is-tilt'); });
    });
  }

  // ---------------------------------------------------------------- the promo reel as a concave ring (21 Dec 2026)
  // The owner: "use the concave carousel loop (like this) to this section", the Shop by brand ring above. From 64em up
  // the slides stand on the inside of a cylinder (out to its centre, turn, back by the radius), so the slide in front
  // sits flat and its neighbours turn in at the sides and come forward (styles/promos.css .is-ring). It loops round
  // for ever. The capsule fills and the ring turns on by itself until the visitor takes over (a dot, an arrow button,
  // an arrow key, a drag or a sideways wheel); a side slide clicked or tabbed into comes round to the front. Pointing
  // at it, focusing in it, another tab or scrolling it away holds the capsule. It fans open the first time it is seen;
  // under reduced motion it never moves by itself and turns without easing. Returns false where the ring is not used
  // (narrower screens keep the sideways reel below).
  const ringReel = (reel, track, S) => {
    const N = S.length;
    if (N < 3 || !W.matchMedia('(min-width: 64em)').matches) return false;
    const bars = $$('.reel__bars button', reel), num = $('[data-reel-n]', reel), play = $('[data-reel-play]', reel);
    reel.classList.add('is-ring');
    const wrap = (x) => x - N * Math.round(x / N);
    let pos = 0, target = 0, open = RM ? 1 : 0.3, opening = RM, active = -1, raf = 0, G = { R: 2000, step: 0.5, pitch: 1000 };
    let down = false, drag = false, x0 = 0, p0 = 0, moved = 0, lx = 0, lt = 0, v = 0, wheelT = 0;
    const mark = (k) => {
      S.forEach((s, i) => { s.classList.toggle('is-front', i === k); s.classList.toggle('is-on', i === k); });
      bars.forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (num) num.textContent = String(k + 1).padStart(2, '0');
    };
    // every slide as tall as the tallest; the stage holds it, a strip of reflection under it, and fades that strip out.
    // The strip mirrors only the slide's last 8%, which lies inside its padding, so no button is mirrored.
    const measure = () => {
      S.forEach((s) => { s.style.height = ''; });
      const w = S[0].offsetWidth || 900, h = Math.max(...S.map((s) => s.offsetHeight)), top = 12, H = top + h + 6 + Math.round(h * 0.09);
      S.forEach((s) => { s.style.height = h + 'px'; });
      const R = w * 2.2;
      G = { R, step: (w + 36) / R, pitch: w + 36 };
      track.style.setProperty('--P', Math.round(R * 1.6) + 'px');
      track.style.setProperty('--rh', H + 'px');
      track.style.setProperty('--mk', ((top + h) / H * 100).toFixed(1) + '%');
    };
    const render = () => {
      for (let i = 0; i < N; i++) {
        const a = wrap(i - pos) * G.step * open, m = Math.abs(a);
        S[i].style.transform = `translateZ(${G.R.toFixed(1)}px) rotateY(${(-a * 57.29578).toFixed(3)}deg) translateZ(${(-G.R).toFixed(1)}px)`;
        // the front slide over its neighbours while the ring fans open. Only the order matters, so the stacking is set in
        // a few steps and written only when it changes: a new z-index every frame made the browser rebuild its layers
        // on every frame of a turn (smoothness pass, 21 Dec 2026)
        const z = String(100 - Math.round(m * 6));
        if (S[i]._z !== z) { S[i]._z = z; S[i].style.zIndex = z; }
        S[i].classList.toggle('is-off', m > G.step * 1.55);
        // only the slide in front is in colour (the owner, 21 Dec 2026): the colour drains as a slide turns away and
        // comes back as it turns to the front, drag included; the front slide itself carries no filter at all
        const g = Math.min(1, m / G.step), f = g > 0.002 ? `grayscale(${g.toFixed(2)})` : '';
        if (S[i]._f !== f) { S[i]._f = f; S[i].style.filter = f; }
      }
      const k = ((Math.round(pos) % N) + N) % N;
      if (k !== active) { active = k; mark(k); }
    };
    const tick = () => {
      raf = 0;
      if (!drag) { pos += (target - pos) * (RM ? 1 : 0.11); if (Math.abs(target - pos) < 0.0006) pos = target; }
      if (opening && open < 1) { open += (1 - open) * 0.07 + 0.003; if (open > 0.999) open = 1; }
      render();
      if (drag || pos !== target || (opening && open < 1)) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const go = (t) => { target = t; kick(); };
    const nearest = (i) => Math.round(pos + wrap(i - pos));
    measure(); render();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { measure(); render(); });
    on(W, 'resize', () => { measure(); render(); });

    const setPlay = (running) => {
      reel.classList.toggle('is-auto', running);
      if (play) { play.setAttribute('aria-pressed', String(!running)); play.setAttribute('aria-label', running ? 'Pause the slides' : 'Play the slides'); }
    };
    const takeover = () => { if (reel.classList.contains('is-auto')) setPlay(false); };
    setPlay(!RM);
    bars.forEach((b, k) => {
      on(b, 'click', () => { takeover(); go(nearest(k)); });
      on($('i', b), 'animationend', () => { if (reel.classList.contains('is-auto') && k === active) go(Math.round(target) + 1); });
    });
    on($('[data-reel-prev]', reel), 'click', () => { takeover(); go(Math.round(target) - 1); });
    on($('[data-reel-next]', reel), 'click', () => { takeover(); go(Math.round(target) + 1); });
    on(play, 'click', () => setPlay(!reel.classList.contains('is-auto')));
    on(track, 'keydown', (e) => {
      if (e.target !== track || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault(); takeover(); go(Math.round(target) + (e.key === 'ArrowRight' ? 1 : -1));
    });
    // dragging turns the ring under the pointer, and a flick carries it on a slide or two
    on(track, 'pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true; drag = false; moved = 0; x0 = lx = e.clientX; lt = performance.now(); v = 0;
    });
    on(track, 'pointermove', (e) => {
      if (!down) return;
      if (!drag) {
        if (Math.abs(e.clientX - x0) < 6) return;
        drag = true; moved = 6; p0 = pos; x0 = e.clientX; track.classList.add('is-drag'); takeover();
        try { track.setPointerCapture(e.pointerId); } catch (err) { /* the drag still works without capture */ }
      }
      moved = Math.max(moved, 6 + Math.abs(e.clientX - x0));
      pos = p0 - (e.clientX - x0) / G.pitch;
      const now = performance.now(), dt = now - lt;
      if (dt > 0) { v = 0.75 * v + 0.25 * (-(e.clientX - lx) / G.pitch / dt); lx = e.clientX; lt = now; }
      kick();
    });
    const release = () => {
      if (!down) return;
      down = false;
      if (!drag) return;
      drag = false; track.classList.remove('is-drag');
      const fling = performance.now() - lt > 90 ? 0 : v;   // a pointer held still before letting go throws nothing
      let t = Math.round(pos + Math.max(-2, Math.min(2, fling * 260)));
      // a slide is wide, so a short deliberate push (past an eighth of one) still turns the ring by one in its direction
      const d0 = pos - p0;
      if (t === Math.round(p0) && Math.abs(d0) > 1 / 8) t = Math.round(p0) + Math.sign(d0);
      go(t);
    };
    on(track, 'pointerup', release); on(track, 'pointercancel', release); on(track, 'lostpointercapture', release);
    on(track, 'dragstart', (e) => e.preventDefault());
    on(track, 'wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
      e.preventDefault(); takeover();
      pos += e.deltaX / G.pitch; target = pos; kick();
      clearTimeout(wheelT); wheelT = setTimeout(() => go(Math.round(pos)), 160);
    }, { passive: false });
    // a side slide comes round to the front instead of opening its link; the front slide's links work as ever
    S.forEach((s, i) => {
      on(s, 'click', (e) => {
        if (e.detail && moved >= 6) { e.preventDefault(); return; }
        if (i !== active) { e.preventDefault(); takeover(); go(nearest(i)); }
      });
      on(s, 'focusin', () => { if (i !== active) go(nearest(i)); });
    });
    // what holds the capsule (it carries on from where it was when the hold ends); the ring fans open when first seen
    const held = new Set();
    const hold = (k, on2) => { if (on2) held.add(k); else held.delete(k); reel.classList.toggle('is-held', held.size > 0); };
    on(track, 'pointerenter', (e) => { if (e.pointerType === 'mouse') hold('hover', true); });
    on(track, 'pointerleave', () => hold('hover', false));
    on(track, 'focusin', () => hold('focus', true));
    on(track, 'focusout', (e) => { if (!track.contains(e.relatedTarget)) hold('focus', false); });
    on(d, 'visibilitychange', () => hold('tab', d.hidden));
    if ('IntersectionObserver' in W) {
      new IntersectionObserver((en) => {
        hold('view', !en[0].isIntersecting);
        // away, the capsule's fill is taken off rather than held (a held animation still ticks every frame); back in
        // view it starts its slide's time again (smoothness pass, 21 Dec 2026)
        reel.classList.toggle('is-away', !en[0].isIntersecting);
        if (en[0].isIntersecting && !opening) { opening = true; kick(); }
      }, { threshold: 0.35 }).observe(track);
    } else { open = 1; render(); }
    return true;
  };

  // ---------------------------------------------------------------- the promo reel (home, 18 Dec 2026)
  // A sideways track of slides that snaps (below 64em; above it the ring takes over, see ringReel). The indicator shows
  // where you are (a capsule since 21 Dec 2026; the markup and timing are the same as the bars it replaced); while the
  // reel is in view the current bar
  // fills and the next slide comes in when it is full. Pointing at the slides or focusing inside them holds the bar;
  // the first sideways swipe, drag, arrow or bar click hands control to the visitor, and it stops moving on its own.
  // The pause button stops and restarts it. With reduced motion it never moves on its own.
  // It loops (the owner, 18 Dec 2026): a copy of the whole set goes on each side, hidden from screen readers and out of
  // the tab order, and once the reel comes to rest on a copy it jumps, with nothing to see, to the same slide in the
  // real set. So the reel can run on in either direction, and the first slide has a neighbour peeking on its left.
  $$('[data-reel]').forEach((reel) => {
    const track = $('[data-reel-track]', reel), real = track ? $$('.pslide', track) : [];
    if (!real.length) return;
    if (ringReel(reel, track, real)) return;
    reel.classList.add('is-live');   // the peeking slides turn black and white only while this controller runs (promos.css)
    const n = real.length;
    if (n > 1) {
      const copy = (s) => {
        const c = s.cloneNode(true);
        c.classList.remove('is-on', 'is-quiet');
        ['role', 'aria-roledescription', 'aria-label'].forEach((a) => c.removeAttribute(a));
        c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', ''); c.dataset.copy = '';
        return c;
      };
      track.prepend(...real.map(copy));
      track.append(...real.map(copy));
    }
    const all = $$('.pslide', track), first = n > 1 ? n : 0;
    const bars = $$('.reel__bars button', reel), num = $('[data-reel-n]', reel), play = $('[data-reel-play]', reel);
    let cur = first, raf = 0, lock = 0, rest = 0;
    const mark = (p, quiet) => {
      if (p === cur && all[p].classList.contains('is-on') && !quiet) return;
      all.forEach((s, k) => { if (k !== p) s.classList.remove('is-on', 'is-quiet'); });
      all[p].classList.toggle('is-quiet', !!quiet);
      all[p].classList.add('is-on');
      cur = p;
      const r = p % n;
      bars.forEach((b, k) => { if (k === r) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (num) num.textContent = String(r + 1).padStart(2, '0');
    };
    // the slide in view is the one whose middle is nearest the middle of the track (slides snap to the centre)
    const mid = (s) => s.offsetLeft + s.offsetWidth / 2;
    const nearest = () => {
      const x = track.scrollLeft + track.clientWidth / 2; let best = 0, gap = Infinity;
      all.forEach((s, k) => { const g = Math.abs(mid(s) - x); if (g < gap) { gap = g; best = k; } });
      return best;
    };
    const go = (p) => {
      p = Math.max(0, Math.min(all.length - 1, p));
      lock = Date.now() + 900;
      track.scrollTo({ left: mid(all[p]) - track.clientWidth / 2, behavior: RM ? 'auto' : 'smooth' });
      mark(p);
    };
    // of the places a slide sits (copy before, real, copy after), the one nearest where the reel is now
    const near = (r) => [r, n + r, 2 * n + r].filter((p) => p < all.length).sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur))[0];
    // at rest on a copy: jump to the same slide in the real set, quietly (no entrance animation replays)
    const settle = () => {
      const p = nearest();
      if (n > 1 && (p < n || p >= 2 * n)) {
        const q = n + (p % n);
        track.scrollLeft += mid(all[q]) - mid(all[p]);
        mark(q, true);
      } else if (Date.now() > lock) mark(p);
    };
    track.scrollLeft = mid(all[first]) - track.clientWidth / 2;
    on(W, 'resize', () => { track.scrollLeft = mid(all[cur]) - track.clientWidth / 2; });
    on(track, 'scroll', () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (Date.now() > lock) mark(nearest()); });
      clearTimeout(rest); rest = setTimeout(settle, 160);
    }, { passive: true });
    const setPlay = (running) => {
      reel.classList.toggle('is-auto', running);
      if (play) { play.setAttribute('aria-pressed', String(!running)); play.setAttribute('aria-label', running ? 'Pause the slides' : 'Play the slides'); }
    };
    const takeover = () => { if (reel.classList.contains('is-auto')) setPlay(false); };
    setPlay(!RM);
    bars.forEach((b, k) => {
      on(b, 'click', () => { takeover(); go(near(k)); });
      on($('i', b), 'animationend', () => { if (reel.classList.contains('is-auto') && k === cur % n) go(cur + 1); });
    });
    on($('[data-reel-prev]', reel), 'click', () => { takeover(); go(cur - 1); });
    on($('[data-reel-next]', reel), 'click', () => { takeover(); go(cur + 1); });
    on(play, 'click', () => setPlay(!reel.classList.contains('is-auto')));
    on(track, 'keydown', (e) => {
      if (e.target !== track || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault(); takeover(); go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    });
    on(track, 'pointerdown', takeover);
    on(track, 'touchstart', takeover, { passive: true });
    on(track, 'wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) takeover(); }, { passive: true });
    // what holds the bar (it carries on from where it was when the hold ends)
    const held = new Set();
    const hold = (k, v) => { if (v) held.add(k); else held.delete(k); reel.classList.toggle('is-held', held.size > 0); };
    on(track, 'pointerenter', (e) => { if (e.pointerType === 'mouse') hold('hover', true); });
    on(track, 'pointerleave', () => hold('hover', false));
    on(track, 'focusin', () => hold('focus', true));
    on(track, 'focusout', (e) => { if (!track.contains(e.relatedTarget)) hold('focus', false); });
    on(d, 'visibilitychange', () => hold('tab', d.hidden));
    if ('IntersectionObserver' in W) new IntersectionObserver((en) => { hold('view', !en[0].isIntersecting); reel.classList.toggle('is-away', !en[0].isIntersecting); }, { threshold: 0.35 }).observe(track);
  });
})(window, document);
