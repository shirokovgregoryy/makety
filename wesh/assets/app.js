const base = '../assets/';
const products = [
  {id:'navy',brand:'The North Face',name:'Флисовая кофта на молнии',department:'men',image:'placeholder.png',alt:'Тёмно-синяя флисовая кофта на вешалке',gallery:[['placeholder.png','На вешалке'],['placeholder-tall.png','На человеке и детали']]},
  {id:'hoodie',brand:'Adidas',name:'Толстовка с капюшоном',department:'men',image:'placeholder.png',alt:'Чёрная толстовка с капюшоном на вешалке',gallery:[['placeholder.png','На вешалке'],['placeholder-tall.png','На человеке']]},
  {id:'white',brand:'The North Face',name:'Светлая флисовая кофта',department:'women',image:'placeholder.png',alt:'Светлая флисовая кофта на человеке',gallery:[['placeholder.png','На человеке']]},
  {id:'taupe',brand:'The North Face',name:'Флисовая толстовка с капюшоном',department:'women',image:'placeholder.png',alt:'Серо-коричневая флисовая толстовка на вешалке',gallery:[['placeholder.png','На вешалке']]}
];
const $ = selector => document.querySelector(selector);
let department='all', query='', favoritesOnly=false, currentProduct=null;
const favorites = new Set();
const grid=$('#products');
function render(){
  const visible=products.filter(p=>(department==='all'||p.department===department)&&(!favoritesOnly||favorites.has(p.id))&&`${p.brand} ${p.name}`.toLocaleLowerCase('ru').includes(query.toLocaleLowerCase('ru')));
  grid.replaceChildren();
  visible.forEach(p=>{
    const card=document.createElement('article'); card.className='product';
    card.innerHTML=`<div class="product-image"><button class="product-open" data-product="${p.id}" aria-label="Открыть: ${p.name}"><img src="${base+p.image}" alt="Место для фотографии" width="960" height="1280" loading="lazy"></button><button class="favorite" data-favorite="${p.id}" aria-label="${favorites.has(p.id)?'Убрать из избранного':'В избранное'}: ${p.name}" aria-pressed="${favorites.has(p.id)}"><svg aria-hidden="true"><use href="#i-heart"/></svg></button></div><div class="product-meta"><p class="product-brand">${p.brand}</p><button class="product-name" data-product="${p.id}">${p.name}</button><p class="product-details">Характеристики пока не указаны</p><p class="product-price">Цена пока не указана</p></div>`;
    grid.append(card);
  });
  $('#empty').hidden=visible.length>0;
  $('#empty-text').textContent=favoritesOnly?'Для проверки избранного нажмите на сердце у любого примера.':department==='kids'?'Для детского раздела пока нет примеров карточек.':'Измените запрос или покажите все примеры.';
  $('#results-count').textContent=`Показано ${visible.length} из ${products.length}`;
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===department));
  document.querySelectorAll('[data-department]').forEach(a=>{if(a.dataset.department===department&&department!=='all')a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  $('#fav-count').textContent=favorites.size;
  $('#favorites-button').setAttribute('aria-pressed',favoritesOnly);
}
function reset(){department='all';query='';favoritesOnly=false;$('.search input').value='';render();}
function showProduct(id){
  const p=products.find(item=>item.id===id);currentProduct=p;
  $('#detail-cart').textContent='Добавить в макете';
  $('#cart-feedback').textContent='Демонстрация интерфейса. Заказы пока не принимаются.';
  $('#product-title').textContent=p.name;$('#detail-brand').textContent=p.brand;$('#detail-price').textContent='Цена пока не указана';
  $('#detail-image').src=base+p.image;$('#detail-image').alt='Место для фотографии';
  const controls=$('#gallery-controls');controls.replaceChildren();
  p.gallery.forEach(([file,label],i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',i===0);b.onclick=()=>{$('#detail-image').src=base+file;$('#detail-image').alt='Место для фотографии: '+label.toLowerCase();controls.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',other===b));};controls.append(b);});
  $('#product-dialog').showModal();
}
const info={cart:['Корзина','Заказы пока не принимаются. Корзина и оформление заказа представлены только как элементы будущего сайта.'],delivery:['Доставка и оплата','Планируется доставка СДЭК по России и оплата через ЮMoney. Сроки, стоимость и подробные условия будут добавлены после согласования с владелицей.'],returns:['Возврат','Условия возврата ещё согласуются. В этом макете сроки и правила не установлены.'],measurements:['Размеры и замеры','В карточке будут отдельно указаны размер на бирке и фактические замеры. Для детской одежды предусмотрим возраст и рост.'],contacts:['Контакты','Контактные данные и ссылки на страницы магазина будут добавлены после получения от владелицы.'],privacy:['Конфиденциальность','Текст политики и реквизиты появятся после подготовки документов. Этот макет не отправляет введённые данные на сервер.']};
function showInfo(key){const [title,text]=info[key];$('#info-title').textContent=title;$('#info-text').textContent=text;$('#info-dialog').showModal();}
document.addEventListener('click',e=>{
  const product=e.target.closest('[data-product]');if(product)showProduct(product.dataset.product);
  const favorite=e.target.closest('[data-favorite]');if(favorite){const id=favorite.dataset.favorite;favorites.has(id)?favorites.delete(id):favorites.add(id);const nextPressed=favorites.has(id);if(favoritesOnly)render();else{favorite.setAttribute('aria-pressed',nextPressed);favorite.setAttribute('aria-label',`${nextPressed?'Убрать из избранного':'В избранное'}: ${products.find(p=>p.id===id).name}`);$('#fav-count').textContent=favorites.size;}}
  const filter=e.target.closest('[data-filter]');if(filter){department=filter.dataset.filter;favoritesOnly=false;render();}
  const link=e.target.closest('[data-department]');if(link){department=link.dataset.department;query='';favoritesOnly=false;$('.search input').value='';render();}
  const brand=e.target.closest('[data-brand]');if(brand){department='all';query=brand.dataset.brand;favoritesOnly=false;$('.search input').value=query;render();$('#finds').scrollIntoView();}
  const help=e.target.closest('[data-info]');if(help)showInfo(help.dataset.info);
  if(e.target.closest('.close-button,.dismiss'))e.target.closest('dialog').close();
});
$('.search form').addEventListener('submit',e=>{e.preventDefault();department='all';favoritesOnly=false;query=$('.search input').value.trim();render();$('#finds').scrollIntoView();});
$('.search input').addEventListener('search',()=>{if(!$('.search input').value){query='';render();}});
$('#favorites-button').onclick=()=>{favoritesOnly=!favoritesOnly;department='all';query='';$('.search input').value='';render();$('#finds').scrollIntoView();};
$('#reset').onclick=reset;
$('#detail-cart').onclick=()=>{$('#detail-cart').textContent='Добавлено в макете';$('#cart-feedback').textContent='Элемент добавлен только для проверки макета. Заказ не создаётся.';};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();}}));
render();

const searchToggle = $('#search-toggle');
searchToggle.addEventListener('click',()=>{
  const row=$('#search-row');row.hidden=!row.hidden;
  searchToggle.setAttribute('aria-expanded',!row.hidden);
  if(!row.hidden)$('#query').focus();
});
$('#menu-toggle').addEventListener('click',()=>{
  const nav=$('#main-nav');const open=nav.classList.toggle('is-open');
  $('#menu-toggle').setAttribute('aria-expanded',open);
});
$('#main-nav').addEventListener('click',e=>{
  if(e.target.closest('a')){
    $('#main-nav').classList.remove('is-open');
    $('#menu-toggle').setAttribute('aria-expanded','false');
  }
});
