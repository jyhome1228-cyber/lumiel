(() => {
  'use strict';
  const nav = document.querySelector('.section-nav');
  if (!nav) return;
  const entries = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(entry => entry.section);
  if (!entries.length) return;
  nav.style.setProperty('--section-nav-count', entries.length);
  let scheduled = false;
  let active;
  const update = () => {
    scheduled = false;
    const boundary = nav.getBoundingClientRect().bottom + 36;
    let current = entries[0];
    entries.forEach(entry => { if (entry.section.getBoundingClientRect().top <= boundary) current = entry; });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = entries[entries.length - 1];
    if (active === current) return;
    entries.forEach(entry => {
      if (entry === current) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    });
    active = current;
  };
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
  const resize = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--section-nav-height', nav.offsetHeight + 'px');
    schedule();
  });
  resize.observe(nav);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  update();
})();
