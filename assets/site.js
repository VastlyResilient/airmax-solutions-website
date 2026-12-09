/* AirMax Solutions: shared behaviour. Theme flip (also sets the header and action-bar tone), phone menu, reveals, cinematic frames, FAQ accordion. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* opener: hero pieces and the phone action bar rise once the page is ready */
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));

  /* in-view reveals, once each */
  $$('.words').forEach(el => {
    const w = el.textContent.trim().split(/\s+/), step = Math.min(.02, .3 / w.length);
    el.innerHTML = w.map((x, i) => `<span style="transition-delay:${(.2 + i * step).toFixed(3)}s">${x}</span>`).join(' ');
  });
  const once = (els, cls, threshold) => {
    if (!els.length) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); } }), { threshold });
    els.forEach(el => io.observe(el));
  };
  once($$('.rise'), 'in', .15);
  once($$('.fade'), 'in', .25);
  once($$('.words'), 'in', 0);
  once($$('.sec-head'), 'seen', .2);

  /* cinematic frames (.cine): the frame opens once as it enters; the words beside it (.cine-t) rise in.
     Drift: while a frame is on screen, each scroll or resize asks for ONE animation frame that slides the picture
     up to 5% of the frame's height either way (2D translate). Nothing runs when the page is still, when no frame
     is on screen, or with Reduce Motion on. */
  const cines = $$('.cine');
  once(cines, 'in', .2);
  once($$('.cine-t'), 'in', .15);
  if (cines.length) {
    const still = matchMedia('(prefers-reduced-motion: reduce)'), live = new Set();
    let queued = false;
    const drift = () => { queued = false; if (still.matches) return;
      const vh = innerHeight, rects = [...live].map(f => [f, f.getBoundingClientRect()]);
      rects.forEach(([f, r]) => { const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        f.firstElementChild.style.transform = `translateY(${((p - .5) * r.height * .1).toFixed(1)}px)`; }); };
    const ask = () => { if (!queued && live.size) { queued = true; requestAnimationFrame(drift); } };
    const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? live.add(e.target) : live.delete(e.target); e.target.classList.toggle('live', e.isIntersecting); }); ask(); });
    $$('.cine-f').forEach(f => io.observe(f));
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  }

  /* theme flip: the last [data-theme-target] section whose top has passed its data-offset decides the page theme.
     A 0.4s tween fires when the line is crossed, in both directions. body.dark also tones the header and action bar.
     .flip-head (inside a target section) recolours its heading on the same line. */
  const targets = $$('[data-theme-target]'), heads = $$('.flip-head');
  let theme = 'light';
  const evalTheme = () => {
    let t = 'light';
    for (const el of targets) if (el.getBoundingClientRect().top <= +el.dataset.offset) t = el.dataset.themeTarget;
    if (t !== theme) { theme = t; document.body.classList.toggle('dark', t === 'dark'); }
    heads.forEach(h => { const sec = h.closest('[data-theme-target]'), passed = sec.getBoundingClientRect().top <= +sec.dataset.offset; h.classList.toggle('on-dark', h.dataset.on === 'dark' ? passed : !passed); });
  };
  if (targets.length) { addEventListener('scroll', evalTheme, { passive: true }); addEventListener('resize', evalTheme); evalTheme(); }

  /* a section with its own Call and Book ([data-own-cta]) hides the fixed pair while it is on screen */
  const own = $$('[data-own-cta]');
  if (own.length) { const seen = new Set();
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); root.classList.toggle('cta-inpage', seen.size > 0); }, { threshold: .6 });
    own.forEach(el => io.observe(el)); }

  /* FAQ accordion */
  $$('.faq-list li').forEach(li => $('.qb', li).addEventListener('click', () => { const on = !li.classList.contains('open'); li.classList.toggle('open', on); $('.qb', li).setAttribute('aria-expanded', on); }));

  /* phone menu: the header bar grows downward into a panel */
  const header = $('.site-header'), burger = $('.burger', header);
  if (burger) {
    const setMenu = on => { header.classList.toggle('menu', on); burger.setAttribute('aria-expanded', on); };
    burger.addEventListener('click', () => setMenu(!header.classList.contains('menu')));
    $$('.mpanel a', header).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(max-width:809.98px)').addEventListener('change', () => setMenu(false));
  }
})();
