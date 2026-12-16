const photoDir = 'photos/';
const collage = photoDir + '03-navy-fleece-collage.webp';
const sizes = ['XS', 'S', 'M', 'L'];
// A frame may isolate a single view inside the owner's contact sheet.
// Rectangles are in source pixels, with a 3:4 aspect ratio.
const sheet = (x, y, width) => ({src:collage, crop:[x,y,width], width:853, height:1280});
const photo = name => ({src:photoDir + name});
const products = [
  {id:'fleece', condition:'Отличное', kind:'Флис', name:'Флис на молнии', brand:'The North Face', group:'Мужчинам', color:'Индиго', hex:'#282a3a', price:3900, sizes:['M'], front:photo('04-navy-fleece-hanger.webp'), back:sheet(10,115,510)},
  {id:'denim', condition:'Хорошее', kind:'Брюки и джинсы', name:'Прямые джинсы', group:'Мужчинам', color:'Графит', hex:'#3e3b36', price:3200, sizes, stock:{M:2}, unavailable:['XL'], front:sheet(5,613,485), back:sheet(542,864,308)},
  {id:'beanie', condition:'Отличное', kind:'Аксессуары', name:'Шапка бини', group:'Мужчинам', color:'Чёрный', hex:'#272522', price:1200, sizes:['Единый'], front:sheet(620,0,183), back:sheet(208,0,157)},
  {id:'sneakers', condition:'Хорошее', kind:'Обувь', name:'Замшевые кроссовки', group:'Мужчинам', color:'Серый', hex:'#998d7d', price:4500, sizes:['39','40','41','42'], front:sheet(649,1010,201), back:sheet(292,1005,205)},
  {id:'white', condition:'Отличное', kind:'Флис', name:'Флис с узором', brand:'The North Face', group:'Женщинам', color:'Молочный', hex:'#dcd5c7', price:3400, sizes:['M'], front:photo('05-white-fleece-on-person.webp'), back:{...photo('05-white-fleece-on-person.webp'),crop:[538,252,365],width:960,height:1280}},
  {id:'trench', condition:'Новый с биркой', kind:'Верхняя одежда', name:'Светлый тренч', group:'Женщинам', color:'Песочный', hex:'#c9b79f', price:5700, sizes, front:null, back:null},
  {id:'hoodie', condition:'Отличное', kind:'Худи', name:'Худи с вышивкой', brand:'Adidas', group:'Мужчинам', color:'Чёрный', hex:'#272522', price:2900, sizes, front:photo('01-hoodie-hanger.webp'), back:photo('02-hoodie-on-person.webp')},
  {id:'taupe', condition:'Отличное', kind:'Флис', name:'Флис с капюшоном', brand:'The North Face', group:'Женщинам', color:'Тауп', hex:'#938171', price:3600, sizes:['S'], front:photo('06-taupe-fleece-hanger.webp'), back:{...photo('06-taupe-fleece-hanger.webp'),crop:[307,290,410],width:960,height:1280}}
];
// Keep sold items reachable by URL or from favorites, outside live listings.
const archive = [{...products.find(p=>p.id==='fleece'), id:'fleece-archive', original:'fleece', sizes:['L'], sold:true}];
const groups = ['Все','Женщинам','Мужчинам','Детям'];
// The burger uses the same links. Don't send customers to an empty department.
if (products.some(p => p.group === 'Детям')) {
  const kids = document.createElement('a');
  kids.dataset.group = kids.textContent = 'Детям';
  kids.href = 'catalog.html?group=Детям#catalog';
  document.querySelector('.mast nav [data-group="Мужчинам"]')?.after(kids);
}
const get = id => document.getElementById(id);
const find = id => products.find(p => p.id === id) || archive.find(p => p.id === id);
const stock = (p,size) => !p || p.sold || !p.sizes.includes(size) ? 0 : (p.stock?.[size] ?? 1);
const escaped = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const money = value => new Intl.NumberFormat('ru-RU').format(value) + '\u00a0₽';
const drawer = get('drawer');
const searchPanel = get('search-panel');
const body = get('panel-body');
let sizeFilter = '';
function read(key) {
  try { const value = JSON.parse(localStorage.getItem('vesh.collection.' + key)); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
// Preview links only carry demo item choices, never contact or delivery details.
const sampleParams=new URLSearchParams(location.search);
const previewMode=(get('basket-content') || get('checkout-content')) && sampleParams.get('demo');
const sampleCart=previewMode==='1' || previewMode==='sold';
const demoPromo='TEST10';
function cartStep(page) {
  if (!sampleCart) return page;
  const params=new URLSearchParams({demo:previewMode});
  for (const {id,size,qty} of cart) params.append('item',[id,size,qty].join(':'));
  if (cartPromo) params.set('promo',cartPromo);
  return page+'?'+params;
}
function loadCart() {
  let rows=read('cart');
  if (sampleCart) {
    const selected=sampleParams.getAll('item').map(item=>{
      const [id,size,qty]=item.split(':');
      return {id,size,qty:Number(qty)};
    });
    rows=history.state?.cartSample?.rows ?? (selected.length ? selected : [
      {id:'white',size:'M',qty:1},
      previewMode==='sold' ? {id:'fleece-archive',size:'L',qty:1} : {id:'denim',size:'M',qty:1}
    ]);
  }
  // Retain sold items for review and removal. One line per item and label size.
  const unique=[];
  for (const row of rows) {
    if (!row || !find(row.id) || typeof row.size!=='string' ||
        !Number.isInteger(row.qty) || row.qty<1 || row.qty>99) continue;
    const existing=unique.find(r=>r.id===row.id && r.size===row.size);
    if (existing) existing.qty=Math.min(99,existing.qty+row.qty);
    else unique.push({id:row.id,size:row.size,qty:row.qty});
  }
  return unique;
}
function loadPromo() {
  return (sampleCart ? (history.state?.cartSample?.code ?? sampleParams.get('promo')) : read('promo')[0])===demoPromo ? demoPromo : '';
}
function loadSaved() { return new Set(read('saved').filter(id=>find(id))); }
let cart=loadCart();
let cartPromo=loadPromo();
let saved=loadSaved();
function cartTotals() {
  let regular=0, subtotal=0, count=0, blocked=false;
  const rows=cart.map(({id,size,qty})=>{
    const p=find(id), limit=stock(p,size);
    const units=Math.min(qty,limit);
    const amount=p.price*units;
    count+=units;
    regular+=(sale(p)?p.oldPrice:p.price)*units;
    subtotal+=amount;
    if (qty>limit) blocked=true;
    return {p,size,qty,limit,amount};
  });
  const discount=cartPromo===demoPromo ? Math.round(subtotal*.1) : 0;
  return {rows,regular,markdown:regular-subtotal,discount,count,total:subtotal-discount,blocked};
}
function cartProblem({p,qty,limit}) {
  if (p.sold) return 'Вещь продана.';
  if (!limit) return 'Этого размера уже нет.';
  if (qty>limit) return 'В наличии '+limit+' шт. Уменьшите количество.';
  return '';
}
function syncBookmarks() {
  document.querySelectorAll('[data-bookmark]').forEach(button => {
    const product = find(button.dataset.bookmark);
    const active = saved.has(product.id);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', (active ? 'Убрать из избранного' : 'В избранное') + ': ' + product.name);
  });
}
function sync(persist=true) {
  if (!cart.length) cartPromo='';
  document.querySelectorAll('[data-count]').forEach(el => {
    el.textContent = el.dataset.count === 'cart' ? cart.reduce((n,row) => n + row.qty,0) : saved.size;
  });
  syncBookmarks();
  document.dispatchEvent(new Event("shopupdate"));
  const badge = document.querySelector('.cart-total');
  if (badge) {
    badge.hidden = badge.textContent === '0';
    badge.parentElement.setAttribute('aria-label', 'Корзина, количество: ' + badge.textContent);
  }
  if (!persist) return;
  try {
    if (sampleCart) {
      history.replaceState({...history.state,cartSample:{rows:cart,code:cartPromo}},'');
    } else {
      localStorage.setItem('vesh.collection.cart',JSON.stringify(cart));
      if (cartPromo) localStorage.setItem('vesh.collection.promo',JSON.stringify([cartPromo]));
      else localStorage.removeItem('vesh.collection.promo');
    }
    localStorage.setItem('vesh.collection.saved', JSON.stringify([...saved]));
  } catch { /* The demo still works in memory when storage is unavailable. */ }
}
function media(view, extra = '', eager = false) {
  if (!view) return extra ? '' : '<span class="media product-placeholder">Фото готовится</span>';
  let style = '';
  if (view.crop) {
    const [x,y,w] = view.crop, h = w * 4/3;
    style = 'width:' + (100*view.width/w) + '%;height:' + (100*view.height/h) + '%;left:' + (-100*x/w) + '%;top:' + (-100*y/h) + '%';
  }
  return `<span class="media ${extra}"><img class="${view.crop ? '' : 'full'}" src="${view.src}" alt="" loading="${eager ? 'eager' : 'lazy'}" style="${style}"></span>`;
}
function sizeButtons(p) {
  return p.sizes.map(s => `<button data-add="${p.id}" data-size="${s}" ${s===sizeFilter?'class="matched-size"':''} aria-label="Добавить: ${p.name}, размер ${s}${s===sizeFilter?', выбран в фильтрах':''}">${s}</button>`).join('');
}
function itemLink(p, size = sizeFilter) {
  const params = new URLSearchParams({id:p.id});
  if (size && p.sizes.includes(size)) params.set('size',size);
  return `href="product.html?${escaped(params)}" data-detail="${p.id}"`;
}
if (get('guide-return')) {
  const search = new URLSearchParams(location.search);
  const p = find(search.get('id'));
  if (p) {
    const back = get('guide-return');
    const params = new URLSearchParams({id:p.id});
    if (p.sizes.includes(search.get('size'))) params.set('size',search.get('size'));
    back.href='product.html?'+params;
    back.querySelector('span').textContent='К товару';
    if (document.referrer && new URL(document.referrer).pathname===new URL(back.href).pathname) {
      back.onclick=e=>{
        if (history.length>1 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); history.back(); }
      };
    }
  }
}
function bookmark(p) {
  return `<button type="button" class="bookmark" data-bookmark="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="В избранное: ${escaped(p.name)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7 3.6 12.2C-1.8 6.4 6.2-1.2 12 5.9c5.8-7.1 13.8.5 8.4 6.3Z"/></svg>
  </button>`;
}
const sale = p => p.oldPrice > p.price;
function resultCard(p) {
  const title = p.brand || p.name;
  const subtitle = p.brand ? p.name : p.color;
  const size = p.sizes[0]==='Единый' ? 'Единый размер' : 'Размер ' + escaped(p.sizes[0]);
  const onlySize = p.sizes.length === 1 ? '<span class="only-size">' + size + '</span>' : '';
  return `<article class="card">
    ${productFrame(p)}
    <div class="item-caption">
      <a class="item-title" ${itemLink(p)}><span>${escaped(title)}</span><span>${escaped(subtitle)}</span></a>
      ${bookmark(p)}
      <div class="item-price">${sale(p)?'<s>'+money(p.oldPrice)+'</s> ':''}<span class="price">${money(p.price)}</span>${onlySize}</div>
    </div>
  </article>`;
}
function productFrame(p) {
  return `<div class="frame"><a class="pic" ${itemLink(p)} aria-label="Рассмотреть: ${p.name}${p.front ? '' : '. Фото готовится'}">${media(p.front)}${media(p.back,'alternate')}</a><button class="quick-plus" data-quick="${p.id}" aria-label="${p.sizes.length === 1 ? 'Добавить в корзину' : 'Выбрать размер'}: ${p.name}">+</button></div>`;
}
function card(p) {
  return `<article class="card">${productFrame(p)}
    <a class="card-name text-link" ${itemLink(p)} title="${p.name}">${p.name}</a>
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
    `<a class="suggestion" ${itemLink(p,'')}>${thumbnail(p)}<span>${p.name}<small>${p.brand || p.color}</small></span><span class="price">${money(p.price)}</span></a>`
  ).join('') || '<p>Ничего не найдено. Попробуйте другой бренд или цвет.</p>';
  get('search-status').textContent = term ? 'Найдено: ' + items.length : '';
}
if (searchPanel) {
  get('header-search').addEventListener('input', showSuggestions);
  searchPanel.addEventListener('toggle', event => {
    if (event.newState === 'open') {
      showSuggestions();
      get('header-search').elements.q.focus({preventScroll:true});
    }
  });
  showSuggestions();
}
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
  if (searchPanel?.matches(':popover-open')) searchPanel.hidePopover();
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
function quickView(p) {
  panel(p.name, `<div class="quick-summary">${thumbnail(p)}<div>${productInfo(p)}
    <a class="under" ${itemLink(p)}>Подробнее о вещи</a></div></div>
    <div class="line"><span>Размер</span><a href="sizes.html" class="under muted">Как сверить замеры</a></div>
    <div class="sizes">${sizeButtons(p)}</div>
    <p class="muted">Выберите размер, чтобы добавить вещь в корзину.</p>`, 'quick');
}
function thumbnail(p) { return '<span class="thumb">' + media(p.front) + '</span>'; }
function showCart() {
  if (!cart.length) {
    panel('Корзина','<p>В корзине пока пусто.</p><a class="under" data-jump href="catalog.html">Перейти в каталог</a>');
    return;
  }
  const bill=cartTotals();
  const rows=bill.rows.map((row,i)=>{
    const {p,size,qty,limit,amount}=row;
    const issue=cartProblem(row);
    const qtyControl=limit>1 || (limit && qty>1) ? `<div class="quant">
      <button data-change="-1" data-row="${i}" aria-label="Уменьшить количество" ${qty<=1?'disabled':''}>−</button>
      <span>${qty}</span><button data-change="1" data-row="${i}" aria-label="Увеличить количество" ${qty>=limit?'disabled':''}>+</button>
    </div>` : `<span class="muted">${limit?'1 шт.':''}</span>`;
    return `<div class="row">${thumbnail(p)}<div>
      <div class="line"><a class="text-link" ${itemLink(p,size)}>${p.name}</a>
      ${limit?'<span class="price">'+money(amount)+'</span>':''}</div>
      <p class="muted">${p.color} · ${size==='Единый'?'Единый размер':'Размер '+escaped(size)}</p>
      ${issue?'<p>'+issue+'</p>':''}
      <div class="line">${qtyControl}<button data-remove="${i}" class="under">Убрать</button></div>
    </div></div>`;
  }).join('');
  panel('Корзина',rows+`<div class="cart-summary">
    ${bill.discount?`<div class="line"><span>Промокод ${cartPromo}</span><span class="price">−${money(bill.discount)}</span></div>`:''}
    <div class="line"><span>Итого</span><span class="price">${money(bill.total)}</span></div>
    <a class="primary" href="cart.html" data-jump>Перейти в корзину</a>
    <p class="muted">${bill.blocked?'Проверьте наличие вещей в корзине.':'Стоимость без учёта доставки'}</p>
  </div>`,'cart');
}
function add(id,size) {
  const p = find(id);
  if (!stock(p,size)) return;
  const row = cart.find(r => r.id === id && r.size === size);
  if (!row) cart.push({id,size,qty:1});
  else if (row.qty<stock(p,size)) row.qty++;
  sync(); showCart();
}
function openPanel(type) {
  if (type === 'cart') return showCart();
  if (type === 'saved') return panel('Избранное', saved.size ? [...saved].map(id => {
    const p = find(id); return `<div class="row">${thumbnail(p)}<div><a class="under" ${itemLink(p,'')}>${p.name}</a><p>${p.sold ? 'Продано' : money(p.price)}</p><button data-unsave="${id}">Убрать</button></div></div>`;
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
// When a page is restored from the browser's back-forward cache its JS
// state predates the most recent favorite or basket change.
function restoreShop() {
  cart=loadCart();
  cartPromo=loadPromo();
  saved=loadSaved();
  sync(false);
  if (drawer?.open && drawer.dataset.type==='cart') showCart();
}
window.addEventListener('pageshow',event=>{ if (event.persisted) restoreShop(); });
window.addEventListener('storage',event=>{
  if (!event.key || ['vesh.collection.cart','vesh.collection.saved','vesh.collection.promo'].includes(event.key)) restoreShop();
});
document.addEventListener('click', event => {
  const target = event.target.closest('button,a');
  if (!target) return;
  const d = target.dataset;
  if (d.group && drawer.open) drawer.close();
  else if ('jump' in d && drawer.open) drawer.close();
  else if (d.panel) openPanel(d.panel);
  else if (d.detail) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (drawer?.open) drawer.close();
    if (searchPanel?.matches(':popover-open')) searchPanel.hidePopover();
    if (get('listing')) {
      // Keep filter terms out of the product link itself.
      history.replaceState({...history.state,listingY:scrollY},'');
      try { sessionStorage.setItem('vesh.catalog.origin',JSON.stringify({url:location.href,id:d.detail})); } catch {}
    }
  }
  else if (d.quick) {
    const product = find(d.quick);
    if (product.sizes.length === 1) add(product.id, product.sizes[0]);
    else quickView(product);
  }
  else if (d.add) add(d.add,d.size);
  else if (d.bookmark) {
    const id = d.bookmark;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    sync();
  }
  else if (d.unsave) { saved.delete(d.unsave); sync(); openPanel('saved'); }
  else if ('change' in d || 'remove' in d) {
    const i = Number(d.row ?? d.remove);
    if (!cart[i]) return;
    const row=cart[i];
    if (!d.change) cart.splice(i,1);
    else if (d.change==='-1' && row.qty>1) row.qty--;
    else if (d.change==='1' && row.qty<stock(find(row.id),row.size)) row.qty++;
    else return;
    sync(); showCart();
    (body.querySelector(`[data-row="${i}"][data-change="${d.change}"]:enabled`) || drawer.querySelector('form button')).focus();
  }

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
sync(false);
