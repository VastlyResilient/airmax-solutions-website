/* AirMax Solutions: shared behaviour for every page (variation G, from the Arpeggio reference).
   - header wordmark (docked; home.js lets it start giant), blur strip, menu, cursor
   - Lenis smooth scroll on desktop (assets/lenis.js), never on phones or with Reduce Motion
   - one scroll-linked engine that runs only while something moves: inner page heads, pinned statements,
     sticky full-screen cards, the white dot bloom and the cinematic frames' drift. home.js adds its own parts with AMX.hook().
   - reveals (once), word split, the HVAC icons (draw on + one gesture), "in-page Call and Book" handover.
   Nothing here loops: when the page is still, no frame is requested. */
(() => {
  const d = document, root = d.documentElement, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const phoneMQ = matchMedia('(max-width: 809.98px)');
  let phone = phoneMQ.matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const isHome = d.body.classList.contains('home');
  const hooks = [], measures = [];
  const AMX = window.AMX = { phone: () => phone, reduce, fine, clamp, hook: f => hooks.push(f), onMeasure: f => measures.push(f), kick: () => kick(), lenis: null };

  /* ---------- arrival: inner page heads settle, once ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));

  /* ---------- plus marks ---------- */
  $$('.plusbars').forEach(pb => { if (pb.children.length) return; const n = phone ? 3 : 4;
    for (let i = 0; i < n; i++) { const b = d.createElement('div'); b.className = 'plusbar'; b.innerHTML = '<i class="plus"></i>'.repeat(4); pb.appendChild(b); } });

  const absBox = el => { let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { l: x, t: y, r: x + el.offsetWidth, b: y + el.offsetHeight }; };
  function clearMarks() {
    $$('.plusbars').forEach(pb => {
      const hero = pb.parentElement, lines = [];
      hero.querySelectorAll('h1, p, .crumb').forEach(el => {
        if (pb.contains(el) || !el.offsetWidth) return;
        const er = el.getBoundingClientRect(), ab = absBox(el), dx = er.left - ab.l, dy = er.top - ab.t;   // dx/dy = scroll + any transform now
        const rg = d.createRange(); rg.selectNodeContents(el);
        for (const q of rg.getClientRects()) if (q.width > 1) lines.push({ l: q.left - dx, t: q.top - dy, r: q.right - dx, b: q.bottom - dy });
      });
      pb.querySelectorAll('.plus').forEach(m => { const k = absBox(m), pad = 6;
        m.style.visibility = lines.some(q => k.l < q.r + pad && k.r > q.l - pad && k.t < q.b + pad && k.b > q.t - pad) ? 'hidden' : ''; });
    });
  }

  /* ---------- word split for headings (Framer word tokenization) ---------- */
  $$('.split').forEach(h => {
    if (h.querySelector('.w')) return;
    h.innerHTML = h.innerHTML.trim().split(/(<br>)|\s+/).filter(Boolean).map((w, i) => w === '<br>' ? w : `<span class="w" style="transition-delay:${Math.min(i * .03, .45).toFixed(2)}s">${w}</span>`).join(' ').replace(/ <br> /g, '<br>');
  });

  /* ---------- wordmark: SVG text fitted tightly to its glyphs ---------- */
  let AR = 3.3;
  function fitWordmark(svg) {
    if (!svg) return; const t = svg.querySelector('text');
    let bb; try { bb = t.getBBox(); } catch (e) { return; }
    if (!bb.width) return;
    const c = d.createElement('canvas').getContext('2d'); c.font = '800 1000px Inter';
    const m = c.measureText('AirMax');
    const asc = m.actualBoundingBoxAscent || 727, desc = Math.max(0, m.actualBoundingBoxDescent || 0);
    const w = bb.width - 20;
    svg.setAttribute('viewBox', `${bb.x} ${-asc} ${w} ${asc + desc}`);
    return w / (asc + desc);
  }
  const logo = $('#logo'), strip = $('#blurstrip');
  let minimized = true;
  const springEase = (bounce, dur) => {   // spring -> CSS linear() easing (as G's opener)
    const z = Math.max(.05, 1 - bounce), w = z >= 1 ? 9.2 / dur : 6.9 / (z * dur), k = w * w, c = 2 * z * w;
    let x = 0, v = 0, t = 0; const dt = 1 / 240, pts = [];
    while (t < 6) { const a = -k * (x - 1) - c * v; v += a * dt; x += v * dt; t += dt; pts.push([t, x]); if (t > .1 && Math.abs(x - 1) < .0008 && Math.abs(v) < .01) break; }
    const T = pts[pts.length - 1][0];
    if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) return { duration: T * 1000, easing: 'cubic-bezier(.16,1,.3,1)' };
    const st = Math.max(1, Math.floor(pts.length / 60)), s = ['0'];
    for (let i = st; i < pts.length; i += st) s.push(`${pts[i][1].toFixed(4)} ${(pts[i][0] / T * 100).toFixed(2)}%`);
    s.push('1 100%'); return { duration: T * 1000, easing: `linear(${s.join(',')})` };
  };
  AMX.spring = springEase;
  const logoSp = springEase(phone ? 0 : .1, phone ? .6 : 1);
  function logoRect(min) {
    const vw = innerWidth, vh = innerHeight;
    if (min) return phone ? { l: 20, t: 19, w: 104 } : { l: vw / 2 - 59, t: 20, w: 118 };
    const w = phone ? vw - 20 : vw - 80, h = w / AR;
    return { l: phone ? 10 : 40, t: Math.max(vh, 560) - (phone ? 70 : 34) - h, w };
  }
  function setLogo(min, animate) {
    if (!logo) return;
    const a = logoRect(minimized), b = logoRect(min); minimized = min;
    Object.assign(logo.style, { left: b.l + 'px', top: b.t + 'px', width: b.w + 'px' });
    logo.classList.toggle('min', min);
    if (strip) strip.classList.toggle('on', min);
    if (animate && !reduce) logo.animate([{ transform: `translate(${a.l - b.l}px,${a.t - b.t}px) scale(${a.w / b.w})` }, { transform: 'none' }], { duration: logoSp.duration, easing: logoSp.easing });
  }
  AMX.setLogo = setLogo; AMX.isMin = () => minimized;
  function fitAll() {
    const a = fitWordmark($('#wm')); if (a) AR = a;
    fitWordmark($('#fwm'));
    setLogo(minimized, false);
    $$('.bloom .fit').forEach(h => { h.style.fontSize = '100px'; const w = h.scrollWidth || 1; h.style.fontSize = (100 * (innerWidth - (phone ? 24 : 80)) / w).toFixed(2) + 'px'; });
  }
  if (!isHome) setLogo(true, false);

  /* ---------- smooth scroll: Lenis duration 1.2, desktop only (as the reference) ---------- */
  let lenis = null;
  if (!phone && !reduce && window.Lenis) { lenis = new Lenis({ duration: 1.2, smoothWheel: true }); AMX.lenis = window.__lenis = lenis; }
  const Y = () => lenis ? lenis.scroll : scrollY;

  /* ---------- menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); menu.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2 && id !== '#') return;
    const el = id === '#top' || id === '#' ? d.body : $(id);
    if (lenis && el) { e.preventDefault(); lenis.scrollTo(id === '#top' || id === '#' ? 0 : el, { duration: 1.6 }); kick(); }
  }));

  /* ---------- cursor ---------- */
  const cur = $('#cursor');
  let mx = -100, my = -100, cx = mx, cy = my;
  if (fine && cur) addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!cur.classList.contains('on')) { cx = mx; cy = my; cur.classList.add('on'); } kick(); }, { passive: true });

  /* ---------- components measured each frame while scrolling ---------- */
  const heroes = $$('.ihero').map(h => ({ h, m: $('.ih-media', h) }));
  const pins = $$('.pin').map(p => ({ p, t: $('.pin-t', p), f: $('.pin-frame .in', p), imgs: $$('.pin-frame img', p) , s: .75, w: 0 }));   // s: the scale on screen now (CSS starts at .75)
  // the statement grows while pinned, but never past the screen edges: its widest scale is capped to fit
  const pinFit = () => pins.forEach(o => { if (!o.t) return; const rg = d.createRange(); rg.selectNodeContents(o.t); o.w = rg.getBoundingClientRect().width / (o.s || 1); });
  const cards = $$('.card').map(c => ({ c, bg: $('.bg', c), img: $('.bg img', c) }));   // icon-only cards (no .bg) still get the VIEW cursor, just no zoom
  const blooms = $$('.bloom').map(b => ({ b, dot: $('.dot', b), kids: $$('.bh,.bp', b) }));
  const live = new Set();
  const cineIO = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? live.add(e.target) : live.delete(e.target); e.target.classList.toggle('live', e.isIntersecting); }); kick(); });
  $$('.cine-f').forEach(f => cineIO.observe(f));

  let prev = '';
  function update() {
    const y = Y(), vh = innerHeight;
    for (const { h, m } of heroes) {
      const r = h.getBoundingClientRect(); if (r.bottom < 0) continue;
      const p = clamp(-r.top / vh);
      if (phone || reduce) m.style.transform = reduce ? '' : `scale(${1 + .2 * p})`;
      else { m.style.transform = `scale(${1 - .3 * p})`; m.style.opacity = 1 - .9 * p; }
    }
    for (const { p, t, f, imgs } of pins) {
      const r = p.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
      const k = clamp(-r.top / Math.max(1, r.height - vh));
      const left = p.classList.contains('left');
      if (t && !reduce) { const pin = pins.find(o => o.p === p); if (!pin.w) pinFit();
        const cap = pin.w ? (innerWidth - (phone ? 24 : 80)) / pin.w : 9; pin.s = Math.min(.75 + (phone ? .45 : .7) * k, Math.max(.75, cap));
        t.style.transform = (left ? 'translate(0,-50%)' : 'translate(-50%,-50%)') + ` scale(${pin.s})`; }
      if (f && !reduce) f.style.transform = `scale(${1 - .38 * k})`;
      if (imgs.length > 1) { const n = Math.min(imgs.length - 1, Math.floor(k * imgs.length)); imgs.forEach((im, i) => im.style.opacity = i === n ? 1 : 0); }
    }
    let overCard = false;
    for (const { c, bg, img } of cards) {
      const r = c.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) continue;
      if (bg && img && !reduce && !bg.classList.contains('contain')) { const br = bg.getBoundingClientRect(), p = clamp((vh - br.top) / br.height); img.style.transform = `scale(${(phone ? 1.3 : 1.4) - (phone ? .3 : .4) * p})`; }
      if (my >= r.top && my <= r.bottom && mx >= 0 && c.matches('a')) overCard = true;
    }
    for (const { b, dot, kids } of blooms) {
      const r = b.getBoundingClientRect(); if (r.top > vh + 400 || r.bottom < -200) continue;
      // the white completes when the giant line is in the upper part of the screen, so there is only a short beat of plain white above it
      // (G completed it with the line at the screen's foot, which left a screen of empty white on phones)
      const dp = reduce ? 1 : phone ? clamp((vh * .36 - (r.top + 23)) / 90) : clamp((vh * .34 - (r.top + 23)) / 24);
      dot.style.transform = `scale(${9 * dp})`;
      kids.forEach(el => el.style.transform = `scale(${.2 + .8 * dp})`);
      b.classList.toggle('bloomed', dp >= 1);
    }
    if (!reduce) for (const f of live) { const r = f.getBoundingClientRect(); const p = clamp((vh - r.top) / (vh + r.height));
      f.firstElementChild.style.transform = `translateY(${((p - .5) * r.height * .1).toFixed(1)}px)`; }
    let busy = false;
    for (const f of hooks) if (f(y, vh)) busy = true;
    if (window.__icReset) window.__icReset(vh);
    if (fine && cur) { cx += (mx - cx) * .35; cy += (my - cy) * .35; cur.style.transform = `translate(${cx}px,${cy}px)`; cur.classList.toggle('visit', overCard);
      if (Math.abs(mx - cx) > .3 || Math.abs(my - cy) > .3) busy = true; }
    const sig = y.toFixed(1) + '|' + innerWidth + '|' + innerHeight;
    const changed = sig !== prev; prev = sig;
    return busy || changed;
  }
  let running = false, idle = 0;
  function tick(t) {
    if (lenis) lenis.raf(t);
    const busy = update() || (lenis && lenis.isScrolling);
    stripTone();
    idle = busy ? 0 : idle + 1;
    if (idle < 20) requestAnimationFrame(tick); else running = false;
  }
  const SKIP = '.hdr, #logo, #blurstrip, #menu, #cursor, .assist, #shutter';
  let stripLight = null;
  function stripTone() {
    if (!strip) return;
    // the first painted thing under the header, top to bottom of the stack: a photo keeps the dark scrim, a light fill switches to white
    let light = false;
    // the white dot is pointer-events:none, so hit-testing cannot see it: check its circle directly
    const px = innerWidth / 2, py = 24;
    const onDot = blooms.some(({ dot }) => { if (!dot || reduce) return false; const q = dot.getBoundingClientRect(); if (q.width < 2) return false;
      const rx = q.width / 2, cx = q.left + rx, cy = q.top + q.height / 2; return (px - cx) ** 2 + (py - cy) ** 2 <= rx * rx; });
    if (onDot) { if (stripLight !== true) { stripLight = true; strip.classList.add('light'); } return; }
    for (const e of d.elementsFromPoint(px, py)) {
      if (e.closest(SKIP) || e === d.documentElement || e === d.body) continue;
      if (e.tagName === 'IMG' || e.tagName === 'PICTURE' || e.tagName === 'VIDEO') break;
      const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      if (c && (c.length < 4 || +c[3] > .5)) { light = (+c[0] * .3 + +c[1] * .59 + +c[2] * .11) > 170; break; }
    }
    if (light !== stripLight) { stripLight = light; strip.classList.toggle('light', light); }
  }
  function kick() { idle = 0; if (!running) { running = true; requestAnimationFrame(tick); } }
  ['scroll', 'wheel', 'touchmove', 'keydown'].forEach(ev => addEventListener(ev, kick, { passive: true }));
  function measure() { phone = phoneMQ.matches; pins.forEach(o => o.w = 0); clearMarks(); measures.forEach(f => f()); }
  AMX.measure = () => { measure(); kick(); };
  addEventListener('resize', () => { measure(); fitAll(); kick(); });

  /* ---------- HVAC icons (paths in assets/icons.js, written by build.py): draw on (stroke-dashoffset) + one gesture, replay on hover/tap ---------- */
  const ICONS = window.AMX_ICONS || {};
  const EO = 'cubic-bezier(.16,1,.3,1)';
  const spin = o => [['.gx', [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 1100, 'cubic-bezier(.65,0,.35,1)', o]];
  const pop = o => [['.gx', [{ transform: 'scale(.86)' }, { transform: 'scale(1.08)', offset: .55 }, { transform: 'scale(1)' }], 700, 'ease-out', o]];
  const slide = [['.gx', [{ transform: 'translateX(-5px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 800, EO]];
  const lightUp = o => [['.gx', [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], 800, 'ease-out', o]];
  const shake = (o, a = 8) => [['.gx', [{ transform: 'rotate(0deg)' }, { transform: `rotate(${-a}deg)` }, { transform: `rotate(${a}deg)` }, { transform: `rotate(${-a / 2}deg)` }, { transform: 'rotate(0deg)' }], 650, 'ease-in-out', o]];
  const GEST = {
    snow: [['.gx', [{ transform: 'rotate(0deg)' }, { transform: 'rotate(60deg)' }], 900, EO]],
    flame: [['.gx', [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.84)' }, { transform: 'scale(.97,1.08)' }, { transform: 'scale(1.04,.88)' }, { transform: 'scale(.99,1.04)' }, { transform: 'scale(1,1)' }], 950, 'ease-in-out', '12px 20px']],
    heatpump: spin('10px 11.5px'), rooftop: spin('8px 14px'), airflow: slide, duct: slide,
    tank: lightUp('12px 18px'), furnace: lightUp('12px 15px'),
    thermo: [['.gx', [{ transform: 'rotate(-135deg)' }, { transform: 'rotate(8deg)', offset: .75 }, { transform: 'rotate(0deg)' }], 1000, 'ease-out']],
    drop: [['.gx', [{ transform: 'translateY(-4px)' }, { transform: 'translateY(1px)', offset: .6 }, { transform: 'none' }], 700, 'ease-out']],
    star: [['.fillme', [{ fillOpacity: 0 }, { fillOpacity: 1 }], 600, 'ease-out']],
    aplus: pop(), check: pop(), camera: pop(), quote: pop(), user: pop('12px 20px'),
    house: [['.gx', [{ transform: 'translateY(-3px)' }, { transform: 'translateY(.5px)', offset: .6 }, { transform: 'none' }], 700, 'ease-out']],
    building: [['.gx', [{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: .2 }, { opacity: 1 }], 800, 'steps(1,end)']],
    clipboard: [['.gx', [{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: .2 }, { opacity: 1 }], 800, 'steps(1,end)']],
    speech: shake('7px 20px', 7), alert: shake('12px 20px', 9), help: shake('12px 12px', 10), mail: pop('12px 9px'),
    wrench: [['.gx', [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-28deg)' }, { transform: 'rotate(0deg)' }, { transform: 'rotate(-28deg)' }, { transform: 'rotate(0deg)' }], 1000, 'ease-in-out', '15.9px 8.1px']],
    clock: [['.hh', [{ transform: 'rotate(-240deg)' }, { transform: 'rotate(0deg)' }], 1100, EO], ['.mh', [{ transform: 'rotate(-360deg)' }, { transform: 'rotate(0deg)' }], 1100, EO]],
    phone: [['.gx', [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0deg)' }], 700, 'ease-in-out']],
    cal: [['.gx', [{ transform: 'scaleY(1)', opacity: 1 }, { transform: 'scaleY(0)', opacity: .3, offset: .45 }, { transform: 'scaleY(1)', opacity: 1 }], 750, 'ease-in-out', '12px 10px']],
    pin: [['.gx', [{ transform: 'translateY(-9px)' }, { transform: 'translateY(0)', offset: .5 }, { transform: 'translateY(-3px)', offset: .72 }, { transform: 'translateY(0)' }], 900, 'ease-in']],
    arrow: [['.gx', [{ transform: 'translateX(-6px)' }, { transform: 'none' }], 600, EO]],
    arrowl: [['.gx', [{ transform: 'translateX(6px)' }, { transform: 'none' }], 600, EO]],
    arrowne: [['.gx', [{ transform: 'translate(-5px,5px)' }, { transform: 'none' }], 600, EO]]
  };
  const icons = [];
  $$('.icw[data-ic]').forEach(w => {
    const name = w.dataset.ic; if (!ICONS[name]) return;
    w.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
    const svg = w.firstElementChild, shapes = [...svg.querySelectorAll('path,circle,rect')];
    shapes.forEach((el, i) => { el.setAttribute('pathLength', '1'); el.style.transitionDelay = `calc(var(--d, 0s) + ${(i * .05).toFixed(2)}s)`; });
    svg.querySelectorAll('g:not([transform])').forEach(g => { g.style.transformBox = 'view-box'; g.style.transformOrigin = '12px 12px'; });
    icons.push({ w, svg, name, n: shapes.length, t: 0, anims: [] });
  });
  function gesture(ic) {
    if (reduce) return;
    ic.anims.forEach(a => a.cancel()); ic.anims = [];
    for (const [sel, kf, dur, ease, origin] of (GEST[ic.name] || [])) ic.svg.querySelectorAll(sel).forEach(el => {
      if (origin) el.style.transformOrigin = origin;
      ic.anims.push(el.animate(kf, { duration: dur, easing: ease, iterations: 1 }));
    });
    if (ic.name === 'star') ic.svg.querySelector('.fillme').style.fillOpacity = 1;
  }
  function show(ic, delay) {
    if (ic.svg.classList.contains('on')) return;
    ic.svg.style.setProperty('--d', delay.toFixed(2) + 's'); ic.svg.classList.add('on');
    clearTimeout(ic.t); ic.t = setTimeout(() => gesture(ic), (delay + .75 + ic.n * .05) * 1000);
  }
  function hide(ic) {
    clearTimeout(ic.t); ic.anims.forEach(a => a.cancel()); ic.anims = [];
    ic.svg.classList.remove('on');
    if (ic.name === 'star') ic.svg.querySelector('.fillme').style.fillOpacity = reduce ? 1 : 0;
  }
  const icMap = new Map(icons.map(ic => [ic.svg, ic]));
  const icIO = new IntersectionObserver(es => {
    const entering = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    let rowTop = null, k = -1;
    entering.forEach(e => { const t = Math.round(e.boundingClientRect.top / 40); if (t !== rowTop) { rowTop = t; k++; } show(icMap.get(e.target), Math.min(k * .12, .6)); });
    es.forEach(e => { if (!e.isIntersecting && e.boundingClientRect.top > 0) hide(icMap.get(e.target)); });   // scrolled back above it: reset so it replays
  }, { rootMargin: '0px 0px -6% 0px' });
  icons.forEach(ic => { if (reduce && ic.name === 'star') ic.svg.querySelector('.fillme').style.fillOpacity = 1; icIO.observe(ic.svg); });
  icons.forEach(ic => {
    const row = ic.w.closest('[data-icr]') || ic.w;
    const go = () => { if (ic.svg.classList.contains('on') && !ic.anims.some(a => a.playState === 'running')) gesture(ic); };
    if (fine) row.addEventListener('mouseenter', go);
    row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') go(); }, { passive: true });
  });
  window.__icons = icons.length;
  window.__icReset = vh => { for (const ic of icons) if (ic.svg.classList.contains('on') && ic.svg.getBoundingClientRect().top > vh) hide(ic); };   // fast jumps past the observer

  /* ---------- reveals (in view, once) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.split,.cine,.cine-t').forEach(el => io.observe(el));
  AMX.reveal = el => $$('.rv,.split,.cine,.cine-t', el).forEach(x => io.observe(x));

  /* ---------- a section with its own Call and Book ([data-own-cta]) takes over from the header pair while on screen ---------- */
  const own = $$('[data-own-cta]');
  if (own.length) { const seen = new Set();
    const oio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); root.classList.toggle('cta-inpage', seen.size > 0); }, { threshold: .5 });
    own.forEach(el => oio.observe(el)); }

  fitAll(); measure(); kick();
  (d.fonts ? d.fonts.ready : Promise.resolve()).then(() => { fitAll(); measure(); kick(); });
  addEventListener('load', () => { fitAll(); measure(); kick(); });
})();
