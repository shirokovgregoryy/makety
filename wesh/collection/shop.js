const photoDir = 'photos/';
const collage = photoDir + '03-navy-fleece-collage.webp';
const sizes = ['XS', 'S', 'M', 'L'];
// A frame may isolate a single view inside the owner's contact sheet.
// Rectangles are in source pixels, with a 3:4 aspect ratio.
const sheet = (x, y, width) => ({src:collage, crop:[x,y,width], width:853, height:1280});
const photo = name => ({src:photoDir + name});
const products = [
  {id:'fleece', kind:'Флис', name:'Флис на молнии', brand:'The North Face', group:'Мужчинам', color:'Индиго', hex:'#282a3a', price:3900, sizes, front:photo('04-navy-fleece-hanger.webp'), back:sheet(10,115,510)},
  {id:'denim', kind:'Брюки и джинсы', name:'Прямые джинсы', group:'Мужчинам', color:'Графит', hex:'#3e3b36', price:3200, sizes, front:sheet(5,613,485), back:sheet(542,875,308)},
  {id:'beanie', kind:'Аксессуары', name:'Шапка бини', group:'Мужчинам', color:'Чёрный', hex:'#272522', price:1200, sizes:['Единый'], front:sheet(620,0,183), back:sheet(208,0,157)},
  {id:'sneakers', kind:'Обувь', name:'Замшевые кроссовки', group:'Мужчинам', color:'Серый', hex:'#998d7d', price:4500, sizes:['39','40','41','42'], front:sheet(649,1010,201), back:sheet(292,1005,205)},
  {id:'white', kind:'Флис', name:'Флис с узором', brand:'The North Face', group:'Женщинам', color:'Молочный', hex:'#dcd5c7', price:3400, sizes, front:photo('05-white-fleece-on-person.webp'), back:{...photo('05-white-fleece-on-person.webp'),crop:[538,252,365],width:960,height:1280}},
  {id:'trench', kind:'Верхняя одежда', name:'Светлый тренч', group:'Женщинам', color:'Песочный', hex:'#c9b79f', price:5700, sizes, front:null, back:null},
  {id:'hoodie', kind:'Худи', name:'Худи с вышивкой', brand:'Adidas', group:'Мужчинам', color:'Чёрный', hex:'#272522', price:2900, sizes, front:photo('01-hoodie-hanger.webp'), back:photo('02-hoodie-on-person.webp')},
  {id:'taupe', kind:'Флис', name:'Флис с капюшоном', brand:'The North Face', group:'Женщинам', color:'Тауп', hex:'#938171', price:3600, sizes, front:photo('06-taupe-fleece-hanger.webp'), back:{...photo('06-taupe-fleece-hanger.webp'),crop:[307,290,410],width:960,height:1280}}
];
const groups = ['Все','Женщинам','Мужчинам','Детям'];
// The burger uses the same links. Don't send customers to an empty department.
if (products.some(p => p.group === 'Детям')) {
  const kids = document.createElement('a');
  kids.dataset.group = kids.textContent = 'Детям';
  kids.href = 'catalog.html?group=Детям#catalog';
  document.querySelector('.mast nav [data-group="Мужчинам"]').after(kids);
}
const get = id => document.getElementById(id);
const find = id => products.find(product => product.id === id);
const money = value => new Intl.NumberFormat('ru-RU').format(value) + '\u00a0₽';
const drawer = get('drawer');
const searchPanel = get('search-panel');
const body = get('panel-body');
let sizeFilter = '';
function read(key) {
  try { const value = JSON.parse(localStorage.getItem('vesh.collection.' + key)); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
let cart = read('cart').filter(row => row && find(row.id)?.sizes.includes(row.size) && Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99);
let saved = new Set(read('saved').filter(id => find(id)));
function syncBookmarks() {
  document.querySelectorAll('[data-bookmark]').forEach(button => {
    const product = find(button.dataset.bookmark);
    const active = saved.has(product.id);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', (active ? 'Убрать из избранного' : 'В избранное') + ': ' + product.name);
  });
}
function sync() {
  document.querySelectorAll('[data-count]').forEach(el => {
    el.textContent = el.dataset.count === 'cart' ? cart.reduce((n,row) => n + row.qty,0) : saved.size;
  });
  syncBookmarks();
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
  return p.sizes.map(s => `<button data-add="${p.id}" data-size="${s}" ${s===sizeFilter?'class="matched-size"':''} aria-label="Добавить: ${p.name}, размер ${s}${s===sizeFilter?', выбран в фильтрах':''}">${s}</button>`).join('');
}
function productFrame(p) {
  return `<div class="frame"><button class="pic" data-detail="${p.id}" aria-label="Рассмотреть: ${p.name}${p.front ? '' : '. Фото готовится'}">${media(p.front)}${media(p.back,'alternate')}</button><button class="quick-plus" data-quick="${p.id}" aria-label="${p.sizes.length === 1 ? 'Добавить в корзину' : 'Выбрать размер'}: ${p.name}">+</button></div>`;
}
function card(p) {
  return `<article class="card">${productFrame(p)}
    <button class="card-name text-link" data-detail="${p.id}" title="${p.name}">${p.name}</button>
    <span class="price">${money(p.price)}</span><span class="swatch" style="background:${p.hex}" title="${p.color}" aria-label="Цвет: ${p.color}" role="img"></span></article>`;
}
function matchesQuery(product, term) {
  const normalize = s => s.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
  const text = normalize([product.name, product.brand, product.color, product.kind].join(' '));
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
catalogOrder.push(...products.filter(p => !catalogOrder.includes(p)));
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
function openPanel(type) {
  if (type === 'cart') return showCart();
  if (type === 'saved') return panel('Избранное', saved.size ? [...saved].map(id => {
    const p = find(id); return `<div class="row">${thumbnail(p)}<div><button class="under" data-detail="${id}">${p.name}</button><p>${money(p.price)}</p><button data-unsave="${id}">Убрать</button></div></div>`;
  }).join('') : '<p>Здесь появятся вещи, которые вы сохраните из карточки.</p>');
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
}
document.addEventListener('submit', event => {
  const form = event.target;
  if (form.id === 'choose-size') {
    event.preventDefault();
    add(form.dataset.product,new FormData(form).get('size'));
    return;
  }
});
document.addEventListener('click', event => {
  const target = event.target.closest('button,a');
  if (!target) return;
  const d = target.dataset;
  if (d.group && drawer.open) drawer.close();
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
  else if (d.save || d.bookmark) {
    const id = d.save || d.bookmark;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    sync();
    if (d.bookmark) return;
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
sync();
