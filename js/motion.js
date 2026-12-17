/* One-time, viewport-based entrances. Content is visible unless setup succeeds. */
(() => {
  'use strict';

  const root = document.documentElement;
  if (root.hasAttribute('data-lumiel-motion')) return;
  root.setAttribute('data-lumiel-motion', 'initialized');

  // Extend the shared entrance system to editorial and previously static content.
  const selectors = [
    '.journal-list article',
    '.reading > article > figure',
    '.reading > article > .prose:not(:first-child) > p',
    '.reading > article > .prose:not(:first-child) > h2',
    '.reading > article > .prose:not(:first-child) > aside',
    '.reading > nav',
    '.lm-tech > .eyebrow', '.lm-tech > h2', '.lm-tech > .lm-lead',
    '.coating-comparison', '.company .lm-fields',
    '.business-partnership-banner', '.news-back'
  ];
  document.querySelector('.journal-list')?.setAttribute('data-reveal-group', '');
  document.querySelectorAll(selectors.join(',')).forEach(element => {
    // Do not duplicate existing specialised chart, reaction or roadmap motion.
    if (!element.closest('[data-reveal]')) element.setAttribute('data-reveal', '');
  });
  document.querySelectorAll('.reading > article > figure').forEach(element => {
    element.setAttribute('data-motion-image', '');
  });

  const reveals = [...document.querySelectorAll('[data-reveal]')];
  const images = [...document.querySelectorAll('[data-motion-image]')];
  if (!reveals.length && !images.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const timers = new Map();
  const observed = new Set();
  const imageListeners = new Map();
  const imageHandled = new WeakSet();
  let observer;
  let active = false;
  let initialDelivery;

  const clearTimer = element => {
    window.clearTimeout(timers.get(element));
    timers.delete(element);
  };

  const unobserve = element => {
    if (observer) observer.unobserve(element);
    observed.delete(element);
    if (observer && !observed.size) observer.disconnect();
  };

  const finishReveal = element => {
    clearTimer(element);
    element.dataset.revealState = 'visible';
    element.style.removeProperty('--reveal-delay');
  };

  const finishImage = element => {
    clearTimer(element);
    element.dataset.imageState = 'visible';
  };

  const stopImageListener = host => {
    const listening = imageListeners.get(host);
    if (!listening) return;
    listening.image.removeEventListener('load', listening.onLoad);
    listening.image.removeEventListener('error', listening.onError);
    imageListeners.delete(host);
  };

  // Fail open, including BFCache restoration or a runtime preference change.
  const showAll = () => {
    active = false;
    root.classList.remove('motion-ready');
    if (observer) observer.disconnect();
    observed.clear();
    window.clearTimeout(initialDelivery);
    timers.forEach(id => window.clearTimeout(id));
    timers.clear();
    imageListeners.forEach((_, host) => stopImageListener(host));
    reveals.forEach(finishReveal);
    images.forEach(finishImage);
  };

  const safely = callback => (...args) => {
    try { callback(...args); }
    catch (_) { showAll(); }
  };

  const inViewport = element => {
    const box = element.getBoundingClientRect();
    return box.bottom > 0 && box.top < window.innerHeight + 120 && box.width > 0 && box.height > 0;
  };

  const settleImage = (host, immediate = false) => {
    if (imageHandled.has(host)) return;
    const image = host.querySelector('img');
    if (!image) return;
    if (immediate || !active || document.hidden) {
      imageHandled.add(host);
      stopImageListener(host);
      finishImage(host);
      return;
    }

    const play = safely(() => {
      stopImageListener(host);
      imageHandled.add(host);
      if (!active || !image.naturalWidth || !inViewport(host)) return;
      host.dataset.imageState = 'entering';
      timers.set(host, window.setTimeout(() => finishImage(host), 900));
    });

    if (image.complete) play();
    else if (!imageListeners.has(host)) {
      const onError = () => {
        stopImageListener(host);
        imageHandled.add(host);
        finishImage(host);
      };
      imageListeners.set(host, { image, onLoad: play, onError });
      image.addEventListener('load', play, { once: true });
      image.addEventListener('error', onError, { once: true });
    }
  };

  const reveal = (element, delay = 0, immediate = false) => {
    unobserve(element);
    if (element.dataset.revealState === 'pending' && !immediate && active && !document.hidden) {
      element.style.setProperty('--reveal-delay', `${delay}ms`);
      element.dataset.revealState = 'entering';
      timers.set(element, window.setTimeout(() => finishReveal(element), 850 + delay));
    } else if (immediate || element.dataset.revealState !== 'entering') {
      finishReveal(element);
    }
  };

  const showRelated = target => {
    if (!(target instanceof Element)) return;
    reveals.forEach(element => {
      if (target.contains(element) || element.contains(target)) reveal(element, 0, true);
    });
    images.forEach(host => {
      if (target.contains(host) || host.contains(target)) {
        unobserve(host);
        settleImage(host, true);
        finishImage(host);
      }
    });
  };

  const showHashTarget = hash => {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); }
    catch (_) { return; }
    const target = document.getElementById(id);
    if (target) showRelated(target);
  };

  try {
    observer = new IntersectionObserver(safely(entries => {
      window.clearTimeout(initialDelivery);
      const groupCounts = new Map();
      const entering = entries.filter(entry => entry.isIntersecting);

      // Text and card entrances run before their nested media are considered.
      entering.forEach(({ target }) => {
        if (!target.hasAttribute('data-reveal')) return;
        const group = target.closest('[data-reveal-group]');
        const count = groupCounts.get(group) || 0;
        const delay = group && window.innerWidth > 760 ? Math.min(count * 65, 195) : 0;
        if (group) groupCounts.set(group, count + 1);
        reveal(target, delay);
      });

      entering.forEach(({ target }) => {
        if (!target.hasAttribute('data-motion-image')) return;
        unobserve(target);
        settleImage(target);
      });
    }), { rootMargin: '0px 0px 120px 0px', threshold: 0 });

    active = true;
    reveals.forEach(element => {
      const nested = element.parentElement && element.parentElement.closest('[data-reveal]');
      // Never re-hide content that is already visible, above the viewport, or nested.
      if (nested || element.getBoundingClientRect().top < window.innerHeight + 120) {
        finishReveal(element);
      } else {
        element.dataset.revealState = 'pending';
        observed.add(element);
      }
    });

    images.forEach(host => observed.add(host));
    root.classList.add('motion-ready');
    showHashTarget(window.location.hash);
    observed.forEach(element => observer.observe(element));

    // If the observer cannot deliver its initial batch, content stays available.
    if (observed.size) initialDelivery = window.setTimeout(showAll, 2200);

    document.addEventListener('focusin', safely(event => showRelated(event.target)));
    document.addEventListener('click', safely(event => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin === window.location.origin && destination.pathname === window.location.pathname && destination.search === window.location.search) {
        showHashTarget(destination.hash);
      }
    }));
    window.addEventListener('hashchange', safely(() => showHashTarget(window.location.hash)));
    window.addEventListener('pageshow', event => { if (event.persisted) showAll(); });
    window.addEventListener('beforeprint', showAll);
    const onPreferenceChange = event => { if (event.matches) showAll(); };
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onPreferenceChange);
    else reducedMotion.addListener(onPreferenceChange);
  } catch (_) {
    showAll();
  }
})();


