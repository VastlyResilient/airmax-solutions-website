/* AirMax Solutions: the work gallery. One kind of work shows at a time; the picker is a set of tabs.
   gallery/#heating opens that kind. The fixed Book button follows the open kind, so it books that kind of job. */
(() => {
  const tabs = [...document.querySelectorAll('.gpick button')], cats = [...document.querySelectorAll('.gcat')];
  if (!tabs.length) return;
  const books = [...document.querySelectorAll('.hdr a[data-cta="book"], .menu a[href*="book/"]')];
  const base = books.length ? books[0].getAttribute('href').split('?')[0] : '';
  const show = (id, focus) => {
    if (id && !cats.some(c => c.id === id)) return; 
    if (!cats.some(c => c.id === id)) id = cats[0].id;
    cats.forEach(c => { c.hidden = c.id !== id; });
    tabs.forEach(t => { const on = t.dataset.kind === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    const need = cats.find(c => c.id === id).dataset.need;
    books.forEach(a => a.setAttribute('href', base + '?need=' + need));
    /* photos in a panel that was hidden at load reveal as soon as it opens */
    const A = window.AMX; if (A) { A.reveal && A.reveal(cats.find(c => c.id === id)); A.measure && A.measure(); }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { show(t.dataset.kind); history.replaceState(null, '', '#' + t.dataset.kind); });
    t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; show(n.dataset.kind, true); history.replaceState(null, '', '#' + n.dataset.kind); });
  });
  /* "to the ask" links inside a kind */
  document.querySelectorAll('[data-to-ask]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = a.closest('.gcat').querySelector('.gask'); if (window.AMX && AMX.lenis) AMX.lenis.scrollTo(t, { offset: -80 }); else t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
  document.documentElement.classList.add('g-ready');
})();
