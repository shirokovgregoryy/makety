// The questions and topic links also work without JavaScript.
(() => {
  const help = document.querySelector('.buyer-help');
  const nav = help.querySelector('.help-index');
  const picker = nav.querySelector('select');
  const input = help.querySelector('#help-query');
  const clear = help.querySelector('#help-clear');
  const status = help.querySelector('#help-status');
  const empty = help.querySelector('#help-empty');
  const normalize = text => text.toLowerCase().replaceAll('ё','е')
    .replace(/[^а-яa-z0-9]+/g,' ').trim();
  const topics = Array.from(nav.querySelectorAll('a'), link => {
    const section = document.getElementById(link.hash.slice(1));
    picker.add(new Option(link.textContent, link.hash));
    const items = Array.from(section.querySelectorAll('details'), row => ({
      row,
      text:normalize([link.textContent, row.textContent, row.dataset.keywords].join(' ')),
      before:row.open
    }));
    return { link, section, items };
  });

  let current;
  function updateIndex() {
    const line = parseFloat(getComputedStyle(topics[0].section).scrollMarginTop) + 16;
    let active;
    for (const topic of topics) {
      if (topic.section.hidden) continue;
      if (!active || topic.section.getBoundingClientRect().top <= line) active = topic;
    }
    if (current === active) return;
    current?.link.removeAttribute('aria-current');
    active?.link.setAttribute('aria-current', 'location');
    current = active;
  }

  const plurals = new Intl.PluralRules('ru');
  const labels = { one:'вопрос', few:'вопроса', many:'вопросов' };
  let searching = false;
  function filter() {
    const query = normalize(input.value);
    const words = query.split(' ').filter(Boolean);
    let count = 0;
    for (const {section, items} of topics) {
      let found = false;
      for (const item of items) {
        if (!searching) item.before = item.row.open;
        const matches = words.every(word => item.text.includes(word));
        item.row.hidden = !matches;
        if (query) item.row.open = matches;
        else if (searching) item.row.open = item.before;
        if (matches) {
          found = true;
          count++;
        }
      }
      section.hidden = !found;
    }
    searching = Boolean(query);
    clear.hidden = !input.value;
    empty.hidden = count > 0;
    status.textContent = searching ? count + ' ' + labels[plurals.select(count)] : '';
    updateIndex();
  }
  function reset() {
    input.value = '';
    filter();
  }
  function clearAndFocus() {
    reset();
    input.focus();
  }
  clear.addEventListener('click', clearAndFocus);
  empty.querySelector('button').addEventListener('click', clearAndFocus);
  input.addEventListener('input', filter);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && searching) {
      const result = help.querySelector('.help-section:not([hidden]) details:not([hidden]) summary');
      if (result) result.focus();
      else empty.querySelector('button').focus();
    }
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      clearAndFocus();
    }
  });

  function reveal(hash, navigate) {
    const topic = topics.find(t => t.link.hash === hash);
    if (!topic) return;
    if (input.value) reset();
    topic.items[0].row.open = true;
    if (navigate) {
      topic.section.querySelector('h2').focus({preventScroll:true});
      topic.section.scrollIntoView({block:'start'});
    }
    updateIndex();
  }
  const jumpLinks = document.querySelectorAll('.topic-links a, footer a[href="help.html#delivery"]');
  for (const link of jumpLinks) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      reveal(link.hash, location.hash === link.hash);
    });
  }
  picker.addEventListener('change', () => {
    const hash = picker.value;
    picker.selectedIndex = 0;
    if (!hash) return;
    if (hash === location.hash) reveal(hash,true);
    else location.hash = hash;
  });
  window.addEventListener('hashchange', () => reveal(location.hash,true));
  window.addEventListener('scroll',updateIndex,{passive:true});
  window.addEventListener('resize',updateIndex);
  help.querySelector('.help-search').hidden = false;
  nav.querySelector('.topic-picker').hidden = false;
  nav.classList.add('enhanced');
  filter();
  reveal(location.hash, true);
})();
