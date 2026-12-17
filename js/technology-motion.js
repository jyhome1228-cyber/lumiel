(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = document.querySelectorAll('.lm-steps article, .lm-data figure, .lm-charts article, .lm-grid article');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-playing');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(target => observer.observe(target));
  }

  // Keep native details/summary semantics; enhance the height transition when supported.
  document.querySelectorAll('.tech-faq-items details').forEach(details => {
    const summary = details.querySelector('summary');
    const answer = details.querySelector('.tech-faq-answer');
    if (!summary || !answer || typeof answer.animate !== 'function') return;
    let current = null;
    function settle(open) {
      details.open = open;
      delete details.dataset.faqClosing;
      answer.style.removeProperty('overflow');
    }
    summary.addEventListener('click', event => {
      if (reduced.matches) {
        if (current) {
          const previous = current;
          current = null;
          previous.animation.cancel();
          settle(previous.open);
        }
        return;
      }
      event.preventDefault();
      const opening = current ? !current.open : !details.open;
      const start = details.open ? answer.getBoundingClientRect().height : 0;
      if (current) {
        const previous = current;
        current = null;
        previous.animation.cancel();
      }
      details.open = true;
      if (opening) delete details.dataset.faqClosing;
      else details.dataset.faqClosing = '';
      answer.style.overflow = 'hidden';
      const end = opening ? answer.scrollHeight : 0;
      const animation = answer.animate(
        [{height: start + 'px'}, {height: end + 'px'}],
        {duration: 340, easing: 'cubic-bezier(.22,.65,.25,1)', fill: 'both'}
      );
      const state = {animation, open: opening};
      current = state;
      animation.onfinish = () => {
        if (current !== state) return;
        current = null;
        settle(opening);
        animation.cancel();
      };
    });
  });
})();
