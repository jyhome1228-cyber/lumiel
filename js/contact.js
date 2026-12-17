(() => {
  const panel = document.querySelector('.proposal');
  if (!panel) return;
  const [type, field] = panel.querySelectorAll('select');
  const message = panel.querySelector('textarea');
  const copy = panel.querySelector('#copy-proposal');
  const status = panel.querySelector('#contact-status');
  const fallback = panel.querySelector('#copy-fallback');
  const params = new URLSearchParams(location.search);
  type.value = params.get('type') || (location.hash === '#ir-request' ? 'ir' : '');
  field.value = params.get('field') || '';
  if (type.selectedIndex < 0) type.selectedIndex = 0;
  if (field.selectedIndex < 0) field.selectedIndex = 0;
  const updatePrompt = () => {
    message.placeholder = type.value === 'ir'
      ? '소속 기관, 자료 이용 목적, 관심 사업 분야와 필요한 IR 자료를 작성해 주세요.'
      : '문의 목적과 세부 내용을 작성해 주세요.';
  };
  updatePrompt();
  if (location.hash === '#ir-request') {
    history.replaceState(null, '', location.pathname + location.search + '#inquiry-form-area');
    requestAnimationFrame(() => document.getElementById('inquiry-form-area')?.scrollIntoView());
  }
  const reset = () => {
    status.textContent = '';
    fallback.hidden = true;
    fallback.value = '';
  };
  panel.addEventListener('input', reset);
  type.addEventListener('change', updatePrompt);
  document.querySelectorAll('[data-inquiry-type]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      type.value = link.dataset.inquiryType;
      updatePrompt();
      reset();
    });
  });
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    reset();
    if (!message.value.trim()) {
      status.textContent = '문의 내용을 먼저 작성해 주세요.';
      message.focus();
      return;
    }
    const text = [type.value && '문의 유형  ' + type.selectedOptions[0].text,
      field.value && '관심 분야  ' + field.selectedOptions[0].text,
      message.value.trim()].filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = '복사했습니다. 온라인 접수는 준비 중입니다.';
    } catch {
      fallback.value = text;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = '아래 내용을 직접 복사해 주세요.';
    }
  });
})();