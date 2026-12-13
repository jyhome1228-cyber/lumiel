(() => {
  'use strict';

  const list = document.querySelector('#news-list');
  const detail = document.querySelector('#news-detail');
  if (!list && !detail) return;

  const labels = { notice: '공지사항', press: '보도자료', research: '연구개발' };
  const search = document.querySelector('#news-search');
  const input = document.querySelector('#keyword');
  const count = document.querySelector('#news-count');
  const pagination = document.querySelector('#news-pagination');
  const filters = [...document.querySelectorAll('[data-category]')];
  const pageSize = 9;
  let data = [];
  let loaded = false;
  let category = 'all';
  let keyword = '';
  let page = 1;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function emptyState(root, title, description, action) {
    const box = element('div', 'news-empty');
    const mark = element('span', 'news-empty-mark');
    mark.setAttribute('aria-hidden', 'true');
    mark.append(element('i'), element('i'), element('i'));
    box.append(mark, element('h3', '', title), element('p', '', description));
    if (action) {
      const button = element('button', 'button', action.label);
      button.type = 'button';
      button.addEventListener('click', action.run);
      box.append(button);
    }
    root.replaceChildren(box);
    root.setAttribute('aria-busy', 'false');
  }

  function valid(item) {
    return item && typeof item.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(item.id)
      && typeof item.title === 'string' && item.title.trim()
      && typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
      && Number.isFinite(Date.parse(item.date))
      && new Date(item.date).toISOString().slice(0, 10) === item.date
      && Object.hasOwn(labels, item.category) && item.published === true;
  }

  function dateNode(date) {
    const time = element('time', 'news-date', date.replaceAll('-', '.'));
    time.dateTime = date;
    return time;
  }

  function updateFilters() {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
  }

  function resetSearch() {
    category = 'all';
    keyword = '';
    page = 1;
    input.value = '';
    updateFilters();
    render();
    input.focus({ preventScroll: true });
  }

  function render() {
    if (!loaded) return;
    const filtered = data.filter(item =>
      (category === 'all' || item.category === category)
      && [item.title, item.summary, ...(Array.isArray(item.body) ? item.body : [])]
        .join(' ').toLocaleLowerCase().includes(keyword)
    );
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pages);
    count.textContent = '총 ' + filtered.length + '건';
    list.replaceChildren();

    if (!filtered.length) {
      const isFiltered = keyword || category !== 'all';
      emptyState(
        list,
        keyword ? '검색 결과가 없습니다.' : category !== 'all' ? '해당 분류의 소식이 없습니다.' : '새로운 소식을 준비하고 있습니다.',
        isFiltered ? '검색어와 분류를 바꾸거나 전체 소식을 확인해 주세요.' : '확정된 기업 활동과 연구개발 소식을 이곳에서 전합니다.',
        isFiltered ? { label: '전체 소식 보기', run: resetSearch } : null
      );
    } else {
      filtered.slice((page - 1) * pageSize, page * pageSize).forEach(item => {
        const link = element('a', 'news-row');
        link.href = 'news-detail.html?id=' + encodeURIComponent(item.id);
        const meta = element('div', 'news-meta');
        meta.append(element('span', 'news-category', labels[item.category]), dateNode(item.date));
        const copy = element('div', 'news-copy');
        copy.append(element('h3', '', item.title));
        if (typeof item.summary === 'string' && item.summary) copy.append(element('p', '', item.summary));
        const more = element('span', 'news-more', '보기');
        more.setAttribute('aria-hidden', 'true');
        link.append(meta, copy, more);
        list.append(link);
      });
    }

    pagination.replaceChildren();
    if (pages > 1) {
      const pageButton = (label, number, disabled) => {
        const button = element('button', '', label);
        button.type = 'button';
        button.disabled = disabled;
        button.addEventListener('click', () => {
          page = number;
          render();
          list.focus({ preventScroll: true });
          list.scrollIntoView({ block: 'start' });
        });
        return button;
      };
      const position = element('span', '', page + ' / ' + pages);
      position.setAttribute('aria-label', '전체 ' + pages + '페이지 중 ' + page + '페이지');
      pagination.append(pageButton('이전', page - 1, page === 1), position, pageButton('다음', page + 1, page === pages));
    }
    list.setAttribute('aria-busy', 'false');
  }

  function showDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const item = data.find(record => record.id === id);
    if (!item) {
      emptyState(detail, '게시물을 찾을 수 없습니다.', '주소를 확인하거나 목록에서 다른 소식을 살펴보세요.');
      return;
    }
    document.title = item.title + ' | LUMIEL';
    detail.replaceChildren(element('p', 'news-category', labels[item.category]), element('h2', '', item.title), dateNode(item.date));
    const body = element('div', 'news-body');
    if (Array.isArray(item.body)) item.body.forEach(text => {
      if (typeof text === 'string') body.append(element('p', '', text));
    });
    detail.append(body);
    detail.setAttribute('aria-busy', 'false');
  }

  async function loadNews() {
    const root = list || detail;
    root.setAttribute('aria-busy', 'true');
    root.replaceChildren(element('p', 'news-empty', '소식을 불러오는 중입니다.'));
    try {
      const response = await fetch('data/news.json');
      if (!response.ok) throw new Error('News request failed');
      const raw = await response.json();
      if (!Array.isArray(raw)) throw new Error('Invalid news data');
      data = raw.filter(valid).sort((a, b) => b.date.localeCompare(a.date));
      loaded = true;
      if (list) render(); else showDetail();
    } catch {
      loaded = false;
      if (count) count.textContent = '';
      if (pagination) pagination.replaceChildren();
      emptyState(root, '소식을 불러오지 못했습니다.', '잠시 후 다시 시도해 주세요.', { label: '다시 불러오기', run: loadNews });
    }
  }

  if (list) {
    filters.forEach(button => button.addEventListener('click', () => {
      category = button.dataset.category;
      page = 1;
      updateFilters();
      render();
    }));
    search.addEventListener('submit', event => {
      event.preventDefault();
      keyword = input.value.trim().toLocaleLowerCase();
      page = 1;
      render();
    });
    input.addEventListener('input', () => {
      if (input.value === '' && keyword) {
        keyword = '';
        page = 1;
        render();
      }
    });
  }
  loadNews();
})();
