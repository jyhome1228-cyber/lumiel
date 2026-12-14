(() => {
  'use strict';
  document.querySelectorAll('img[data-fallback]').forEach(image => {
    const fallback = () => {
      const source = image.dataset.fallback;
      if (!source) return;
      delete image.dataset.fallback;
      // A responsive <source> otherwise keeps selecting the failed photograph.
      const picture = image.closest('picture');
      if (picture) picture.querySelectorAll('source').forEach(item => item.remove());
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
      image.src = source;
      image.alt = '산업 분야 개념 일러스트';
      const figure = image.closest('figure');
      const caption = figure && figure.querySelector('figcaption');
      if (caption) {
        const label = caption.querySelector('span');
        caption.replaceChildren();
        if (label) caption.append(label);
        caption.append(document.createTextNode('산업 분야 개념 이미지'));
      }
    };
    image.addEventListener('error', fallback, { once: true });
    if (image.complete && !image.naturalWidth) fallback();
  });
})();
