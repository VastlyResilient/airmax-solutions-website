/* AirMax Solutions: home-only motion (variation G, Arpeggio). Runs after site.js and adds its parts to the shared engine.
   Opener: the shutter lifts, the giant wordmark springs up, then the hero words rise. On scroll: the wordmark docks in the header,
   the hero photo shrinks away (phones: zooms), the serif line drifts up, the headline leaves going down and returns going up,
   the pinned statement grows over the whole page while the frame behind it shrinks and cuts between three scenes,
   and the job photos split apart. The service-area map plays once when it comes into view. */
(() => {
  const d = document, A = window.AMX; if (!A) return;
  const phone = A.phone(), reduce = A.reduce, clamp = A.clamp, RM = reduce ? .45 : 1;
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const spring = A.spring;
  const sim = (k, c, m) => {   // spring by stiffness / damping / mass, as G's opener
    let x = 0, v = 0, t = 0; const dt = 1 / 240, pts = [];
    while (t < 6) { const a = (-k * (x - 1) - c * v) / m; v += a * dt; x += v * dt; t += dt; pts.push([t, x]); if (t > .1 && Math.abs(x - 1) < .0008 && Math.abs(v) < .01) break; }
    const T = pts[pts.length - 1][0];
    if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) return { duration: T * 1000, easing: 'cubic-bezier(.16,1,.3,1)' };
    const st = Math.max(1, Math.floor(pts.length / 60)), s = ['0'];
    for (let i = st; i < pts.length; i += st) s.push(`${pts[i][1].toFixed(4)} ${(pts[i][0] / T * 100).toFixed(2)}%`);
    s.push('1 100%'); return { duration: T * 1000, easing: `linear(${s.join(',')})` };
  };
  const play = (el, from, to, sp, delay = 0) => el && el.animate([from, to], { duration: sp.duration * RM, easing: sp.easing, delay: delay * 1000 * RM, fill: 'both' });

  /* ---------- opener (time-based, once) ---------- */
  const logo = $('#logo'), shutter = $('#shutter');
  A.setLogo(scrollY > 20, false);
  const bars = phone ? 6 : 10;
  for (let i = 0; i < bars; i++) shutter.appendChild(d.createElement('i'));
  const D = (phone ? 4 : 3) * (reduce ? .4 : 1), S = Math.min(D * .4, .5), L = Math.max(.2, D - S), T0 = .25, HYD = phone ? .45 : .6;
  let lastBar;
  [...shutter.children].forEach((b, n) => { lastBar = b.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${phone ? 101 : -101}%)` }],
    { duration: L * 1000, delay: (T0 + HYD) * 1000 * RM + n / (bars - 1) * S * 1000, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }); });
  lastBar && lastBar.finished.then(() => shutter.classList.add('done'));
  play(logo.firstElementChild, { transform: 'scale(.5)' }, { transform: 'scale(1)' }, spring(0, 1.3), T0 + .4);
  const sp121 = sim(121, 27, .3);
  play($('#headline h1'), { transform: 'translateY(100px)', opacity: 0 }, { transform: 'none', opacity: 1 }, sp121, T0 + 1);
  play($('#agency'), { transform: 'translateY(100px)', opacity: 0 }, { transform: 'none', opacity: 1 }, sp121, T0 + 1.2);
  play($('#subtitle p'), { transform: 'translateY(100px)', opacity: 0 }, { transform: 'none', opacity: 1 }, sp121, T0 + 1.6);
  play($('#motif'), { transform: 'translateY(300px)', opacity: 0 }, { transform: 'none', opacity: 1 }, spring(.4, 2), T0 + 2.2);
  [...$('#plusbars').children].forEach((b, i) => play(b, { transform: i % 2 ? 'translateY(300px)' : `translateX(${i < 2 ? -367 : 367}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }, sp121, T0 + 1.3));

  /* ---------- headline and rating leave going down, return going up ---------- */
  let hidden = false, lastY = scrollY;
  const dirEls = [$('#headline'), $('#subtitle')], dirSp = spring(.2, 1);
  function setHidden(h) {
    if (h === hidden) return; hidden = h;
    dirEls.forEach(el => { const cs = getComputedStyle(el);
      el.animate([{ transform: cs.transform === 'none' ? 'none' : cs.transform, opacity: cs.opacity },
        h ? { transform: 'translateY(-100px)', opacity: 0 } : { transform: 'none', opacity: 1 }], { duration: dirSp.duration * RM, easing: dirSp.easing, fill: 'forwards' }); });
  }

  /* ---------- scroll-linked parts ---------- */
  const heroInner = $('#heroInner'), agencyPar = $('#agencyPar'), statement = $('#statement'), promo = $('#promo'), promoImgs = [...promo.children];
  const introWrap = $('#introWrap'), pairsEl = $('#pairs'), pairImgs = $$('.cell img');
  let maxScroll = 1, wTop = 0, pinLen = 1;
  const measure = () => { const y = A.lenis ? A.lenis.scroll : scrollY;
    maxScroll = Math.max(1, d.documentElement.scrollHeight - innerHeight); wTop = introWrap.getBoundingClientRect().top + y; pinLen = pairsEl.offsetHeight; };
  A.onMeasure(measure); measure();
  addEventListener('load', measure);
  A.hook((y, vh) => {
    const ph = A.phone(), hp = clamp(y / vh);
    if (!reduce) {
      if (ph) heroInner.style.transform = `scale(${1 + .2 * hp})`;
      else { heroInner.style.transform = `scale(${1 - hp})`; heroInner.style.opacity = 1 - hp; }
      agencyPar.style.transform = `translateY(${-0.6 * y}px)`;
    }
    if ((y > 20) !== A.isMin()) A.setLogo(y > 20, true);
    if (y > lastY + 1 && y > 0) setHidden(true); else if (y < lastY - 1 || y <= 0) setHidden(false);
    lastY = y;
    if (!reduce) statement.style.transform = `translateY(-50%) scale(${.7 + 2.3 * clamp(y / maxScroll)})`;
    const pp = clamp((y - wTop) / pinLen);
    if (!reduce) promo.style.transform = `scale(${1 - .4 * pp})`;
    const k = Math.min(promoImgs.length - 1, Math.floor(pp * promoImgs.length));
    promoImgs.forEach((im, i) => im.classList.toggle('on', i === k));
    if (!reduce) for (const img of pairImgs) {
      const cell = img.parentElement, r = cell.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const h = ph ? img.offsetHeight : r.height, top = ph ? r.top + img.offsetTop : r.top;
      const p = clamp((vh - top) / h);
      img.style.transform = `translateX(${img.dataset.dir * (ph ? 350 : Math.min(350, innerWidth * .243)) * (1 - p)}px)`;
    }
    return false;
  });
  if (reduce) statement.style.transform = 'translateY(-50%) scale(1)';
  A.kick();

  /* ---------- service-area map: built from assets/map.json, plays once in view (service-map contract) ---------- */
  const amap = $('.amap[data-map]');
  if (amap) fetch(amap.dataset.map).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(geo => {
    const lab = q => `x="${q.x + (q.a === 'start' ? 1 : -1) * 16}" y="${q.y}" dy=".35em" text-anchor="${q.a}"`;
    const path = geo.outlines.map(o => 'M' + o.map(q => q.join(' ')).join(' L') + 'Z').join('');
    amap.innerHTML = `<img class="am-dark" src="${amap.dataset.dark}" alt="" width="${geo.w}" height="${geo.h}" loading="lazy">
      <img class="am-lit" src="${amap.dataset.lit}" alt="${amap.dataset.alt || ''}" width="${geo.w}" height="${geo.h}" loading="lazy">
      <svg viewBox="0 0 ${geo.w} ${geo.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><mask id="amDraw" maskUnits="userSpaceOnUse"><path class="am-trace" d="${path}" pathLength="1" fill="none" stroke="#fff" stroke-width="12"/></mask></defs>
        <path class="am-line" d="${path}" mask="url(#amDraw)"/>
        ${(geo.minor || []).map(q => `<g class="am-minor"><circle cx="${q.x}" cy="${q.y}" r="4"/><text ${lab(q)}>${q.n}</text></g>`).join('')}
        ${(geo.pins || []).map(q => `<g class="pin" data-town="${q.n}"><circle class="halo" cx="${q.x}" cy="${q.y}" r="20"/><circle class="dot" cx="${q.x}" cy="${q.y}" r="7"/><text ${lab(q)}>${q.n}</text></g>`).join('')}
      </svg>`;
    const all = s => [...amap.querySelectorAll(s)], EASE = 'cubic-bezier(.16,1,.3,1)';
    const go = () => { amap.classList.add('on'); if (reduce) return; const o = { easing: EASE, fill: 'backwards' };
      all('img').forEach(i => i.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { ...o, duration: 2600 }));
      amap.querySelector('.am-trace').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 150, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
      amap.querySelector('.am-lit').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 1100, easing: 'ease-out', fill: 'backwards' });
      all('.pin').forEach((g, i) => g.animate([{ opacity: 0, transform: 'translateY(-22px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 650, delay: 2000 + i * 170 }));
      all('.am-minor').forEach((g, i) => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 2750 + i * 70, easing: 'ease-out', fill: 'backwards' })); };
    new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); go(); }, { threshold: .45 }).observe(amap);
  }).catch(() => { amap.innerHTML = '<img src="' + amap.dataset.lit + '" alt="' + (amap.dataset.alt || '') + '">'; amap.classList.add('on'); });
})();
