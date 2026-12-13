// The catalog uses the same items, gallery, favorites and bag as the home page.
(() => {
const phone = matchMedia('(max-width:680px)');
const compact = matchMedia('(max-width:980px)');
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
const sortNames = {default:'Сортировка',new:'Сначала новые',asc:'Сначала дешевле',desc:'Сначала дороже'};
const escaped = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const listing = get('listing');
const filters = get('facets');
const search = get('header-search');
const tabs = get('categories');
let group = 'Все', query = '', edit = '', selected = blank();
let filterForm;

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
function saveURL() {
  const url = new URL(location.href);
  const params = new URLSearchParams();
  if (group !== 'Все') params.set('group',group);
  if (edit) params.set('edit',edit);
  if (query) params.set('q',query);
  for (const key of keys) for (const v of selected[key]) params.append(key,v);
  for (const key of ['min','max']) if (selected[key]) params.set(key,selected[key]);
  if (get('sort').value !== 'default') params.set('sort',get('sort').value);
  url.search = params.toString();
  if (url.href !== location.href) history.pushState(null,'',url);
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
  return `<article class="card">
    ${productFrame(p)}
    <div class="item-caption">
      <button class="item-title" data-detail="${p.id}"><span>${escaped(title)}</span><span>${escaped(subtitle)}</span></button>
      <button class="bookmark" data-bookmark="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="В избранное: ${escaped(p.name)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.7 3.6 12.2C-1.8 6.4 6.2-1.2 12 5.9c5.8-7.1 13.8.5 8.4 6.3Z"/></svg>
      </button>
      <div class="item-price">${sale(p)?'<s>'+money(p.oldPrice)+'</s> ':''}<span class="price">${money(p.price)}</span></div>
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
  get('brand-button').classList.toggle('applied',!!selected.brand.length);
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
      (row.firstElementChild || tabs.querySelector('[aria-pressed=true]')).focus({preventScroll:true});
    };
    row.append(button);
  }
  if (edit) action('Весь каталог',()=>{edit='';render()},true);
  for (const [key,v,label] of items) action(label,()=>{
    if (key === 'q') query = search.elements.q.value = '';
    else if (Array.isArray(selected[key])) selected[key] = selected[key].filter(x=>x!==v);
    else selected[key] = '';
    render();
  });
  if (items.length>1) action('Сбросить все',()=>{selected=blank();query=search.elements.q.value='';render()},true);
  row.hidden = !row.childElementCount;
}
function render(write=true, refresh=true) {
  const result = baseItems().filter(p=>matches(p,selected));
  const sort = get('sort').value;
  if (sort === 'new') result.sort((a,b)=>Number(fresh(b))-Number(fresh(a)));
  if (sort === 'asc' || sort === 'desc') result.sort((a,b)=>(a.price-b.price)*(sort === 'asc'?1:-1));
  const title = query ? 'Поиск' : edit ? edits[edit].title : 'Каталог';
  get('catalog-title').textContent = title;
  document.title = title+' — ВЕЩЬ';
  get('sort-caption').textContent = sortNames[sort];
  get('sort').parentElement.classList.toggle('applied',sort!=='default');
  get('catalog-total').textContent = countText(result.length);
  tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.group===group)));
  sizeFilter = selected.size.length===1 ? selected.size[0] : '';
  listing.innerHTML = result.map(resultCard).join('');
  listing.hidden = !result.length;
  get('no-results').hidden = !!result.length;
  if (!result.length) {
    const kids = group === 'Детям' && !products.some(p=>p.group===group);
    get('empty-heading').textContent = kids ? 'Детский раздел готовится' : query ? 'Ничего не найдено' : 'Таких вещей пока нет';
    get('empty-text').textContent = kids ? 'Здесь можно будет подобрать вещи по возрасту и росту.' :
      query ? 'Проверьте написание или попробуйте другой запрос.' : 'Попробуйте снять один из фильтров или посмотреть все модели.';
    get('clear').textContent = kids ? 'Весь каталог' : 'Сбросить выбор';
  }
  drawCriteria();
  syncBookmarks();
  if (refresh) mountFilters();
  else updateCounts(filterForm,selected);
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
    `<label>${label}<input type="text" inputmode="numeric" name="${name}" maxlength="7" pattern="[0-9]*" value="${selected[name]}" aria-label="Цена ${label.toLowerCase()}"></label>`
  ).join('')}</div><p class="price-error" role="status"></p>` : optionRows(key);
  return `<details data-key="${key}" ${open || picked?'open':''}>
    <summary>${label}<span></span></summary>
    <div class="facet-options">${content}</div>
  </details>`;
}
function filterMarkup(mode) {
  const mobile = mode!=='sidebar';
  const focusBrand = mode==='brand';
  const kids = group === 'Детям';
  const fields = kids ? ['age','height','kind','brand','color','price'] : ['kind','brand','size','color','price'];
  if (focusBrand) fields.unshift(...fields.splice(fields.indexOf('brand'),1));
  const sections = fields.filter(k => k==='price' || options[k].values.length)
    .map(k=>facet(k,focusBrand ? k==='brand' : ['kind','brand','age'].includes(k))).join('');
  return `<form class="catalog-filters">
    ${sections}
    <div data-key="flag" class="facet-options extra-options">${optionRows('flag')}</div>
    <div class="facet-actions">
      <button type="button" class="under reset-facets">Сбросить${mobile?'':' фильтры'}</button>
      ${mobile?'<button class="primary" aria-live="polite">Показать</button>':''}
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
  if (!form) return true;
  const items = baseItems();
  const invalid = ['min','max'].some(key=>choice[key] && !isPrice(choice[key])) ? 'Введите цену цифрами.' :
    choice.min && choice.max && Number(choice.min)>Number(choice.max) ? 'Цена «от» выше цены «до».' : '';
  const error = form.querySelector('.price-error');
  if (error) error.textContent = invalid;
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
  if (apply) {
    const clearing = !total && tokens(choice).length < tokens(selected).length;
    apply.disabled = !!invalid || (!total && !clearing);
    apply.textContent = invalid ? 'Проверьте цену' : total ? 'Показать '+countText(total) : clearing ? 'Применить' : 'Нет подходящих вещей';
  }
  form.querySelector('.reset-facets').disabled = !tokens(choice).length;
  return !invalid;
}
function bindFilters(form,mode) {
  const sidebar = mode==='sidebar';
  function update(commit) {
    const choice = formSelection(form);
    if (!updateCounts(form,choice)) return;
    if (commit) {
      // Enter and the following blur can both commit the same form.
      // Don't replace a button the shopper is about to click.
      if (sidebar && JSON.stringify(choice) === JSON.stringify(selected)) return;
      selected = choice;
      if (!sidebar) drawer.close();
      render(true,!sidebar);
      if (!sidebar || get('criteria').parentElement.getBoundingClientRect().top < 0) get('catalog').scrollIntoView();
    }
  }
  const field = form.querySelector('.brand-search');
  if (field) field.oninput = () => {
    const labels = field.parentElement.querySelectorAll('.choice');
    labels.forEach(l=>l.hidden=!l.querySelector('input').value.toLowerCase().includes(field.value.trim().toLowerCase()));
    field.nextElementSibling.hidden = Array.from(labels).some(l=>!l.hidden);
  };
  form.addEventListener('input',e=>{
    if (e.target.type==='text') update(false);
  });
  form.addEventListener('change',e=>{if(e.target!==field) update(sidebar)});
  // A form with two price fields and no submit button won't submit on Enter.
  if (sidebar) form.addEventListener('keydown',event=>{
    if (event.key==='Enter' && event.target.matches('input[type=text],input[type=search]')) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  form.onsubmit = event => {event.preventDefault();update(true)};
  form.querySelector('.reset-facets').onclick = () => {
    form.querySelectorAll('input').forEach(input=>{
      if (input.type==='checkbox') input.checked=false;
      else input.value='';
    });
    if (field) field.oninput();
    update(sidebar);
  };
  update(false);
}
function mountFilters() {
  const expanded = Array.from(filters.querySelectorAll('details[open]'),el=>el.dataset.key);
  filters.replaceChildren();
  filterForm = null;
  if (compact.matches) return;
  filters.innerHTML = filterMarkup('sidebar');
  filterForm = filters.querySelector('form');
  filterForm.querySelectorAll('details').forEach(el=>{ if(expanded.includes(el.dataset.key)) el.open=true; });
  bindFilters(filterForm,'sidebar');
}
function openFilters(mode) {
  panel('Фильтры',filterMarkup(mode),'filters');
  bindFilters(body.querySelector('form'),mode);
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

tabs.innerHTML = groups.map(g=>`<button data-group="${g}">${g}</button>`).join('');
tabs.onclick = event=>{
  const button = event.target.closest('[data-group]');
  if (!button || group===button.dataset.group) return;
  if (group==='Детям' || button.dataset.group==='Детям') selected = blank();
  group = button.dataset.group;
  render();
};
get('filters-button').onclick = () => openFilters('full');
get('brand-button').onclick = () => openFilters('brand');
get('clear').onclick = resetAll;
get('sort').onchange = () => render();
document.querySelector('.views').onclick = e=>{
  const btn = e.target.closest('button[data-cols]');
  if (btn) columns(btn.dataset.cols);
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
compact.addEventListener('change',()=>{
  if (drawer.open && drawer.dataset.type==='filters') drawer.close();
  mountFilters();
});
window.addEventListener('popstate',()=>{
  if (drawer.open) drawer.close();
  handleURL();
});
setViewChoices();
handleURL();
})();
