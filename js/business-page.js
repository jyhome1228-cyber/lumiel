/* Business-only location indicator and one-shot roadmap motion. */
(() => {
  'use strict';
  const nav = document.querySelector('.industry-location-nav');
  const primary = document.querySelector('.business-nav');
  if (nav) {
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const entries = links.map(link => ({link, article: document.getElementById(link.hash.slice(1))})).filter(item => item.article);
    if (entries.length) {
      let queued = false;
      let active = null;
      const compact = window.matchMedia('(max-width:1100px)');
      const setCurrent = entry => {
        if (active === entry) return;
        entries.forEach(item => {
          if (item === entry) item.link.setAttribute('aria-current','location');
          else item.link.removeAttribute('aria-current');
        });
        active = entry;
      };
      const update = () => {
        queued = false;
        const primaryBottom = primary ? primary.getBoundingClientRect().bottom : 0;
        const boundary = Math.max(primaryBottom, 0) + (compact.matches ? nav.offsetHeight + 26 : 45);
        let current = entries[0];
        entries.forEach(entry => {
          if (entry.article.getBoundingClientRect().top <= boundary) current = entry;
        });
        setCurrent(current);
      };
      const schedule = () => {
        if (!queued) {
          queued = true;
          window.requestAnimationFrame(update);
        }
      };
      entries.forEach(entry => entry.link.addEventListener('click', event => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setCurrent(entry);
      }));
      window.addEventListener('scroll', schedule, {passive:true});
      window.addEventListener('resize', schedule, {passive:true});
      window.addEventListener('hashchange', schedule);
      window.addEventListener('pageshow', schedule);
      update();
    }
  }
  const roadmap = document.querySelector('.business-roadmap');
  if (!roadmap || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      roadmap.classList.add('is-playing');
      observer.disconnect();
    }
  }, {threshold:0.12});
  observer.observe(roadmap);
})();
