(() => {
  'use strict';
  const form = document.querySelector('#inquiry-form');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const type = params.get('type');
  const field = params.get('field');
  const types = { business: '사업 문의', technology: '기술 협력', research: '공동 연구', ir: '기업·IR 자료 요청' };
  const fields = { water: '정수기 필터·수처리', marine: '선박·해양', architecture: '건축자재·기능성 표면', living: '방충망 등 생활 소재' };
  const selected = [];
  if (Object.hasOwn(types, type)) {
    form.elements.type.value = type;
    selected.push(types[type]);
  }
  if (Object.hasOwn(fields, field)) {
    form.elements.industry.value = field;
    selected.push(fields[field]);
  }
  if (selected.length) {
    const context = document.createElement('p');
    context.className = 'inquiry-context';
    context.textContent = '선택한 문의: ' + selected.join(' · ');
    document.querySelector('.contact-availability').prepend(context);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#contact-status').textContent = '현재 온라인 문의 접수를 운영하지 않습니다. 문의가 전송되지 않았습니다.';
  });
})();
