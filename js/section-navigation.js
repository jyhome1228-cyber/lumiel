(() => {
  'use strict';
  const nav = document.querySelector('.section-nav');
  if (!nav) return;
  const entries = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(entry => entry.section);
  if (!entries.length) return;
  nav.style.setProperty('--section-nav-count', entries.length);
  let scheduled = false;
  let active;
  const setCurrent = current => {
    if (active === current) return;
    entries.forEach(entry => {
      if (entry === current) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    });
    active = current;
  };
  const update = () => {
    scheduled = false;
    const boundary = nav.getBoundingClientRect().bottom + 36;
    let current = entries[0];
    entries.forEach(entry => { if (entry.section.getBoundingClientRect().top <= boundary) current = entry; });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = entries[entries.length - 1];
    setCurrent(current);
  };
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
  const syncHeight = () => {
    document.documentElement.style.setProperty('--section-nav-height', nav.offsetHeight + 'px');
    schedule();
  };
  if ('ResizeObserver' in window) new ResizeObserver(syncHeight).observe(nav);
  syncHeight();
  entries.forEach(entry => entry.link.addEventListener('click', event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) setCurrent(entry);
  }));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  update();
})();
