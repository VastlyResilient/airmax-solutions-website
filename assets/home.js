/* AirMax Solutions: home-only behaviour. Pinned services stage, phone services list, Homes/Businesses tabs, service-area map. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const desktop = matchMedia('(min-width:810px)');

  /* ---- Services ----
     Desktop: .svc-track is a tall scroll track, .svc-stage is pinned with native sticky. Scroll progress through the
     track picks the active service; its photo and words cross-fade (opacity and a 2D translate only). Works in reverse.
     Phone: the same six items are a tap-to-open list, one open at a time. */
  const track = $('.svc-track');
  if (track) {
    const items = $$('.svc', track), list = $$('.svc-i', track), n = items.length;
    let cur = 0, queued = false;
    const setActive = i => { cur = i; items.forEach((x, k) => x.classList.toggle('on', k === i)); list.forEach((x, k) => x.classList.toggle('active', k === i)); };
    const span = () => track.offsetHeight - innerHeight;                 /* scroll distance while pinned */
    const update = () => { queued = false; if (!desktop.matches) return;
      const p = Math.min(.9999, Math.max(0, -track.getBoundingClientRect().top / span()));
      const i = Math.floor(p * n); if (i !== cur) setActive(i); };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    list.forEach((li, i) => $('button', li).addEventListener('click', () =>
      scrollTo({ top: track.getBoundingClientRect().top + scrollY + (i + .5) * span() / n, behavior: 'smooth' })));
    items.forEach(it => $('.chead', it).addEventListener('click', () =>
      items.forEach(x => { const on = x === it; x.classList.toggle('open', on); $('.chead', x).setAttribute('aria-expanded', on); })));
    update();
  }

  /* ---- Homes / Businesses tabs: tapped only, no timer ---- */
  const stabs = $$('.stab'), sd = $$('.sdesc>div'), si = $$('.simg>div');
  stabs.forEach((b, i) => b.addEventListener('click', () => {
    stabs.forEach((x, k) => { x.classList.toggle('active', k === i); x.setAttribute('aria-selected', k === i); });
    sd.forEach((x, k) => x.classList.toggle('on', k === i)); si.forEach((x, k) => x.classList.toggle('on', k === i));
  }));

  /* ---- Service-area map ----
     Runs only when .amap carries data-map (the path to map.json). Markup and sequence follow the service-map contract. */
  const amap = $('.amap[data-map]');
  if (amap) fetch(amap.dataset.map).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(geo => {
    const lab = q => `x="${q.x + (q.a === 'start' ? 1 : -1) * 16}" y="${q.y}" dy=".35em" text-anchor="${q.a}"`;
    const d = geo.outlines.map(o => 'M' + o.map(q => q.join(' ')).join(' L') + 'Z').join('');
    amap.style.aspectRatio = `${geo.w}/${geo.h}`;
    amap.innerHTML = `<img class="am-dark" src="${amap.dataset.dark}" alt="" width="${geo.w}" height="${geo.h}" loading="lazy">
      <img class="am-lit" src="${amap.dataset.lit}" alt="${amap.dataset.alt || ''}" width="${geo.w}" height="${geo.h}" loading="lazy">
      <svg viewBox="0 0 ${geo.w} ${geo.h}" aria-hidden="true">
        <defs><mask id="amDraw" maskUnits="userSpaceOnUse"><path class="am-trace" d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="12"/></mask></defs>
        <path class="am-line" d="${d}" mask="url(#amDraw)"/>
        ${(geo.minor || []).map(q => `<g class="am-minor"><circle cx="${q.x}" cy="${q.y}" r="4"/><text ${lab(q)}>${q.n}</text></g>`).join('')}
        ${(geo.pins || []).map(q => `<g class="pin" data-town="${q.n}"><circle class="halo" cx="${q.x}" cy="${q.y}" r="20"/><circle class="dot" cx="${q.x}" cy="${q.y}" r="7"/><text ${lab(q)}>${q.n}</text></g>`).join('')}
      </svg>`;
    const all = s => [...amap.querySelectorAll(s)], EASE = 'cubic-bezier(.16,1,.3,1)';
    const play = () => { amap.classList.add('on'); const o = { easing: EASE, fill: 'backwards' };
      all('img').forEach(i => i.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { ...o, duration: 2600 }));
      amap.querySelector('.am-trace').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 150, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
      amap.querySelector('.am-lit').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 1100, easing: 'ease-out', fill: 'backwards' });
      all('.pin').forEach((g, i) => g.animate([{ opacity: 0, transform: 'translateY(-22px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 650, delay: 2000 + i * 170 }));
      all('.am-minor').forEach((g, i) => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 2750 + i * 70, easing: 'ease-out', fill: 'backwards' })); };
    new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); play(); }, { threshold: .45 }).observe(amap);
  }).catch(() => { amap.innerHTML = ''; });
})();
