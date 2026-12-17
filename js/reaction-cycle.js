(() => {
  const steps = document.querySelector('.lm-steps');
  const toggle = document.querySelector('.reaction-controls button');
  if (!steps || !toggle || !window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, paused = false, timer, index = 0;
  const cards = [...steps.querySelectorAll('article')];
  function advance() {
    cards.forEach((el,i) => el.classList.toggle('lm-active',i === index));
    index = (index + 1) % cards.length;
  }
  function sync() {
    clearInterval(timer);
    steps.classList.toggle('lm-paused',paused);
    toggle.hidden = reduced.matches;
    toggle.textContent = paused ? '모션 재생' : '모션 일시정지';
    if (!visible || document.hidden || reduced.matches) {
      cards.forEach(el => el.classList.remove('lm-active'));
      index = 0;
    } else if (!paused) {
      advance();
      timer = setInterval(advance,1900);
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold:0.1}).observe(steps);
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange',sync);
})();