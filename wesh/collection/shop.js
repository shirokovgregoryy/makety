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
const money = value => new Intl.NumberFormat('ru-RU').format(value) + '\u00a0₽';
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
  const normalize = s => s.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
  const text = normalize([product.name, product.brand, product.color].join(' '));
  return normalize(term).split(/\s+/).every(word => text.includes(word));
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
const edits = {
  new: {title:'Новые поступления', ids:['white','hoodie','taupe']},
  layers: {title:'Верхний слой', ids:['white','hoodie','taupe','fleece','trench']},
  denim: {title:'Брюки и джинсы', ids:['denim']},
  fleece: {title:'Флис', ids:['fleece','taupe','white']},
  north: {title:'Флис The North Face', ids:['taupe','white','fleece']}
};
const byId = ids => ids.map(find);
const catalogOrder = byId(['taupe','hoodie','white','fleece','denim','beanie','sneakers','trench']);
const unique = values => [...new Set(values)];
const allSizes = unique(products.flatMap(p => p.sizes));
const colors = unique(products.map(p => p.color));
const phone = matchMedia('(max-width:680px)');
let edit = '';

function matching(size = sizeFilter, color = colorFilter) {
  const base = edit ? byId(edits[edit].ids) : catalogOrder;
  return base.filter(p => (category === 'Все' || p.group === category) &&
    (!size || p.sizes.includes(size)) && (!color || p.color === color) && matchesQuery(p, query));
}
function countText(n) {
  return n + (n === 1 ? ' модель' : n >= 2 && n <= 4 ? ' модели' : ' моделей');
}
function renderCatalog(writeURL = true) {
  const result = matching();
  const sort = get('sort').value;
  if (sort !== 'default') {
    const direction = sort === 'asc' ? 1 : -1;
    result.sort((a,b) => direction * (a.price-b.price));
  }
  get('catalog').querySelector('h1').textContent = edit ? edits[edit].title : query ? 'Результаты поиска' : 'Каталог';
  get('catalog-total').textContent = countText(result.length);
  get('listing').innerHTML = result.map(card).join('');
  get('no-results').hidden = result.length > 0;
  const active = {edit: edits[edit]?.title, q: query && '«' + query + '»', size: sizeFilter && 'Размер ' + sizeFilter, color: colorFilter};
  const criteria = get('criteria');
  criteria.replaceChildren();
  for (const [key,label] of Object.entries(active)) {
    if (!label) continue;
    const clear = document.createElement('button');
    clear.dataset.clear = key;
    clear.textContent = key === 'edit' ? 'Весь каталог' : label;
    if (key !== 'edit') clear.setAttribute('aria-label','Убрать фильтр «' + label + '»');
    criteria.append(clear);
  }
  criteria.hidden = !criteria.childElementCount;
  const n = [sizeFilter,colorFilter].filter(Boolean).length;
  get('filters-button').textContent = n ? 'Фильтры (' + n + ')' : 'Фильтры';
  get('categories').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === category)));
  if (writeURL) {
    const params = new URLSearchParams();
    for (const [key,value] of Object.entries({edit,group:category === 'Все' ? '' : category,q:query,size:sizeFilter,color:colorFilter,sort:sort === 'default' ? '' : sort})) {
      if (value) params.set(key,value);
    }
    const url = new URL(location.href);
    url.search = params.toString();
    if (url.href !== location.href) history.pushState(null,'',url);
  }
}
function restoreCatalog() {
  const params = new URLSearchParams(location.search);
  edit = Object.hasOwn(edits,params.get('edit')) ? params.get('edit') : '';
  category = groups.includes(params.get('group')) ? params.get('group') : 'Все';
  query = params.get('q')?.trim() || '';
  sizeFilter = allSizes.includes(params.get('size')) ? params.get('size') : '';
  colorFilter = colors.includes(params.get('color')) ? params.get('color') : '';
  get('sort').value = ['asc','desc'].includes(params.get('sort')) ? params.get('sort') : 'default';
  get('header-search').elements.q.value = query;
  renderCatalog(false);
}
function reset(group = 'Все', term = '') {
  edit = ''; category = group; sizeFilter = ''; colorFilter = ''; query = term;
  get('header-search').elements.q.value = term;
  get('sort').value = 'default';
  renderCatalog();
}
function columns(n) {
  get('listing').dataset.cols = n;
  document.querySelectorAll('button[data-cols]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cols === String(n))));
}
function setViewChoices() {
  const choices = phone.matches ? [1,2] : [2,4];
  document.querySelectorAll('button[data-cols]').forEach((b,i) => {
    const n = choices[i];
    b.dataset.cols = n;
    b.setAttribute('aria-label', n + (n === 1 ? ' колонка' : ' колонки'));
    b.innerHTML = '<span aria-hidden="true">' + '<i></i>'.repeat(n*n) + '</span>';
  });
  columns(choices[1]);
}
function panel(title, html, type = 'standard') {
  drawer.dataset.type = type;
  if (searchPanel.matches(':popover-open')) searchPanel.hidePopover();
  const wasOpen = drawer.open;
  get('panel-title').textContent = title;
  body.innerHTML = html;
  drawer.scrollTop = 0;
  if (!wasOpen) drawer.showModal();
  else drawer.querySelector("form[method=dialog] button").focus({preventScroll:true});
}
function productInfo(p) {
  return `<div class="product-info"><div>
    <p>${p.brand || p.group}</p>
    <span class="muted">${p.color}</span><span aria-hidden="true" class="swatch" style="background:${p.hex}"></span>
  </div><span class="price">${money(p.price)}</span></div>`;
}
function detail(p) {
  const views = [p.front,p.back].filter(Boolean);
  panel(p.name, `<div class="gallery">
    <div class="photos" tabindex="0" role="region" aria-label="Фотографии — ${p.name}">
      ${views.length ? views.map(view => '<div class="frame">' + media(view) + '</div>').join('') : '<div class="frame">' + media(null) + '</div>'}
    </div>
    ${views.length > 1 ? '<div class="photo-steps"><button data-photo="0" aria-label="Первый кадр" aria-pressed="true"></button><button data-photo="1" aria-label="Второй кадр" aria-pressed="false"></button></div>' : ''}
  </div>
  ${productInfo(p)}
  <form id="choose-size" data-product="${p.id}">
    <div class="line"><span>Размер</span><a class="under muted" href="help.html#sizes">Как сверить замеры</a></div>
    <div class="sizes">${p.sizes.map(s => `<label><input name="size" type="radio" required value="${s}" ${p.sizes.length === 1 || sizeFilter === s ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div>
    <button class="primary">Добавить в корзину</button>
  </form>
  <button class="under save-item" data-save="${p.id}" aria-pressed="${saved.has(p.id)}">${saved.has(p.id) ? 'Убрать из избранного' : 'В избранное'}</button>
  <p class="muted">Демонстрационная карточка. Цена и размеры указаны для примера.</p>`, 'product');
  const photos = body.querySelector('.photos');
  photos.addEventListener('scroll', () => {
    const current = Math.round(Math.abs(photos.scrollLeft) / photos.clientWidth);
    body.querySelectorAll('[data-photo]').forEach((b,i) => b.setAttribute('aria-pressed', String(current === i)));
  }, {passive:true});
}
function quickView(p) {
  panel(p.name, `<div class="quick-summary">${thumbnail(p)}<div>${productInfo(p)}
    <button class="under" data-detail="${p.id}">Подробнее о вещи</button></div></div>
    <div class="line"><span>Размер</span><a href="help.html#sizes" class="under muted">Как сверить замеры</a></div>
    <div class="sizes">${sizeButtons(p)}</div>
    <p class="muted">Выберите размер, чтобы добавить вещь в корзину.</p>`, 'quick');
}
function thumbnail(p) { return '<span class="thumb">' + media(p.front) + '</span>'; }
function showCart() {
  if (!cart.length) { panel('Корзина','<p>В корзине пока пусто.</p><a class="under" data-jump href="catalog.html#catalog">Перейти в каталог</a>'); return; }
  const rows = cart.map(({id,size,qty},i) => {
    const p = find(id);
    return `<div class="row">${thumbnail(p)}<div><div class="line"><button class="text-link" data-detail="${p.id}">${p.name}</button><span class="price">${money(p.price*qty)}</span></div><p class="muted">${p.color} · Размер ${size}</p>
     <div class="line"><div class="quant"><button data-change="-1" data-row="${i}" aria-label="Уменьшить количество">−</button><span>${qty}</span><button data-change="1" data-row="${i}" aria-label="Увеличить количество" ${qty >= 99 ? 'disabled' : ''}>+</button></div><button data-remove="${i}" class="under">Убрать</button></div></div></div>`;
  }).join('');
  const total = cart.reduce((n,row) => n + find(row.id).price * row.qty,0);
  panel('Корзина', rows + `<div class="cart-summary"><div class="line"><span>Итого</span><span class="price">${money(total)}</span></div><button class="primary" data-checkout>Оформить заказ</button><p class="muted">Демонстрационный заказ. Оплата отключена.</p></div>`, 'cart');
}
function add(id,size) {
  const p = find(id);
  if (!p || !p.sizes.includes(size)) return;
  const row = cart.find(r => r.id === id && r.size === size);
  if (row) row.qty = Math.min(99,row.qty + 1); else cart.push({id,size,qty:1});
  sync(); showCart();
}
function filterPanel() {
  const choices = (key,values,current) => values.map(v => {
    const item = key === 'color' && products.find(p => p.color === v);
    const swatch = item ? '<i class="swatch" style="background:' + item.hex + '"></i>' : '';
    return `<label><input type="radio" name="${key}" value="${v}" ${current === v ? 'checked' : ''}><span>${swatch}${v || 'Все'}</span></label>`;
  }).join('');
  panel('Фильтры', `<form id="filter-form">
    <fieldset><legend>Размер</legend><div class="options">${choices('size',['',...allSizes],sizeFilter)}</div></fieldset>
    <fieldset><legend>Цвет</legend><div class="options">${choices('color',['',...colors],colorFilter)}</div></fieldset>
    <button class="primary" aria-live="polite">Показать вещи</button>
    <button type="button" class="under" data-clear-filters>Сбросить фильтры</button>
  </form>`, 'filters');
  const form = get('filter-form');
  function updateCount() {
    const data = new FormData(form);
    const n = matching(data.get('size'),data.get('color')).length;
    const apply = form.querySelector('.primary');
    apply.textContent = n ? 'Показать ' + countText(n) : 'Нет подходящих вещей';
    apply.disabled = !n;
  }
  form.onchange = updateCount;
  updateCount();
}
function openPanel(type) {
  if (type === 'cart') return showCart();
  if (type === 'saved') return panel('Избранное', saved.size ? [...saved].map(id => {
    const p = find(id); return `<div class="row">${thumbnail(p)}<div><button class="under" data-detail="${id}">${p.name}</button><p>${money(p.price)}</p><button data-unsave="${id}">Убрать</button></div></div>`;
  }).join('') : '<p>Здесь появятся вещи, которые вы сохраните из карточки.</p>');
  if (type === 'profile') return panel('Профиль', '<p>Ваши сохранённые вещи на этом устройстве.</p><button class="under" data-panel="saved">Избранное (' + saved.size + ')</button>');
  if (type === 'menu') {
    const links = document.querySelector('.mast nav').innerHTML;
    panel('Меню', `<nav class="menu-list">${links}</nav>
      <nav class="menu-list secondary" aria-label="Подборки">
        <a href="catalog.html?edit=new#catalog">Новые поступления</a>
        <a href="catalog.html?edit=layers#catalog">Верхний слой</a>
        <button data-panel="saved">Избранное (${saved.size})</button>
      </nav>`);
    return;
  }
  if (type === 'filters') return filterPanel();
}
document.addEventListener('submit', event => {
  const form = event.target;
  if (form.id === 'choose-size') {
    event.preventDefault();
    add(form.dataset.product,new FormData(form).get('size'));
    return;
  }
  if (!['header-search','filter-form'].includes(form.id)) return;
  if (!onCatalogPage) return;
  event.preventDefault();
  if (searchPanel.matches(':popover-open')) searchPanel.hidePopover();
  const data = new FormData(form);
  if (form.id === 'filter-form') {
    sizeFilter = data.get('size'); colorFilter = data.get('color');
    renderCatalog();
  } else reset('Все',data.get('q').trim());
  if (drawer.open) drawer.close();
  get('catalog').scrollIntoView();
  if (form.id !== 'filter-form') get('catalog').querySelector('h1').focus({preventScroll:true});
});
document.addEventListener('click', event => {
  const target = event.target.closest('button,a');
  if (!target) return;
  const d = target.dataset;
  if (d.group) {
    if (onCatalogPage && target.tagName === 'BUTTON') {
      category = d.group;
      renderCatalog();
    }
    if (drawer.open) drawer.close();
  }
  else if (d.clear) {
    if (d.clear === 'edit') edit = '';
    if (d.clear === 'q') { query = ''; get('header-search').elements.q.value = ''; }
    if (d.clear === 'size') sizeFilter = '';
    if (d.clear === 'color') colorFilter = '';
    renderCatalog();
    (get('criteria').firstElementChild || get('filters-button')).focus({preventScroll:true});
  }
  else if (d.photo) {
    const photos = body.querySelector('.photos');
    photos.children[Number(d.photo)].scrollIntoView({block:'nearest',inline:'start',behavior:motion()});
  }
  else if ('jump' in d && drawer.open) drawer.close();
  else if (d.panel) openPanel(d.panel);
  else if (d.detail) detail(find(d.detail));
  else if (d.quick) {
    const product = find(d.quick);
    if (product.sizes.length === 1) add(product.id, product.sizes[0]);
    else quickView(product);
  }
  else if (d.add) add(d.add,d.size);
  else if (d.cols) columns(d.cols);
  else if (d.save) {
    if (saved.has(d.save)) saved.delete(d.save); else saved.add(d.save);
    sync();
    target.setAttribute('aria-pressed', String(saved.has(d.save)));
    target.textContent = saved.has(d.save) ? 'Убрать из избранного' : 'В избранное';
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
const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
if (get('catalog-preview')) {
  const params = new URLSearchParams(location.search);
  if (params.has('q') || params.has('group')) location.replace('catalog.html' + location.search + '#catalog');
  const previewFilters = get('preview-categories');
  const previewGroups = groups.filter(group => group === 'Все' || products.some(p => p.group === group));
  previewFilters.innerHTML = previewGroups.map(group =>
    `<button type="button" data-preview-group="${group}" aria-controls="catalog-preview">${group}</button>`
  ).join('');
  const rail = get('catalog-preview');
  const catalogLink = document.querySelector('.catalog-more a');
  function updateArrows() {
    const offset = Math.abs(rail.scrollLeft);
    get('rail-prev').disabled = offset < 2;
    get('rail-next').disabled = offset + rail.clientWidth >= rail.scrollWidth - 2;
    document.querySelector('.rail-controls').hidden = rail.scrollWidth <= rail.clientWidth + 2;
  }
  function moveByCard(direction) {
    const step = rail.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap);
    const index = Math.round(Math.abs(rail.scrollLeft) / step);
    const next = rail.children[index + direction];
    if (next) rail.scrollTo({left:(index + direction)*step*(getComputedStyle(rail).direction === 'rtl' ? -1 : 1),behavior:motion()});
  }
  get('rail-prev').onclick = () => moveByCard(-1);
  get('rail-next').onclick = () => moveByCard(1);
  rail.addEventListener('scroll', updateArrows, {passive:true});
  new ResizeObserver(updateArrows).observe(rail);
  function renderPreview(group) {
    const selected = catalogOrder.filter(p => group === 'Все' || p.group === group);
    get('catalog-preview').innerHTML = selected.map(card).join('');
    rail.scrollLeft = 0;
    updateArrows();
    previewFilters.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.previewGroup === group)));
    catalogLink.href = group === 'Все'
      ? 'catalog.html' : 'catalog.html?group=' + encodeURIComponent(group) + '#catalog';
  }
  previewFilters.addEventListener('click', event => {
    const button = event.target.closest('[data-preview-group]');
    if (button) renderPreview(button.dataset.previewGroup);
  });
  renderPreview('Все');
  get('capsule-items').innerHTML = byId(edits.north.ids).map(card).join('');
  get('edit-items').innerHTML = products.slice(0,4).map(card).join('');
}
if (onCatalogPage) {
  get('categories').innerHTML = groups.map(g => `<button class="label" data-group="${g}">${g}</button>`).join('');
  get('sort').onchange = () => renderCatalog();
  get('clear').onclick = () => reset();
  phone.addEventListener('change',setViewChoices);
  setViewChoices();
  restoreCatalog();
  addEventListener('popstate', () => {
    if (drawer.open) drawer.close();
    restoreCatalog();
  });
}
sync();
