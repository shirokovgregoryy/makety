// The catalog uses the same items, gallery, favorites and bag as the home page.
(() => {
const phone = matchMedia('(max-width:680px)');
const unique = values => [...new Set(values)];
const unknown = 'Бренд не указан';
const sale = item => item.oldPrice > item.price;
const fresh = item => edits.new.ids.includes(item.id);
const ages = ['6 мес.', '1 год', '2 года', '3 года', '4 года', ...Array.from({length:6},(_,i)=> (i+5)+' лет'), '11–16 лет'];
const options = {
  kind: {title:'Категория', values:unique(products.map(p => p.kind)).sort((a,b)=>a.localeCompare(b,'ru'))},
  brand: {title:'Бренд', values:unique(products.map(p => p.brand).filter(Boolean)).sort()},
  size: {title:'Размер', values:unique(products.flatMap(p => p.sizes))},
  color: {title:'Цвет', values:unique(products.map(p => p.color))},
  age: {title:'Возраст', values:ages},
  height: {title:'Рост, см', values:unique(products.flatMap(p => p.heights || []).map(String)).sort((a,b)=>a-b)},
  flag: {title:'Подборки', values:['Новинки','Со скидкой']}
};
if (products.some(p => !p.brand)) options.brand.values.push(unknown);
const keys = Object.keys(options);
const blank = () => ({...Object.fromEntries(keys.map(k=>[k,[]])), min:'', max:''});
const isPrice = v => /^\d{1,7}$/.test(v);
const sortShort = {default:'Сортировка',new:'Новые',asc:'Дешевле',desc:'Дороже'};
const sortNames = {default:'Сортировка',new:'Сначала новые',asc:'Сначала дешевле',desc:'Сначала дороже'};
const escaped = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const listing = get('listing');
const search = get('header-search');
let group = 'Все', query = '', edit = '', selected = blank();

function handleURL() {
  const params = new URLSearchParams(location.search);
  group = groups.includes(params.get('group')) ? params.get('group') : 'Все';
  query = params.get('q')?.trim() || '';
  edit = Object.hasOwn(edits,params.get('edit')) ? params.get('edit') : '';
  get('sort').value = Object.hasOwn(sortNames,params.get('sort')) ? params.get('sort') : 'default';
  selected = blank();
  for (const key of keys) {
    if (['height','age'].includes(key) && group !== 'Детям') continue;
    selected[key] = options[key].values.filter(v => params.getAll(key).includes(v));
  }
  for (const key of ['min','max']) if (isPrice(params.get(key))) selected[key] = params.get(key);
  const legacyKinds = {north:'Флис',fleece:'Флис',denim:'Брюки и джинсы'};
  if (legacyKinds[edit]) {
    selected.kind = unique([...selected.kind, legacyKinds[edit]]);
    if (edit === 'north') selected.brand = unique([...selected.brand,'The North Face']);
    edit = '';
  }
  if (edit === 'new') {
    if (!selected.flag.includes('Новинки')) selected.flag.push('Новинки');
    edit = '';
  }
  search.elements.q.value = query;
  render(false);
}
function currentParams() {
  const params = new URLSearchParams();
  if (group !== 'Все') params.set('group',group);
  if (edit) params.set('edit',edit);
  if (query) params.set('q',query);
  for (const key of keys) for (const v of selected[key]) params.append(key,v);
  for (const key of ['min','max']) if (selected[key]) params.set(key,selected[key]);
  if (get('sort').value !== 'default') params.set('sort',get('sort').value);
  return params;
}
function saveURL() {
  const url = new URL(location.href);
  url.search = currentParams().toString();
  if (url.href !== location.href) history.pushState(null,'',url);
}
// One department navigation for desktop and burger. Keep explicit refinements
// when switching departments, with "Каталог" as the unfiltered entry point.
function updateNavigation() {
  for (const a of document.querySelectorAll('.mast nav [data-group]')) {
    const target = a.dataset.group;
    if (!query && !edit && target === group) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
    if (target === 'Все') continue;
    const params = currentParams();
    params.delete('q');
    params.delete('edit');
    params.set('group', target);
    if (group === 'Детям' || target === 'Детям') {
      for (const k of ['size','age','height']) params.delete(k);
    }
    a.href = 'catalog.html?' + params + '#catalog';
  }
}
function baseItems() {
  return (edit ? byId(edits[edit].ids) : catalogOrder).filter(p =>
    (group === 'Все' || p.group === group) && matchesQuery(p,query));
}
function hasValue(p,key,value) {
  if (key === 'flag') return value === 'Новинки' ? fresh(p) : sale(p);
  if (key === 'brand') return (p.brand || unknown) === value;
  if (key === 'age') return p.ages?.includes(value);
  if (key === 'height') return p.heights?.map(String).includes(value);
  if (key === 'size') return p.sizes.includes(value);
  return p[key] === value;
}
// Alternatives within a group, intersection between different groups.
function matches(p,choice,except) {
  return (!choice.min || p.price >= Number(choice.min)) &&
    (!choice.max || p.price <= Number(choice.max)) &&
    keys.every(key => key === except || !choice[key].length ||
      (key === 'flag' ? choice.flag.every(v=>hasValue(p,key,v)) : choice[key].some(v=>hasValue(p,key,v))));
}
function countText(n) {
  const last = n % 10;
  const noun = n%100 >= 11 && n%100 <= 14 ? 'моделей' : last===1 ? 'модель' : last>=2 && last<=4 ? 'модели' : 'моделей';
  return n+' '+noun;
}
function resultCard(p) {
  const title = p.brand || p.name;
  const subtitle = p.brand ? p.name : p.color;
  const size = p.sizes[0]==='Единый' ? 'Единый размер' : 'Размер ' + escaped(p.sizes[0]);
  const onlySize = p.sizes.length === 1 ? '<span class="only-size">' + size + '</span>' : '';
  return `<article class="card">
    ${productFrame(p)}
    <div class="item-caption">
      <button class="item-title" data-detail="${p.id}"><span>${escaped(title)}</span><span>${escaped(subtitle)}</span></button>
      <button class="bookmark" data-bookmark="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="В избранное: ${escaped(p.name)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7 3.6 12.2C-1.8 6.4 6.2-1.2 12 5.9c5.8-7.1 13.8.5 8.4 6.3Z"/></svg>
      </button>
      <div class="item-price">${sale(p)?'<s>'+money(p.oldPrice)+'</s> ':''}<span class="price">${money(p.price)}</span>${onlySize}</div>
    </div>
  </article>`;
}
function tokens(choice) {
  const list = keys.flatMap(key=>choice[key].map(value=>[key,value,
    key === 'size' ? 'Размер '+value : key === 'height' ? 'Рост '+value+' см' : value]));
  if (choice.min) list.push(['min',choice.min,'От '+money(choice.min)]);
  if (choice.max) list.push(['max',choice.max,'До '+money(choice.max)]);
  return list;
}
function resetAll() {
  group = 'Все'; query = ''; edit = ''; selected = blank();
  search.elements.q.value = '';
  get('sort').value = 'default';
  render();
}
function drawCriteria() {
  const items = tokens(selected);
  get('filters-button').querySelector('span').textContent = 'Фильтры'+(items.length ? ' ('+items.length+')' : '');
  if (query) items.unshift(['q',query,'«'+query+'»']);
  const row = get('criteria');
  row.replaceChildren();
  function action(label,fn,clear=false) {
    const button = document.createElement('button');
    button.textContent = label;
    button.className = clear ? 'under' : 'remove-criterion';
    if (!clear) button.setAttribute('aria-label','Убрать фильтр '+label);
    button.onclick = () => {
      fn();
      (row.firstElementChild || get('filters-button')).focus({preventScroll:true});
    };
    row.append(button);
  }
  if (edit) action('Весь каталог',resetAll,true);
  for (const [key,v,label] of items) action(label,()=>{
    if (key === 'q') query = search.elements.q.value = '';
    else if (Array.isArray(selected[key])) selected[key] = selected[key].filter(x=>x!==v);
    else selected[key] = '';
    render();
  });
  if (items.length>1) action('Сбросить все',()=>{selected=blank();query=search.elements.q.value='';render()},true);
  row.hidden = !row.childElementCount;
}
function sortCaption() {
  const key = get('sort').value;
  get('sort-caption').textContent = (phone.matches ? sortShort : sortNames)[key];
  get('sort').parentElement.classList.toggle('applied',key!=='default');
}
function render(write=true) {
  const base = baseItems();
  const result = base.filter(p=>matches(p,selected));
  const sort = get('sort').value;
  if (sort === 'new') result.sort((a,b)=>Number(fresh(b))-Number(fresh(a)));
  if (sort === 'asc' || sort === 'desc') result.sort((a,b)=>(a.price-b.price)*(sort === 'asc'?1:-1));
  const title = query ? 'Поиск' : edit ? edits[edit].title : group==='Все' ? 'Каталог' : group;
  get('catalog-title').textContent = title;
  document.title = title+' — ВЕЩЬ';
  sortCaption();
  updateNavigation();
  get('catalog-total').textContent = countText(result.length);
  sizeFilter = selected.size.length===1 ? selected.size[0] : '';
  listing.innerHTML = result.map(resultCard).join('');
  listing.hidden = !result.length;
  get('no-results').hidden = !!result.length;
  const hasBase = base.length > 0;
  document.querySelector('.catalog-tools').hidden = !hasBase;
  if (!result.length) {
    const kids = group === 'Детям' && !products.some(p=>p.group===group);
    get('empty-heading').textContent = kids ? 'Детский раздел готовится' : query && !hasBase ? 'Ничего не найдено' : 'Таких вещей пока нет';
    get('empty-text').textContent = kids ? 'Здесь можно будет подобрать вещи по возрасту и росту.' :
      query && !hasBase ? 'Проверьте написание или попробуйте другой запрос.' : 'Попробуйте снять один из фильтров или посмотреть все модели.';
    get('clear').textContent = hasBase ? 'Сбросить фильтры' : 'Весь каталог';
  }
  drawCriteria();
  syncBookmarks();
  if (write) saveURL();
}

function optionRows(key) {
  const values = options[key].values;
  const searchBox = key==='brand' && options.brand.values.length>8 ?
    '<input class="brand-search" type="search" aria-label="Поиск бренда" placeholder="Найти бренд"><p hidden>Бренд не найден</p>' : '';
  return searchBox + values.map(v=>{
    if (key==='flag' && v==='Со скидкой' && !products.some(sale) && !selected.flag.includes(v)) return '';
    const hex = key==='color' && products.find(item=>item.color===v).hex;
    return `<label class="choice">
      <input type="checkbox" name="${key}" value="${escaped(v)}" ${selected[key].includes(v)?'checked':''}>
      ${hex?'<span class="fabric" style="background:'+hex+'"></span>':''}
      <span>${escaped(v)}</span><small aria-hidden="true"></small>
    </label>`;
  }).join('');
}
function facet(key,open) {
  const isPrice = key==='price';
  const label = isPrice ? 'Цена, ₽' : options[key].title;
  const picked = isPrice ? selected.min || selected.max : selected[key].length;

  const content = isPrice ? `<div class="bounds">${[['min','От'],['max','До']].map(([name,label])=>
    `<label>${label}<input type="text" inputmode="numeric" name="${name}" maxlength="7" pattern="[0-9]*" value="${selected[name]}" aria-label="Цена ${label.toLowerCase()}" aria-describedby="price-error"></label>`
  ).join('')}</div><p id="price-error" class="price-error" role="status"></p>` : optionRows(key);
  return `<details data-key="${key}" ${open || picked?'open':''}>
    <summary>${label}<span></span></summary>
    <div class="facet-options">${content}</div>
  </details>`;
}
function filterMarkup() {
  const kids = group === 'Детям';
  const fields = kids ? ['age','height','kind','brand','color','price'] : ['kind','brand','size','color','price'];
  const sections = fields.filter(k => k==='price' || options[k].values.length)
    .map(k=>facet(k, k===(kids?'age':'brand'))).join('');
  return `<form class="catalog-filters" novalidate>
    ${sections}
    <div data-key="flag" class="facet-options extra-options">${optionRows('flag')}</div>
    <div class="facet-actions">
      <button type="button" class="under reset-facets">Сбросить</button>
      <button class="primary" aria-live="polite">Показать</button>
    </div>
  </form>`;
}
function formSelection(form) {
  const choice = blank();
  const data = new FormData(form);
  for (const key of keys) choice[key] = data.getAll(key);
  choice.min = data.get('min'); choice.max = data.get('max');
  return choice;
}
function updateCounts(form,choice) {
  const items = baseItems();
  const reversed = choice.min && choice.max && Number(choice.min)>Number(choice.max);
  const invalid = ['min','max'].some(key=>choice[key] && !isPrice(choice[key])) ? 'Введите цену цифрами.' :
    reversed ? 'Цена «от» выше цены «до».' : '';
  const error = form.querySelector('.price-error');
  error.textContent = invalid;
  for (const key of ['min','max']) {
    const bad = choice[key] && (!isPrice(choice[key]) || reversed);
    form.elements[key].setAttribute('aria-invalid',String(Boolean(bad)));
  }
  for (const section of form.querySelectorAll('[data-key]')) {
    const key = section.dataset.key;
    const summary = section.querySelector('summary span');
    if (summary) {
      const n = key==='price' ? Number(Boolean(choice.min||choice.max)) : choice[key].length;
      summary.textContent = n ? '('+n+')' : '';
    }
    if (key==='price') continue;
    const pool = items.filter(p=>matches(p,choice,key));
    for (const input of section.querySelectorAll('input[type=checkbox]')) {
      const count = pool.filter(p=>hasValue(p,key,input.value)).length;
      input.closest('label').querySelector('small').textContent = count;
      input.disabled = !input.checked && !count && !invalid;
    }
  }
  const apply = form.querySelector('.primary');
  const total = items.filter(p=>matches(p,choice)).length;
  apply.disabled = !!invalid || !total;
  apply.textContent = invalid ? 'Проверьте цену' : total ? 'Показать '+countText(total) : 'Нет подходящих вещей';
  form.querySelector('.reset-facets').disabled = !tokens(choice).length;
  return !invalid;
}
function openFilters() {
  panel('Фильтры',filterMarkup(),'filters');
  const form = body.querySelector('form');
  const update = () => updateCounts(form,formSelection(form));
  const field = form.querySelector('.brand-search');
  if (field) field.oninput = () => {
    const labels = field.parentElement.querySelectorAll('.choice');
    labels.forEach(l=>l.hidden=!l.querySelector('input').value.toLowerCase().includes(field.value.trim().toLowerCase()));
    field.nextElementSibling.hidden = Array.from(labels).some(l=>!l.hidden);
  };
  form.addEventListener('input',e=>{ if (e.target!==field) update() });
  form.onsubmit = event => {
    event.preventDefault();
    if (!update() || form.querySelector('.primary').disabled) return;
    selected = formSelection(form);
    drawer.close();
    render();
    get('catalog').scrollIntoView();
  };
  form.querySelector('.reset-facets').onclick = () => {
    form.querySelectorAll('input').forEach(input=>{
      if (input.type==='checkbox') input.checked=false;
      else input.value='';
    });
    if (field) field.oninput();
    update();
  };
  update();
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
    b.title = n + (n === 1 ? ' колонка' : ' колонки');
    b.setAttribute('aria-label', b.title);
    b.innerHTML = '<span aria-hidden="true">' + '<i></i>'.repeat(n*n) + '</span>';
  });
  let choice = choices[1];
  try {
    const stored = Number(sessionStorage.getItem(viewKey()));
    if (choices.includes(stored)) choice = stored;
  } catch {}
  columns(choice);
  sortCaption();
}

function viewKey() { return 'vesh.catalog.columns.' + (phone.matches ? 'phone' : 'wide'); }
get('filters-button').onclick = openFilters;
get('clear').onclick = () => {
  if (baseItems().length) { selected=blank(); render(); }
  else resetAll();
  get('catalog-title').focus({preventScroll:true});
  get('catalog').scrollIntoView();
};
get('sort').onchange = () => render();
document.querySelector('.views').onclick = e=>{
  const btn = e.target.closest('button[data-cols]');
  if (!btn) return;
  columns(btn.dataset.cols);
  try { sessionStorage.setItem(viewKey(),btn.dataset.cols); } catch {}
};
search.onsubmit = event=>{
  event.preventDefault();
  if (searchPanel.matches(':popover-open')) searchPanel.hidePopover();
  query = search.elements.q.value.trim();
  selected = blank(); edit = ''; group = 'Все';
  get('sort').value = 'default';
  render();
  get('catalog').scrollIntoView();
  get('catalog-title').focus({preventScroll:true});
};
phone.addEventListener('change',setViewChoices);
window.addEventListener('popstate',()=>{
  if (drawer.open) drawer.close();
  handleURL();
});
setViewChoices();
handleURL();
})();
