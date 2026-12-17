(() => {
  'use strict';
  const nav = document.querySelector('.section-nav');
  if (!nav) return;
  const entries = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(entry => entry.section);
  if (!entries.length) return;
  nav.style.setProperty('--section-nav-count', entries.length);
  let scheduled = false;
  let active;
  let pending = null;
  let timer = 0;
  const setCurrent = current => {
    if (active === current) return;
    entries.forEach(entry => {
      if (entry === current) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    });
    active = current;
    // Keep the selected item visible in the Technology mobile navigation without moving the page.
    if (nav.classList.contains('tech-section-nav')) {
      const scroller = nav.querySelector('.wrap');
      if (scroller && scroller.scrollWidth > scroller.clientWidth + 1) {
        const bounds = scroller.getBoundingClientRect();
        const item = current.link.getBoundingClientRect();
        const inset = parseFloat(getComputedStyle(scroller).paddingLeft) || 0;
        const shift = item.left < bounds.left + inset ? item.left - bounds.left - inset
          : item.right > bounds.right - inset ? item.right - bounds.right + inset : 0;
        if (shift) scroller.scrollTo({
          left: scroller.scrollLeft + shift,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      }
    }
  };
  const clearPending = () => {
    pending = null;
    window.clearTimeout(timer);
  };
  const update = () => {
    scheduled = false;
    const navBottom = nav.getBoundingClientRect().bottom;
    const boundary = navBottom + 36;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (pending) {
      if (Math.abs(pending.section.getBoundingClientRect().top - navBottom - 20) <= 36 || atBottom) clearPending();
      else return;
    }
    let current = entries[0];
    entries.forEach(entry => { if (entry.section.getBoundingClientRect().top <= boundary) current = entry; });
    if (atBottom) current = entries[entries.length - 1];
    setCurrent(current);
  };
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
  const finish = () => { if (pending) { clearPending(); schedule(); } };
  const syncHeight = () => {
    document.documentElement.style.setProperty('--section-nav-height', nav.offsetHeight + 'px');
    schedule();
  };
  if ('ResizeObserver' in window) new ResizeObserver(syncHeight).observe(nav);
  syncHeight();
  entries.forEach(entry => entry.link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    clearPending();
    pending = entry;
    setCurrent(entry);
    // The browser follows the real anchor smoothly, preserving history and keyboard semantics.
    timer = window.setTimeout(finish, 1650);
  }));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('scrollend', finish, { passive: true });
  window.addEventListener('wheel', finish, { passive: true });
  window.addEventListener('touchstart', finish, { passive: true });
  window.addEventListener('keydown', event => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) finish();
  });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  update();
})();
