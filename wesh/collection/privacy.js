// The full document and its anchor links are available without scripting.
(() => {
  const nav = document.querySelector('.policy-nav');
  const toggle = document.getElementById('policy-toggle');
  const list = document.getElementById('policy-links');
  const print = document.getElementById('policy-print');
  const narrow = matchMedia('(max-width:48rem)');
  const sections = Array.from(list.querySelectorAll('a'), link => ({
    link, title:document.getElementById(link.hash.slice(1))
  }));
  let current;
  function markSection() {
    limitMenu();
    const line = parseFloat(getComputedStyle(sections[0].title).scrollMarginTop) + 24;
    let active = sections[0];
    for (const section of sections) {
      if (section.title.getBoundingClientRect().top > line) break;
      active = section;
    }
    // Short final sections can reach the bottom before reaching the sticky header.
    if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1)
      active = sections.at(-1);
    if (active === current) return;
    current?.link.removeAttribute('aria-current');
    current = active;
    current.link.setAttribute('aria-current', 'location');
  }
  function limitMenu() {
    if (narrow.matches && !list.hidden) {
      nav.style.setProperty('--menu-bottom', nav.getBoundingClientRect().bottom + 'px');
    }
  }
  function expand(open) {
    list.hidden = narrow.matches && !open;
    toggle.setAttribute('aria-expanded', String(!list.hidden));
    // On short screens move the contents bar up before scrolling inside it.
    if (narrow.matches && open && nav.getBoundingClientRect().bottom + list.scrollHeight + 12 > innerHeight) {
      nav.scrollIntoView({block:'start', behavior:'instant'});
    }
    limitMenu();
  }
  function layout() {
    toggle.hidden = !narrow.matches;
    expand(false);
    markSection();
  }
  toggle.addEventListener('click', () => expand(list.hidden));
  list.addEventListener('click', event => {
    if (!event.target.closest('a') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    expand(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && narrow.matches && !list.hidden) {
      expand(false);
      toggle.focus({preventScroll:true});
    }
  });
  function dismiss(event) {
    if (narrow.matches && !list.hidden && !nav.contains(event.target)) expand(false);
  }
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  print.hidden = false;
  print.addEventListener('click', () => {
    expand(false);
    window.print();
  });
  nav.classList.add('ready');
  narrow.addEventListener('change', layout);
  window.addEventListener('scroll', markSection, {passive:true});
  window.addEventListener('resize', markSection);
  window.addEventListener('pageshow', markSection);
  layout();
})();
