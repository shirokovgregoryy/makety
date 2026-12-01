const folder = '../photos/';
const items = [
  {name:'Молочный флис', lines:['Молочный','флис'], brand:'The North Face', group:'Женское', photo:'05-white-fleece-on-person.svg', copy:'Тонкий узор на рукаве и высокий воротник на молнии.', detail:'Деталь рукава', origin:'90% 30%'},
  {name:'Худи с вышивкой', lines:['Худи','с вышивкой'], brand:'Adidas', group:'Мужское', photo:'01-hoodie-hanger.svg', portrait:'02-hoodie-on-person.svg', copy:'Свободная посадка, карман спереди и вышитая буква на груди.', detail:'Вышивка на груди', origin:'71% 36%'},
  {name:'Флис индиго', lines:['Флис','индиго'], brand:'The North Face', group:'Мужское', photo:'04-navy-fleece-hanger.svg', copy:'Глубокий синий цвет, короткая молния и вертикальный нагрудный карман.', detail:'Фактура флиса', origin:'69% 44%'},
  {name:'Флис с капюшоном', brand:'The North Face', group:'Женское', photo:'06-taupe-fleece-hanger.svg', copy:'Тёплый серый оттенок, швы реглан и молния по всей длине.'}
];
const el = id => document.getElementById(id);
let page = 0;
function showPage(index) {
  page = (index + 3) % 3;
  const item = items[page];
  el('portrait').src = folder + (item.portrait || item.photo);
  el('portrait').alt = item.name + ' — ' + item.brand;
  el('texture').src = folder + item.photo;
  el('texture').style.transformOrigin = item.origin;
  el('spread-title').replaceChildren(item.lines[0] + ' ', document.createElement('br'), item.lines[1]);
  el('caption').textContent = item.copy;
  el('detail-title').textContent = item.detail;
  el('counter').textContent = '0' + (page + 1) + ' / 03';
}
function inspect(item) {
  el('item-img').src = folder + item.photo;
  el('item-img').alt = item.name;
  el('item-brand').textContent = item.brand;
  el('item-title').textContent = item.name;
  el('item-copy').textContent = item.copy;
  el('item').showModal();
}
function filter(group) {
  const selected = items.filter(item => group === 'Все' || item.group === group);
  el('empty').hidden = selected.length > 0;
  el('items').replaceChildren(...selected.map(item => {
    const button = document.createElement('button');
    button.innerHTML = '<img loading="lazy" alt=""><strong></strong><small></small>';
    button.querySelector('img').src = folder + item.photo;
    button.querySelector('strong').textContent = item.name;
    button.querySelector('small').textContent = item.brand;
    button.onclick = () => inspect(item);
    return button;
  }));
  el('tabs').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.textContent === group)));
}
for (const group of ['Все','Женское','Мужское','Детское']) {
  const button = document.createElement('button');
  button.textContent = group;
  button.onclick = () => filter(group);
  el('tabs').append(button);
}
document.querySelectorAll('[data-cat]').forEach(link => link.onclick = () => filter(link.dataset.cat));
el('prev').onclick = () => showPage(page - 1);
el('next').onclick = () => showPage(page + 1);
el('open-item').onclick = event => { event.preventDefault(); inspect(items[page]); };
showPage(0);
filter('Все');
