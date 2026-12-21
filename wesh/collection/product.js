// Sample measurements, condition and stock are for the prototype only.
// Each record describes one specific item. Rows correspond to the labels on its guide.
(() => {
  if (typeof get!=='function') return;
const records = {
  fleece: {
    description:'Флис с высоким воротником и короткой молнией. На груди — вышивка и карман на молнии. Прямой низ, свободный рукав.',
    measures:{M:[57,69,63], L:[60,72,65]},
    photos:['Вид спереди','Посадка','Вид сзади','Фактура флиса и вышивка'],
    extra:[sheet(543,5,306),sheet(545,435,300)]
  },
  hoodie: {
    description:'Чёрное худи с контрастной вышивкой на груди. Свободный крой, спущенное плечо, капюшон со шнурком и сквозной карман.',
    measures:{XS:[50,61,58], S:[53,64,59], M:[56,67,61], L:[59,70,62]},
    photos:['Вид спереди','Посадка']
  },
  denim: {
    description:'Джинсы прямого кроя из тёмного денима. Средняя посадка, свободная штанина. На сгибах заметны более светлые участки ткани.',
    measures:{XS:[35,26,74], S:[37,27,76], M:[40,28,78], L:[43,29,80]},
    photos:['Крой штанин','Посадка сидя']
  },
  white: {
    description:'Молочный флис на молнии. Приталенный силуэт, воротник-стойка и рельефный узор на рукавах.',
    measures:{M:[49,60,61]}, photos:['Посадка','Деталь рукава']
  },
  taupe: {
    description:'Флис серо-коричневого оттенка с капюшоном. Рукав реглан, два боковых кармана и молния по всей длине.',
    measures:{S:[48,59,70]}, photos:['Вид спереди','Капюшон и молния']
  },
  beanie: {
    description:'Чёрная шапка в рубчик с широким отворотом. Замеры сняты без растяжения, с подогнутым краем.',
    measures:{Единый:[21,22]}, photos:['Вид сзади','Отворот']
  },
  sneakers: {
    description:'Кроссовки со вставками из замши и сетки. Светлая рельефная подошва, шнуровка в тон верха.',
    measures:{39:[25],40:[25.5],41:[26.5],42:[27]}, photos:['Вид сбоку','Подошва']
  },
  trench: {
    description:'Светлый тренч прямого кроя с поясом. Замеры сняты с застёгнутой вещи без пояса.',
    measures:{XS:[50,105,57], S:[52,107,59], M:[54,109,60], L:[56,111,61]}
  }
};
const labels = {
  tops:['Ширина под проймами','Длина по спинке','Длина рукава'],
  raglan:['Ширина под проймами','Длина по спинке','Рукав от горловины'],
  jeans:['Ширина пояса','Высота посадки','Длина по внутреннему шву'],
  hat:['Ширина','Высота с отворотом'], shoes:['Длина стельки']
};
const params = new URLSearchParams(location.search);
const item = find(params.get('id'));
if (!item) {
  document.title='Вещь не найдена — ВЕЩЬ';
  const main = get('main');
  main.className='not-found';
  main.innerHTML=`
    <img src="empty-hanger.svg" width="224" height="142" alt="">
    <h1>Вещь не найдена</h1>
    <p>Попробуйте поиск по названию вещи или бренду.</p>
    <a class="primary" href="catalog.html#catalog">Перейти в каталог</a>
    <button type="button" class="under" popovertarget="search-panel">Найти вещь</button>`;
  return;
}
const data = records[item.original || item.id] || {measures:{},description:''};
const guide = measureGuide(item);
const sold = !available(item);
const options = [...new Set([...item.sizes,...(item.unavailable||[])])];
const only = options.length===1;
const chosen = params.get('size');
let selected = stock(item,chosen) ? chosen : only && !sold ? options[0] : '';
const related = inStock.filter(p=>p.id!==item.id && p.front);
const shots = [item.front,item.back,...(data.extra||[])].map((view,i)=>
  view && {...view,caption:data.photos?.[i]}).filter(Boolean);
document.title = [item.name,item.brand,'ВЕЩЬ'].filter(Boolean).join(' — ');

function setupPath() {
  const link = get('back-to-list');
  const current = new URL('catalog.html',location.href);
  // Restore this tab's catalog only after a genuine visit from that list.
  try {
    const origin = JSON.parse(sessionStorage.getItem('vesh.catalog.origin'));
    if (origin?.id === item.id) {
      const from = new URL(origin.url);
      if (from.origin===current.origin && from.pathname===current.pathname &&
          (document.referrer===from.href.split('#')[0] || location.protocol==='file:')) {
        link.href=from.href;
        link.addEventListener('click',e=>{
          if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || history.length < 2) return;
          e.preventDefault();
          history.back();
        });
      }
    }
  } catch {}
  for (const [key,value] of [['group',item.group],['kind',item.kind]]) {
    current.searchParams.set(key,value);
    const crumb = document.createElement('a');
    crumb.textContent = value;
    crumb.href = current.href;
    link.parentElement.append(crumb);
  }
}

function renderInfo() {
  const brand = item.brand ? `<a class="maker" href="catalog.html?${new URLSearchParams({brand:item.brand})}">${escaped(item.brand)}</a>` : '';
  const facts = [
    ['Цвет',item.color],['Состояние',item.condition],
    ['Возраст',item.ages?.join(', ')],['Рост',item.heights?.map(n=>n+' см').join(', ')],
    ['Состав',item.composition || data.composition]
  ].filter(pair=>pair[1]);
  const sizesHTML = only ? '' : `<div class="sizes" role="radiogroup" aria-label="Размер на бирке">${options.map(s=>{
    const unavailable = !stock(item,s);
    return `<label><input type="radio" name="size" value="${escaped(s)}" ${s===selected?'checked':''} ${unavailable?'disabled':''}>
      <span>${escaped(s)}${unavailable?'<span class="sr-label">, нет в наличии</span>':''}</span></label>`;
  }).join('')}</div>`;
  const sizeText = only ? (options[0]==='Единый' ? 'Единый размер' : 'Размер на бирке · '+options[0]) : 'Размер на бирке';
  get('product-copy').innerHTML=`
    <div class="product-heading">
      <div>${brand}<h1 id="product-name">${escaped(item.name)}</h1></div>
      ${bookmark(item)}
    </div>
    <div class="product-price">${sale(item)?'<s>'+money(item.oldPrice)+'</s> ':''}<span class="price">${money(item.price)}</span></div>
    <dl class="facts">${facts.map(([name,value])=>`<div><dt>${name}</dt><dd>${escaped(value)}</dd></div>`).join('')}</dl>
    <form id="purchase">
      <div class="size-row">
        <span>${escaped(sizeText)}</span>
        <a class="under" id="measure-help" href="${escaped(guideURL(item))}">Как измерить</a>
      </div>
      ${sizesHTML}
      ${sold ? '<p class="sold-note">Эта вещь продана</p>' +
        (related.length ? '<a class="primary" href="#related">Смотреть похожие вещи</a>' :
          '<a class="primary" href="catalog.html">Перейти в каталог</a>') :
        '<button type="submit" class="primary" id="add-product"></button>'}
      <div id="measurements" aria-live="polite"></div>
    </form>
    <div class="more-info">
      ${data.description?.trim()?`<details><summary>Описание</summary><p>${escaped(data.description)}</p></details>`:''}
      <details><summary>Доставка и возврат</summary><p>Планируем доставку по России. Сроки, стоимость доставки и условия возврата появятся перед открытием магазина.</p><a href="help.html#delivery" class="under">Помощь покупателю</a></details>
    </div>
    <p class="product-note">Демонстрационная карточка. Цена, состояние и замеры приведены для примера.</p>`;
  get('purchase').onchange=e=>{
    selected=e.target.value;
    const url = new URL(location.href);
    url.searchParams.set('size',selected);
    history.replaceState(history.state,'',url);
    updateSize();
  };
  get('purchase').onsubmit=e=>{
    e.preventDefault();
    if (sold) return;
    if (!selected) {
      const tip=get('measurements');
      tip.classList.add('required-size');
      tip.textContent='Выберите размер на бирке.';
      get('purchase').querySelector('[role=radiogroup]').setAttribute('aria-invalid','true');
      get('purchase').querySelector('input:enabled').focus();
      return;
    }
    if (inBag()) location.href='cart.html';
    else add(item.id,selected);
  };
  updateSize();
  syncBookmarks();
  document.addEventListener('shopupdate',updateBasket);
}
function inBag() {
  return cart.some(row=>row.id===item.id && row.size===selected);
}
function updateBasket() {
  const btn = get('add-product');
  if (btn) btn.textContent = inBag() ? 'Перейти в корзину' : 'Добавить в корзину';
}
function updateSize() {
  const area = get('measurements');
  area.classList.remove('required-size');
  get('purchase').querySelector('[role=radiogroup]')?.removeAttribute('aria-invalid');
  const values = data.measures[selected];
  if (sold && !selected) area.textContent = '';
  else if (!selected) area.textContent = stock(item,chosen) || !chosen ?
    'Замеры появятся после выбора размера.' : 'Этого размера уже нет. Выберите другой.';
  else if (!values) area.textContent = 'Замеры уточняются.';
  else area.innerHTML=`<dl class="garment-measures">${labels[guide].map((label,i)=>
    `<div><dt>${label}</dt><dd>${values[i].toLocaleString('ru-RU')} см</dd></div>`).join('')}</dl>`;
  get('measure-help').href=guideURL(item,selected);
  updateBasket();
}
function showRelated() {
  const suggestions = related;
  const relevance = p => (p.kind===item.kind ? 4 : 0) + (p.group===item.group ? 2 : 0) + (item.brand && p.brand===item.brand ? 1 : 0);
  suggestions.sort((a,b)=>relevance(b)-relevance(a));
  if (!suggestions.length) return;
  if (sold) get('related-title').textContent='Похожие вещи';
  get('related-items').innerHTML=suggestions.slice(0,4).map(resultCard).join('');
  get('related').hidden=false;
}

// One native strip for paired desktop photos and swipeable mobile photos.
let galleryObserver;
function setupGallery() {
  galleryObserver?.disconnect();
  const gallery=get('product-gallery');
  gallery.onkeydown=null;
  if (!shots.length) {
    get('viewer').onclose=null;
    gallery.innerHTML='<div class="blank-photo product-placeholder">Фото готовится</div>';
    return;
  }
  const caption=i=>shots[i].caption || 'Фото '+(i+1);
  gallery.innerHTML=`<div class="gallery-track"><div class="product-strip" id="photo-strip">${shots.map((shot,i)=>
    `<button class="frame product-shot" aria-haspopup="dialog" aria-label="Увеличить фото ${i+1}. ${escaped(caption(i))}">
      ${media(shot,'',i<2,'')}
    </button>`).join('')}</div></div>
    ${shots.length>1?`<div class="strip-steps">${shots.map((_,i)=>
      `<button aria-label="Фото ${i+1}. ${escaped(caption(i))}" aria-pressed="${i===0}"></button>`).join('')}</div>`:''}`;
  const strip=gallery.querySelector('.product-strip');
  const frames=[...strip.children];
  const steps=gallery.querySelectorAll('.strip-steps button');
  let target=null;
  const stride=()=>Math.abs(frames[1].offsetLeft-frames[0].offsetLeft);
  const visibleCount=()=>stride()+frames[1].offsetWidth<=strip.clientWidth+1 ? 2 : 1;
  const lastStart=()=>frames.length-visibleCount();
  function nearest() {
    const left=Math.abs(strip.scrollLeft);
    // The last photo may snap to the far edge instead of the start.
    return left>=strip.scrollWidth-strip.clientWidth-1 ? lastStart() : Math.round(left/stride());
  }
  function toSlide(i) {
    target=Math.min(i,lastStart());
    const left=frames[target].offsetLeft-frames[0].offsetLeft;
    strip.scrollTo({left,behavior:motion()});
  }
  function reveal(i) {
    frames[i].focus({preventScroll:true});
    const start=nearest();
    if (i<start || i>=start+visibleCount()) toSlide(i);
  }
  if (frames.length>1) {
    const arrows=['prev','next'].map((name,i)=>{
      const button=get('view-'+name).cloneNode(true);
      button.hidden=true;
      button.id='photo-'+name;
      button.className='gallery-arrow';
      button.setAttribute('aria-controls',strip.id);
      button.onclick=()=>move(i===0?-1:1);
      strip.parentNode.append(button);
      return button;
    });
    function move(direction) {
      const positions=lastStart()+1;
      toSlide(((target??nearest())+direction+positions)%positions);
    }
    function syncStrip() {
      const active=nearest();
      steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(active===i)));
      if (active===target) target=null;
    }
    galleryObserver=new ResizeObserver(()=>{
      arrows.forEach(btn=>btn.hidden=strip.scrollWidth<=strip.clientWidth+1);
      target=null;
      syncStrip();
    });
    galleryObserver.observe(strip);
    steps.forEach((btn,i)=>btn.onclick=()=>toSlide(i));
    strip.addEventListener('scroll',syncStrip,{passive:true});
    strip.addEventListener('scrollend',()=>{target=null;});
    gallery.onkeydown=e=>{
      if (e.key!=='ArrowRight' && e.key!=='ArrowLeft') return;
      e.preventDefault();
      const direction=(e.key==='ArrowRight'?1:-1)*(getComputedStyle(strip).direction==='rtl'?-1:1);
      const focused=frames.indexOf(e.target);
      if (focused===-1) return move(direction);
      const next=(focused+direction+frames.length)%frames.length;
      reveal(next);
    };
  }
  const viewer=get('viewer'), viewport=get('view-window'), image=get('view-image');
  const zoom=get('view-zoom');
  let current=0, magnified=false;
  function toggleZoom(on,point) {
    const rect=image.getBoundingClientRect();
    const x=point?.detail ? (point.clientX-rect.left)/rect.width : .5;
    const y=point?.detail ? (point.clientY-rect.top)/rect.height : .5;
    magnified=on;
    viewer.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-pressed',String(on));
    zoom.setAttribute('aria-label',on?'Уменьшить':'Увеличить');
    image.setAttribute('aria-label',on?'Уменьшить фото':'Увеличить фото');
    viewport.scrollLeft=x*image.offsetWidth-viewport.clientWidth/2;
    viewport.scrollTop=y*image.offsetHeight-viewport.clientHeight/2;
  }
  function select(i) {
    current=(i+shots.length)%shots.length;
    image.innerHTML=media(shots[current],'',true,'');
    get('view-count').textContent=(current+1)+' / '+shots.length;
    get('view-description').textContent=caption(current);
    toggleZoom(false);
  }
  frames.forEach((el,i)=>el.onclick=()=>{
    if (!viewer.open) viewer.showModal();
    select(i);
  });
  viewer.onclose=()=>{
    if (frames.length>1) reveal(current);
  };
  get('view-close').onclick=()=>viewer.close();
  get('view-prev').onclick=()=>select(current-1);
  get('view-next').onclick=()=>select(current+1);
  get('view-prev').hidden=get('view-next').hidden=shots.length<2;
  zoom.onclick=()=>toggleZoom(!magnified);
  viewer.onkeydown=e=>{
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault();
      select(current+(e.key==='ArrowRight'?1:-1));
    }
  };
  let pointer=null, moved=false;
  image.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    moved=false;
    pointer={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};
    image.setPointerCapture(e.pointerId);
  };
  image.onpointermove=e=>{
    if (!pointer || !e.isPrimary) return;
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if (Math.hypot(dx,dy)>6) moved=true;
    if (magnified && moved) {
      viewport.scrollLeft=pointer.left-dx;
      viewport.scrollTop=pointer.top-dy;
    }
  };
  image.onpointerup=e=>{
    if (!pointer || !e.isPrimary) return;
    const dx=e.clientX-pointer.x;
    if (!magnified && Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.clientY-pointer.y)) {
      moved=true;
      select(current+(dx<0?1:-1));
    }
    pointer=null;
  };
  image.onpointercancel=()=>{pointer=null};
  image.onclick=e=>{if (!moved || !e.detail) toggleZoom(!magnified,e)};
}
// A missing source can affect several crops. Remove all of them from both galleries.
function skipFailedShot(event) {
  const img=event.target;
  if (!img.matches('img')) return;
  const remaining=shots.filter(s=>s.src!==img.getAttribute('src'));
  if (remaining.length===shots.length) return;
  const viewer=get('viewer');
  const reopen=viewer.open;
  shots.splice(0,shots.length,...remaining);
  setupGallery();
  if (reopen) {
    if (shots.length) get('photo-strip').querySelector('button').click();
    else viewer.close();
  }
}
get('product-gallery').addEventListener('error',skipFailedShot,true);
get('view-image').addEventListener('error',skipFailedShot,true);
setupPath();
renderInfo();
setupGallery();
showRelated();
  document.querySelector('.load-fallback')?.remove();
})();
