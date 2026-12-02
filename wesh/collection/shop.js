const photoDir = '../photos/';
const collage = photoDir + '03-navy-fleece-collage.svg';
const sizes = ['XS', 'S', 'M', 'L'];
// A frame may isolate a single view inside the owner's contact sheet.
// Rectangles are in source pixels, with a 3:4 aspect ratio.
const sheet = (x, y, width) => ({src:collage, crop:[x,y,width], width:853, height:1280});
const photo = name => ({src:photoDir + name});
const products = [
  {id:'fleece', name:'Флис на молнии', brand:'The North Face', group:'Мужчинам', color:'Индиго', hex:'#282a3a', price:3900, sizes, front:photo('04-navy-fleece-hanger.svg'), back:sheet(10,115,510)},
  {id:'denim', name:'Прямые джинсы', group:'Мужчинам', color:'Графит', hex:'#3e3b36', price:3200, sizes, front:sheet(5,613,485), back:sheet(542,875,308)},
  {id:'beanie', name:'Шапка бини', group:'Мужчинам', color:'Чёрный', hex:'#272522', price:1200, sizes:['Единый'], front:sheet(620,0,183), back:sheet(208,0,157)},
  {id:'sneakers', name:'Замшевые кроссовки', group:'Мужчинам', color:'Серый', hex:'#998d7d', price:4500, sizes:['39','40','41','42'], front:sheet(649,1010,201), back:sheet(292,1005,205)},
  {id:'white', name:'Флис с узором', brand:'The North Face', group:'Женщинам', color:'Молочный', hex:'#dcd5c7', price:3400, sizes, front:photo('05-white-fleece-on-person.svg'), back:{...photo('05-white-fleece-on-person.svg'),crop:[538,252,365],width:960,height:1280}},
  {id:'trench', name:'Светлый тренч', group:'Женщинам', color:'Песочный', hex:'#c9b79f', price:5700, sizes, front:null, back:null},
  {id:'hoodie', name:'Худи с вышивкой', brand:'Adidas', group:'Мужчинам', color:'Чёрный', hex:'#272522', price:2900, sizes, front:photo('01-hoodie-hanger.svg'), back:photo('02-hoodie-on-person.svg')},
  {id:'taupe', name:'Флис с капюшоном', brand:'The North Face', group:'Женщинам', color:'Тауп', hex:'#938171', price:3600, sizes, front:photo('06-taupe-fleece-hanger.svg'), back:{...photo('06-taupe-fleece-hanger.svg'),crop:[307,290,410],width:960,height:1280}}
];
const groups = ['Все','Женщинам','Мужчинам','Детям'];
const get = id => document.getElementById(id);
const find = id => products.find(product => product.id === id);
const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
const drawer = get('drawer');
const searchPanel = get('search-panel');
const onCatalogPage = Boolean(get('listing'));
const body = get('panel-body');
let category = 'Все', sizeFilter = '', colorFilter = '', query = '';
function read(key) {
  try { const value = JSON.parse(localStorage.getItem('vesh.collection.' + key)); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
let cart = read('cart').filter(row => row && find(row.id)?.sizes.includes(row.size) && Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99);
let saved = new Set(read('saved').filter(id => find(id)));
function sync() {
  document.querySelectorAll('[data-count]').forEach(el => {
    el.textContent = el.dataset.count === 'cart' ? cart.reduce((n,row) => n + row.qty,0) : saved.size;
  });
  const badge = document.querySelector('.cart-total');
  badge.hidden = badge.textContent === '0';
  badge.parentElement.setAttribute('aria-label', 'Корзина, количество: ' + badge.textContent);
  try {
    localStorage.setItem('vesh.collection.cart', JSON.stringify(cart));
    localStorage.setItem('vesh.collection.saved', JSON.stringify([...saved]));
  } catch { /* The demo still works in memory when storage is unavailable. */ }
}
function media(view, extra = '') {
  if (!view) return extra ? '' : '<span class="media product-placeholder">Фото готовится</span>';
  let style = '';
  if (view.crop) {
    const [x,y,w] = view.crop, h = w * 4/3;
    style = 'width:' + (100*view.width/w) + '%;height:' + (100*view.height/h) + '%;left:' + (-100*x/w) + '%;top:' + (-100*y/h) + '%';
  }
  return `<span class="media ${extra}"><img class="${view.crop ? '' : 'full'}" src="${view.src}" alt="" loading="lazy" style="${style}"></span>`;
}
function sizeButtons(p) {
  return p.sizes.map(s => `<button data-add="${p.id}" data-size="${s}" aria-label="Добавить: ${p.name}, размер ${s}">${s}</button>`).join('');
}
function card(p) {
  return `<article class="card"><div class="frame"><button class="pic" data-detail="${p.id}" aria-label="Рассмотреть: ${p.name}">${media(p.front)}${media(p.back,'alternate')}</button><button class="quick-plus" data-quick="${p.id}" aria-label="Добавить в корзину: ${p.name}">+</button></div>
    <button class="card-name text-link" data-detail="${p.id}" title="${p.name}">${p.name}</button>
    <span class="price">${money(p.price)}</span><span class="swatch" style="background:${p.hex}" title="${p.color}" aria-label="Цвет: ${p.color}" role="img"></span></article>`;
}
function matchesQuery(product, term) {
  const text = [product.name, product.brand, product.color].join(' ').toLocaleLowerCase('ru');
  return term.trim().toLocaleLowerCase('ru').split(/\s+/).every(word => text.includes(word));
}
function showSuggestions() {
  const term = get('header-search').elements.q.value.trim();
  const items = term ? products.filter(p => matchesQuery(p, term)) : ['fleece','white','hoodie','taupe'].map(find);
  get('suggest-label').textContent = term ? 'По вашему запросу' : 'Из подборки';
  get('suggest-items').innerHTML = items.slice(0,4).map(p =>
    `<button class="suggestion" data-detail="${p.id}">${thumbnail(p)}<span>${p.name}<small>${p.brand || p.color}</small></span><span class="price">${money(p.price)}</span></button>`
  ).join('') || '<p>Ничего не найдено. Попробуйте другой бренд или цвет.</p>';
  get('search-status').textContent = term ? 'Найдено: ' + items.length : '';
}
get('header-search').addEventListener('input', showSuggestions);
searchPanel.addEventListener('toggle', event => {
  if (event.newState === 'open') {
    showSuggestions();
    get('header-search').elements.q.focus({preventScroll:true});
  }
});
showSuggestions();
const arrivalIds = ['white','hoodie','taupe'];
let newArrivals = new URLSearchParams(location.search).get('edit') === 'new';
function renderCatalog() {
  let result = products.filter(p => (category === 'Все' || p.group === category) &&
    (!sizeFilter || p.sizes.includes(sizeFilter)) && (!colorFilter || p.color === colorFilter) &&
    matchesQuery(p, query) && (!newArrivals || arrivalIds.includes(p.id)));
  if (get('sort').value !== 'default') {
    const direction = get('sort').value === 'asc' ? 1 : -1;
    result.sort((a,b) => direction * (a.price-b.price));
  }
  get('catalog-total').textContent = 'Моделей в макете: ' + result.length;
  get('listing').innerHTML = result.map(card).join('');
  get('no-results').hidden = result.length > 0;
  const criteria = [newArrivals && 'Новые поступления', query && 'Поиск «' + query + '»',sizeFilter && 'Размер ' + sizeFilter,colorFilter].filter(Boolean);
  get('criteria').textContent = criteria.join(' · ');
  get('criteria').hidden = !criteria.length;
  get('filters-button').textContent = (sizeFilter || colorFilter) ? 'Фильтры (' + [sizeFilter,colorFilter].filter(Boolean).length + ')' : 'Фильтры +';
  get('categories').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === category)));
}
function reset(group = 'Все') {
  newArrivals = false; category = group; sizeFilter = ''; colorFilter = ''; query = '';
  renderCatalog();
}
function columns(n) {
  get('listing').dataset.cols = n;
  document.querySelectorAll('[data-cols]:is(button)').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cols === String(n))));
}
function panel(title, html) {
  if (searchPanel.matches(':popover-open')) searchPanel.hidePopover();
  const wasOpen = drawer.open;
  get('panel-title').textContent = title;
  body.innerHTML = html;
  drawer.scrollTop = 0;
  if (!wasOpen) drawer.showModal();
}
function detail(p) {
  panel(p.name, `<div class="frame detail-photo">${media(p.front)}</div>
    <p>${p.brand || p.group} · ${p.color}</p><p class="price">${money(p.price)}</p>
    <p class="label">Выбрать размер</p><div class="sizes">${sizeButtons(p)}</div>
    <button class="under" data-save="${p.id}" aria-pressed="${saved.has(p.id)}">${saved.has(p.id) ? 'Убрать из избранного' : 'В избранное'}</button>
    <a class="under" href="help.html#sizes">Замеры и состояние вещей</a><p class="muted">Размеры и цена приведены для примерки интерфейса.</p>`);
}
function thumbnail(p) { return '<span class="thumb">' + media(p.front) + '</span>'; }
function showCart() {
  if (!cart.length) { panel('Корзина','<p>В корзине пока пусто.</p><a class="under" data-jump href="catalog.html#catalog">Перейти в каталог</a>'); return; }
  const rows = cart.map(({id,size,qty},i) => {
    const p = find(id);
    return `<div class="row">${thumbnail(p)}<div><div class="line"><b>${p.name}</b><span class="price">${money(p.price*qty)}</span></div><p class="muted">Размер ${size}</p>
     <div class="line"><div class="quant"><button data-change="-1" data-row="${i}" aria-label="Уменьшить количество">−</button><span>${qty}</span><button data-change="1" data-row="${i}" aria-label="Увеличить количество" ${qty >= 99 ? 'disabled' : ''}>+</button></div><button data-remove="${i}" class="under">Убрать</button></div></div></div>`;
  }).join('');
  const total = cart.reduce((n,row) => n + find(row.id).price * row.qty,0);
  panel('Корзина', rows + `<div class="line"><span>Итого</span><strong class="price">${money(total)}</strong></div><button class="primary" data-checkout>Оформить заказ</button><p class="muted">Демонстрационный заказ. Оплата отключена.</p>`);
}
function add(id,size) {
  const p = find(id);
  if (!p || !p.sizes.includes(size)) return;
  const row = cart.find(r => r.id === id && r.size === size);
  if (row) row.qty = Math.min(99,row.qty + 1); else cart.push({id,size,qty:1});
  sync(); showCart();
}
function options(values, selected) {
  return values.map(v => `<option value="${v}" ${v === selected ? 'selected' : ''}>${v || 'Все'}</option>`).join('');
}
function openPanel(type) {
  if (type === 'cart') return showCart();
  if (type === 'saved') return panel('Избранное', saved.size ? [...saved].map(id => {
    const p = find(id); return `<div class="row">${thumbnail(p)}<div><button class="under" data-detail="${id}">${p.name}</button><p>${money(p.price)}</p><button data-unsave="${id}">Убрать</button></div></div>`;
  }).join('') : '<p>Здесь появятся вещи, которые вы сохраните из карточки.</p>');
  if (type === 'profile') return panel('Профиль', '<p>Ваши сохранённые вещи на этом устройстве.</p><button class="under" data-panel="saved">Избранное (' + saved.size + ')</button>');
  if (type === 'menu') return panel('Меню', '<nav class="menu-list">' + document.querySelector('.mast nav').innerHTML + '</nav>');
  if (type === 'filters') {
    panel('Фильтры', `<form id="filter-form" class="fields"><label>Размер<select name="size">${options(['',...new Set(products.flatMap(p => p.sizes))],sizeFilter)}</select></label><label>Цвет<select name="color">${options(['',...new Set(products.map(p => p.color))],colorFilter)}</select></label><button class="primary">Показать вещи</button><button type="button" class="under" data-clear-filters>Сбросить фильтры</button></form>`);
    return;
  }

}
document.addEventListener('submit', event => {
  const form = event.target;
  if (!['header-search','footer-search','filter-form'].includes(form.id)) return;
  if (!onCatalogPage) return;
  event.preventDefault();
  if (searchPanel.matches(':popover-open')) searchPanel.hidePopover();
  const data = new FormData(form);
  if (form.id !== 'filter-form') { newArrivals = false; category = 'Все'; sizeFilter = ''; colorFilter = ''; query = data.get('q').trim(); }
  else { sizeFilter = data.get('size'); colorFilter = data.get('color'); }
  renderCatalog();
  if (drawer.open) drawer.close();
  get('catalog').scrollIntoView();
  if (form.id !== 'filter-form') get('catalog').querySelector('h1').focus({preventScroll:true});
});
document.addEventListener('click', event => {
  const target = event.target.closest('button,a');
  if (!target) return;
  const d = target.dataset;
  if (d.group) { if (onCatalogPage) reset(d.group); if (drawer.open) drawer.close(); }
  else if ('jump' in d && drawer.open) drawer.close();
  else if (d.panel) openPanel(d.panel);
  else if (d.detail) detail(find(d.detail));
  else if (d.quick) {
    const product = find(d.quick);
    if (product.sizes.length === 1) add(product.id, product.sizes[0]);
    else panel(product.name, thumbnail(product) + '<p>Выберите размер</p><div class="sizes">' + sizeButtons(product) + '</div>');
  }
  else if (d.add) add(d.add,d.size);
  else if (d.cols) columns(d.cols);
  else if (d.save) {
    if (saved.has(d.save)) saved.delete(d.save); else saved.add(d.save);
    sync(); detail(find(d.save)); body.querySelector('[data-save]').focus();
  }
  else if (d.unsave) { saved.delete(d.unsave); sync(); openPanel('saved'); }
  else if ('change' in d || 'remove' in d) {
    const i = Number(d.row ?? d.remove);
    if (d.change) cart[i].qty += Number(d.change);
    if (!d.change || cart[i].qty === 0) cart.splice(i,1);
    sync(); showCart();
    (body.querySelector(`[data-row="${i}"][data-change="${d.change}"]:enabled`) || drawer.querySelector('form button')).focus();
  }
  else if ('clearFilters' in d) { sizeFilter = ''; colorFilter = ''; renderCatalog(); drawer.close(); }
  else if ('checkout' in d) panel('Оформление', '<p>Вы дошли до конца демонстрационного заказа. Заказ не отправлен, оплата не требуется.</p><button data-panel="cart" class="primary">Вернуться в корзину</button>');
});
if (get('catalog-preview')) {
  const params = new URLSearchParams(location.search);
  if (params.has('q') || params.has('group')) location.replace('catalog.html' + location.search + '#catalog');
  const previewFilters = get('preview-categories');
  const previewGroups = groups.filter(group => group === 'Все' || products.some(p => p.group === group));
  previewFilters.innerHTML = previewGroups.map(group =>
    `<button type="button" data-preview-group="${group}" aria-controls="catalog-preview">${group}</button>`
  ).join('');
  const rail = get('catalog-preview');
  const more = get('rail-more');
  const catalogLink = document.querySelector('.catalog-more a');
  let currentMatches = [];
  function updateArrows() {
    get('rail-prev').disabled = rail.scrollLeft < 2;
    get('rail-next').disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  function moveTo(left) {
    rail.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function moveByCard(direction) {
    const item = rail.firstElementChild;
    if (item) moveTo(rail.scrollLeft + direction * (item.offsetWidth + parseFloat(getComputedStyle(rail).columnGap)));
  }
  get('rail-prev').onclick = () => moveByCard(-1);
  get('rail-next').onclick = () => moveByCard(1);
  rail.addEventListener('scroll', updateArrows, {passive:true});
  new ResizeObserver(updateArrows).observe(rail);
  more.onclick = () => {
    const start = rail.children.length;
    rail.insertAdjacentHTML('beforeend',currentMatches.slice(start).map(card).join(''));
    const firstNew = rail.children[start];
    more.hidden = true;
    catalogLink.hidden = false;
    if (firstNew) {
      firstNew.querySelector('button').focus({preventScroll:true});
      moveTo(firstNew.offsetLeft);
    }
    updateArrows();
  };
  function renderPreview(group) {
    const matching = group === 'Все' ? products : products.filter(p => p.group === group);
    const selected = matching.slice(0, 6);
    get('catalog-preview').innerHTML = selected.map(card).join('');
    currentMatches = matching;
    more.hidden = selected.length >= matching.length;
    catalogLink.hidden = !more.hidden;
    rail.scrollLeft = 0;
    updateArrows();
    previewFilters.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.previewGroup === group)));
    document.querySelector('.catalog-more a').href = group === 'Все'
      ? 'catalog.html' : 'catalog.html?group=' + encodeURIComponent(group) + '#catalog';
  }
  previewFilters.addEventListener('click', event => {
    const button = event.target.closest('[data-preview-group]');
    if (button) renderPreview(button.dataset.previewGroup);
  });
  renderPreview('Все');
  get('capsule-items').innerHTML = ['taupe','white','fleece'].map(id => card(find(id))).join('');
  get('edit-items').innerHTML = products.slice(0,4).map(card).join('');
}
if (onCatalogPage) {
  get('categories').innerHTML = groups.map(g => `<button class="label" data-group="${g}">${g}</button>`).join('');
  get('sort').onchange = renderCatalog;
  get('clear').onclick = () => reset();
  let userSetColumns = false;
  document.querySelectorAll('button[data-cols]').forEach(b => b.addEventListener('click', () => { userSetColumns = true; }));
  const phone = matchMedia('(max-width:680px)');
  phone.addEventListener('change', () => { if (!userSetColumns) columns(phone.matches ? 2 : 4); });
  columns(phone.matches ? 2 : 4);
  query = new URLSearchParams(location.search).get('q')?.trim() || '';
  const initialGroup = new URLSearchParams(location.search).get('group');
  if (groups.includes(initialGroup)) category = initialGroup;
  renderCatalog();
}
sync();
