document.querySelectorAll('.lm-fields details').forEach(card => {
  let preview = false;
  card.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' && !card.open) {
      preview = true;
      card.open = true;
    }
  });
  card.addEventListener('pointerleave', () => {
    if (preview) card.open = false;
    preview = false;
  });
  card.querySelector('summary').addEventListener('click', e => {
    if (preview && e.detail) e.preventDefault();
    preview = false;
  });
  card.addEventListener('keydown', e => {
    if (e.key === 'Escape') card.open = preview = false;
  });
});