/* Site-wide first impression, native cross-page transitions and one desktop pointer accent. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const entry = document.querySelector('.home .hero-content, .subhero > .wrap, .journal-top, .reading > article > .prose:first-child, .error-card');
  if (entry && !reduced.matches && !location.hash) entry.setAttribute('data-page-entry', '');

  // Native cross-document transitions need no click interception; anchor links,
  // modified clicks and browser history retain their normal behaviour.
  window.addEventListener('pagereveal', event => {
    if (!event.viewTransition) return;
    root.classList.add('lm-cross-document');
    if (reduced.matches || root.classList.contains('lm-intro-active')) event.viewTransition.skipTransition();
  });
  window.addEventListener('pageswap', () => {
    if (entry) entry.removeAttribute('data-page-entry');
    root.classList.remove('lm-intro-active');
    hideDot();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      root.classList.remove('lm-intro-active');
      if (entry) entry.removeAttribute('data-page-entry');
      hideDot();
    }
  });
  // The splash also has a CSS-only exit, so a script failure never blocks access.
  const intro = document.querySelector('.lm-site-intro');
  if (intro && root.classList.contains('lm-intro-active')) {
    window.setTimeout(() => {
      intro.remove();
      root.classList.remove('lm-intro-active');
    }, 2400);
  }

  let dot = null, frame = 0, shown = false;
  let x = 0, y = 0, tx = 0, ty = 0;
  function hideDot() {
    shown = false;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    if (dot) dot.classList.remove('is-visible');
  }
  function render() {
    frame = 0;
    if (!shown || !dot) return;
    x += (tx - x) * .25;
    y += (ty - y) * .25;
    if (Math.abs(tx - x) + Math.abs(ty - y) < .15) { x = tx; y = ty; }
    dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (x !== tx || y !== ty) frame = requestAnimationFrame(render);
  }
  function move(event) {
    if (event.pointerType !== 'mouse' || !fine.matches || reduced.matches) return;
    if (!dot) {
      dot = document.createElement('span');
      dot.className = 'lm-cursor-dot';
      dot.setAttribute('aria-hidden', 'true');
      document.body.append(dot);
    }
    tx = event.clientX + 11; ty = event.clientY + 11;
    if (!shown) {
      x = tx; y = ty;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      shown = true;
      dot.classList.add('is-visible');
    }
    if (!frame) frame = requestAnimationFrame(render);
  }
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', hideDot);
  document.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') hideDot(); }, { passive: true });
  document.addEventListener('keydown', event => { if (event.key === 'Tab' || event.key === 'Escape') { hideDot(); root.classList.remove('lm-intro-active'); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hideDot(); });
  window.addEventListener('blur', hideDot);
  const sync = () => {
    hideDot();
    if (reduced.matches) root.classList.remove('lm-intro-active');
  };
  if (fine.addEventListener) fine.addEventListener('change', sync);
  if (reduced.addEventListener) reduced.addEventListener('change', sync);
})();
