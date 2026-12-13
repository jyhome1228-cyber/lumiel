(() => {
  'use strict';
  const target = new URL('business.html', location.href);
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target.href);
})();
