// This is a notice, not a consent record. Keep only the revision the visitor dismissed.
(() => {
  const key = 'vesh.collection.storageNotice';
  const revision = '1';
  const footerLink = document.querySelector('[data-cookie-info]');
  const root = document.documentElement;
  const bar = document.createElement('aside');
  bar.hidden = true;
  bar.id = 'cookie-notice';
  bar.className = 'cookie-notice';
  bar.setAttribute('aria-label', 'Файлы cookie и данные сайта');
  bar.innerHTML = `
    <p>Мы не используем файлы cookie. Браузер запоминает корзину и избранное.
      <a href="privacy.html#cookies" target="_blank" rel="noopener">Подробнее<span class="sr-label"> о хранении данных (в новой вкладке)</span></a></p>
    <button type="button">Понятно</button>`;
  const done = bar.querySelector('button');
  const reopen = document.createElement('button');
  reopen.type = 'button';
  reopen.className = 'cookie-reopen';
  reopen.textContent = footerLink.textContent;
  reopen.setAttribute('aria-controls', bar.id);
  document.querySelector('.skip').after(bar);
  footerLink.replaceWith(reopen);

  function dismissed() {
    try { return localStorage.getItem(key) === revision; }
    catch { return false; }
  }
  function measure() {
    if (bar.hidden) root.style.removeProperty('--notice-space');
    else root.style.setProperty('--notice-space', bar.offsetHeight + 'px');
  }
  let fromFooter = false;
  function show(open) {
    const returnFocus = !open && fromFooter && bar.contains(document.activeElement);
    bar.hidden = !open;
    measure();
    if (returnFocus) reopen.focus({preventScroll:true});
    if (!open) fromFooter = false;
  }
  function close() {
    show(false);
    try { localStorage.setItem(key, revision); }
    catch { /* With storage disabled the notice can still be closed on this page. */ }
  }
  done.addEventListener('click', close);
  reopen.addEventListener('click', () => {
    fromFooter = true;
    show(true);
    reopen.closest('footer').scrollIntoView({block:'end', behavior:'instant'});
    done.focus({preventScroll:true});
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || bar.hidden) return;
    // Leave Escape to the active menu, search panel or dialog first.
    if (document.querySelector('dialog[open], [popover]:popover-open, [aria-expanded="true"]:not([hidden])')) return;
    close();
  }, {capture:true});
  new ResizeObserver(measure).observe(bar);
  window.addEventListener('storage', event => {
    if (event.key === key && event.newValue === revision) show(false);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && dismissed()) show(false);
  });
  if (location.hash !== '#cookies' && !dismissed()) show(true);
})();
