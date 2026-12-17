(() => {
  'use strict';
  const form = document.querySelector('#inquiry-form');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const types = { business: '사업 문의', technology: '기술 협력', research: '공동 연구', ir: '기업·IR 자료 요청', other: '기타·신규 산업 적용 제안' };
  const fields = { water: '정수기 필터·수처리', marine: '선박·해양', architecture: '건축자재·기능성 표면', living: '방충망 등 생활 소재', other: '기타·신규 산업 적용 제안' };
  const choose = (type, field) => {
    if (Object.hasOwn(types, type)) form.elements.type.value = type;
    if (Object.hasOwn(fields, field)) form.elements.industry.value = field;
    const selected = [types[form.elements.type.value], fields[form.elements.industry.value]].filter(Boolean);
    let context = document.querySelector('.inquiry-context');
    if (!selected.length) { if (context) context.remove(); return; }
    if (!context) {
      context = document.createElement('p');
      context.className = 'inquiry-context';
      context.setAttribute('aria-live','polite');
      document.querySelector('.contact-availability').prepend(context);
    }
    context.textContent = '선택한 문의: ' + selected.join(' · ');
  };
  choose(params.get('type'), params.get('field'));
  document.querySelectorAll('[data-inquiry-type]').forEach(link => {
    link.addEventListener('click', event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) choose(link.dataset.inquiryType, form.elements.industry.value);
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#contact-status').textContent = '현재 온라인 문의 접수를 운영하지 않습니다. 문의가 전송되지 않았습니다.';
  });
})();
