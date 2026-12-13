(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#gnb');
  const header = document.querySelector('.header');
  if (!menu || !nav || !header) return;
  const mobile = matchMedia('(max-width: 900px)');
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
  const setOpen = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  menu.addEventListener('click', () => setOpen(!isOpen()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setOpen(false);
  });
  header.addEventListener('focusout', event => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  mobile.addEventListener('change', () => setOpen(false));
})();
