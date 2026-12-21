// Interactive mock only. No credentials or contact details are sent anywhere.
(() => {
  if (typeof get!=='function' || typeof customerDemo==='undefined') return;
  const main=get('main'), message=get('account-status');
  const {key,sampleEmail,points,restore}=customerDemo;
  const stages=['Принят','Собран','В пути','В пункте выдачи','Получен'];
  // Historical lines capture the item at purchase, including the price paid.
  const orders=[
    {id:'1048',date:'12 декабря 2026',step:2,point:0,customer:'Анна Смирнова',items:[
      {id:'white',size:'M',qty:1,price:3400,discount:0,name:'Флис с узором',brand:'The North Face',front:photo('05-white-fleece-on-person.webp')},
      {id:'hoodie',size:'S',qty:1,price:2900,discount:0,name:'Худи с вышивкой',brand:'Adidas',front:photo('01-hoodie-hanger.webp')}
    ]},
    {id:'0932',date:'18 ноября 2026',step:4,point:1,customer:'Анна Смирнова',items:[
      {id:'fleece-archive',size:'L',qty:1,price:3900,discount:0,name:'Флис на молнии',brand:'The North Face',front:photo('04-navy-fleece-hanger.webp')}
    ]}
  ];
  const tabs={orders:'Заказы',favorites:'Избранное',profile:'Профиль',delivery:'Доставка'};
  const titles={orders:'Мои заказы',favorites:'Избранное',profile:'Личные данные',delivery:'Пункт выдачи'};
  const backIcon='<svg class="return-icon" aria-hidden="true" viewBox="0 0 20 16"><path d="M18 8H2m6-6L2 8l6 6"/></svg>';
  const submit=label=>`<button class="primary" type="submit">${label}</button>`;
  const field=(id,label,input)=>`<div class="account-field"><label for="${id}">${label}</label>
    <input id="${id}" aria-describedby="${id}-error" ${input}>
    <span id="${id}-error" class="field-error" role="alert"></span></div>`;
  const empty=(text)=>`<div class="account-empty"><p>${text}</p><a href="catalog.html" class="under">Перейти в каталог</a></div>`;
  function error(id,text) {
    get(id).setAttribute('aria-invalid','true');
    get(id+'-error').textContent=text;
    get(id).focus();
  }
  main.addEventListener('input',e=>{
    if (!e.target.hasAttribute('aria-invalid')) return;
    e.target.removeAttribute('aria-invalid');
    get(e.target.id+'-error').textContent='';
  });
  let afterLogin='orders';
  let profile=restore(), email='', code='', storageAvailable=true;
  function save(data) {
    profile=data;
    try {
      if (data) sessionStorage.setItem(key,JSON.stringify(data));
      else sessionStorage.removeItem(key);
    } catch {storageAvailable=false}
  }
  function replace(hash='') {
    history.replaceState(null,'',location.pathname+(hash?'#'+hash:''));
  }
  function enter(address) {
    save(address===sampleEmail
      ? {email:address,first:'Анна',last:'Смирнова',phone:'',point:0}
      : {email:address,first:'',last:'',phone:'',point:null});
    email=code='';
    replace(afterLogin);
    afterLogin='orders';
    render();
  }
  function guest() {
    const verify=location.hash==='#code' && email && code;
    const title=verify?'Код подтверждения':'Личный кабинет';
    document.title=title+' — ВЕЩЬ';
    main.innerHTML=`<section class="auth">
      <h1 tabindex="-1">${title}</h1>
      ${verify?`<p class="intro">${escaped(email)} <button class="under" id="change-email">Изменить</button></p>
        <form id="verify" novalidate autocomplete="off">
        ${field('login-code','Код из письма','inputmode="numeric" maxlength="6" autocomplete="off" required')}
        <p class="code-sample">Код для примера <strong id="demo-code">${code}</strong>. Письмо не отправляется.</p>
        ${submit(email===sampleEmail?'Войти':'Создать кабинет')}
        </form>
        <button type="button" id="resend" class="under auth-link">Получить новый код</button>`
        :`<p class="intro">Введите почту для входа или регистрации.</p>
        <form id="login" novalidate autocomplete="off">
          ${field('login-email','Электронная почта',`type="email" inputmode="email" maxlength="160" value="${escaped(email)}" placeholder="name@example.com" autocomplete="off" required`)}
          <label class="permission">
            <input type="checkbox" id="profile-consent" required autocomplete="off" aria-describedby="profile-consent-error">
            <span>Даю согласие на <a href="consent.html#account" target="_blank" rel="noopener">обработку данных для личного кабинета<span class="sr-label"> (откроется в новой вкладке)</span></a></span>
          </label>
          <p class="field-error" id="profile-consent-error" role="alert"></p>
          ${submit('Получить код')}
        </form>
        <button class="under auth-link" id="open-sample">Посмотреть пример с заказами</button>
        <p class="fine">Демоверсия. Используйте вымышленную почту.<br>Код появится на экране.</p>`}
    </section>`;
    if (!verify) {
      get('open-sample').onclick=()=>enter(sampleEmail);
      const consent=get('profile-consent');
      get('login-email').oninput=()=>{consent.checked=false};
      get('login').onsubmit=e=>{
        e.preventDefault();
        const input=get('login-email');
        email=input.value.trim().toLowerCase();
        if (!validEmail(input)) return error(input.id,'Укажите почту в формате name@example.com.');
        if (!consent.checked) return error(consent.id,'Чтобы получить код, подтвердите согласие для кабинета.');
        code='482617';
        location.hash='code';
      };
      return;
    }
    get('change-email').onclick=()=>{
      replace(); code=''; guest(); get('login-email').focus();
    };
    get('resend').onclick=()=>{
      code=String((Number(code)+173029)%900000+100000);
      get('demo-code').textContent=code;
      get('login-code').value='';
      get('login-code').dispatchEvent(new Event('input',{bubbles:true}));
      message.textContent='Новый демонстрационный код '+code;
      get('login-code').focus();
    };
    get('verify').onsubmit=e=>{
      e.preventDefault();
      if (get('login-code').value.trim()!==code) return error('login-code','Код не совпадает. Проверьте шесть цифр или получите новый код.');
      enter(email);
    };
  }
  const lineTotal = line=>line.price*line.qty-line.discount;
  const orderTotal = order=>money(order.items.reduce((total,line)=>total+lineTotal(line),0));
  function historyList() {
    if (profile.email!==sampleEmail) return empty('У вас пока нет заказов.');
    return `<div class="orders">${orders.map(order=>`
      <a href="#order-${order.id}" class="order">
        <span class="order-photos">${order.items.map(thumbnail).join('')}</span>
        <span class="order-about"><span class="order-state">${stages[order.step]}</span>
        <span>Заказ № ${order.id}</span><span class="secondary">${order.date}</span></span>
        <span class="price">${orderTotal(order)}</span>
        <span class="order-detail-link under">Подробнее</span>
      </a>`).join('')}</div>`;
  }
  function orderDetail(order) {
    return `<a class="back-orders" href="#orders">${backIcon}Мои заказы</a>
      <div class="order-top"><h2 tabindex="-1">Заказ № ${order.id}</h2><span class="secondary">${order.date}</span></div>
      <ol class="order-steps" aria-label="Статус заказа">${stages.map((stage,i)=>
        `<li ${i===order.step?'aria-current="step"':i<order.step?'class="done"':''}>${stage}</li>`).join('')}</ol>
      ${order.items.map(line=>{
        const current=find(line.id);
        const tag=current?'a':'div';
        return `<${tag} class="ordered-item" ${current?itemLink(current,line.size):''}>${thumbnail(line)}
          <span><span class="product-name">${escaped(line.name)}</span><span class="secondary">${escaped(line.brand)}</span>
          <span>Размер ${escaped(line.size)} · ${line.qty} шт.</span></span>
          <span class="price">${money(lineTotal(line))}</span></${tag}>`;
      }).join('')}
      <div class="order-total"><span>Сумма за вещи</span><span class="price">${orderTotal(order)}</span></div>
      <div class="order-shipping">
        <div><h3>Пункт выдачи СДЭК</h3><p>${points[order.point].join(', ')}</p></div>
        <div><h3>Получатель</h3><p>${escaped(order.customer)}</p></div>
      </div>
      <a class="under" href="help.html#delivery">Доставка и возврат</a>`;
  }
  function savedList() {
    if (!saved.size) return empty('Здесь появятся вещи, которые вы отметите сердцем.');
    return `<div class="listing grid">${[...saved].map(id=>{
      const p=find(id);
      if (available(p)) return resultCard(p);
      return `<article class="card"><div class="frame"><a class="pic" ${itemLink(p)} aria-label="Рассмотреть: ${escaped(p.name)}">${media(p.front)}</a></div>
        <div class="item-caption"><a class="item-title" ${itemLink(p)}><span>${escaped(p.brand||p.name)}</span><span>${escaped(p.brand?p.name:p.color)}</span></a>
        ${bookmark(p)}<span class="item-price">Продано</span></div></article>`;
    }).join('')}</div>`;
  }
  function profileInfo(edit=false) {
    const name=[profile.first,profile.last].filter(Boolean).join(' ');
    if (!edit) return `<div class="profile-info">
      <dl class="account-facts">
        <div><dt>Имя и фамилия</dt><dd>${escaped(name||'Не указаны')}</dd></div>
        <div><dt>Электронная почта</dt><dd>${escaped(profile.email)}</dd></div>
        <div><dt>Телефон</dt><dd>${escaped(profile.phone||'Не указан')}</dd></div>
      </dl>
      <button class="under" id="edit-profile">Изменить данные</button></div>`;
    return `<form class="profile-edit" id="details-form" autocomplete="off" novalidate>
      ${field('first','Имя',`value="${escaped(profile.first)}" maxlength="45" required`)}
      ${field('last','Фамилия',`value="${escaped(profile.last)}" maxlength="60"`)}
      ${field('phone','Телефон',`type="tel" inputmode="tel" value="${escaped(profile.phone)}" maxlength="24" placeholder="+7 (000) 000-00-00"`)}
      <p class="fine">Для примера используйте вымышленные данные.</p>
      <div class="form-actions">${submit('Сохранить')}<button type="button" class="under" data-cancel>Отменить</button></div></form>`;
  }
  function updateProfile(e) {
    e.preventDefault();
    const first=get('first').value.trim(), last=get('last').value.trim(), phone=get('phone').value.trim();
    if (!first) return error('first','Укажите имя.');
    if (phone && (!/^[+\d\s()\-]+$/.test(phone) || !/^[78]?\d{10}$/.test(phone.replace(/\D/g,''))))
      return error('phone','Проверьте номер. Например, +7 (000) 000-00-00.');
    save({...profile,first,last,phone});
    finish('Данные сохранены.');
  }
  function pickup(edit=false) {
    const point=points[profile.point];
    if (!edit) return `<div class="pickup-info">
      ${point?`<h3>СДЭК</h3><p>${point.join(', ')}</p>`:'<p>Вы пока не выбрали пункт выдачи СДЭК.</p>'}
      <p class="secondary">Выбор действует для следующих заказов.</p>
      <div class="pickup-actions"><button id="edit-pickup" class="under">${point?'Изменить':'Выбрать пункт'}</button>
      ${point?'<button class="under" id="clear-point">Убрать</button>':''}</div></div>`;
    const cities=[...new Set(points.map(p=>p[0]))];
    return `<form id="pickup-form">
      <div class="account-field"><label for="city">Город</label><select id="city">
      ${cities.map(city=>`<option ${point?.[0]===city?'selected':''}>${city}</option>`).join('')}</select></div>
      <fieldset id="pickup-options"></fieldset>
      <p class="fine">Для примера показаны условные адреса.</p>
      <div class="form-actions">${submit('Сохранить')}<button type="button" class="under" data-cancel>Отменить</button></div></form>`;
  }
  function listPoints() {
    const options=points.map(([city,street],i)=>({city,street,i})).filter(point=>point.city===get('city').value);
    const checked=options.some(p=>p.i===profile.point)?profile.point:options[0].i;
    get('pickup-options').innerHTML=`<legend>Пункты СДЭК</legend>`+options.map(({i,street})=>
      `<label><input type="radio" name="pickup" value="${i}" ${checked===i?'checked':''}>${street}</label>`).join('');
  }
  function finish(text) {
    render();
    get('notice').textContent=text;
  }
  function section(tab,order,edit=false) {
    let content;
    if (order) content=orderDetail(order);
    else {
      const pages={orders:historyList,favorites:savedList,profile:profileInfo,delivery:pickup};
      content=`<h2 tabindex="-1">${titles[tab]}</h2><div id="account-content">${pages[tab](edit)}</div>`;
    }
    get('account-view').innerHTML=content+'<p class="notice" id="notice" role="status"></p>';
    syncBookmarks();
    if (get('edit-profile')) get('edit-profile').onclick=()=>section('profile',null,true);
    if (get('edit-pickup')) get('edit-pickup').onclick=()=>section('delivery',null,true);
    if (get('clear-point')) get('clear-point').onclick=()=>{
      const old=profile.point;
      save({...profile,point:null});
      finish('Пункт выдачи убран. ');
      const undo=document.createElement('button');
      undo.className='under';
      undo.textContent='Вернуть';
      undo.onclick=()=>{save({...profile,point:old});finish('Пункт выдачи восстановлен.')};
      get('notice').append(undo);
    };
    if (edit) {
      main.querySelector('[data-cancel]').onclick=()=>render();
      if (tab==='profile') {
        get('details-form').onsubmit=updateProfile;
        get('first').focus();
      } else {
        listPoints();
        get('city').onchange=listPoints;
        get('city').focus();
        get('pickup-form').onsubmit=e=>{
          e.preventDefault();
          save({...profile,point:Number(new FormData(e.target).get('pickup'))});
          finish('Пункт выдачи сохранён.');
        };
      }
    }
  }
  function render(focus=true) {
    message.textContent='';
    main.classList.toggle('is-guest',!profile);
    if (!profile) {
      const requested=location.hash.slice(1);
      if (Object.hasOwn(tabs,requested)) afterLogin=requested;
      if (!(location.hash==='#code' && email && code)) replace();
      guest();
    } else {
      const route=location.hash.slice(1);
      const order=profile.email===sampleEmail && orders.find(o=>'order-'+o.id===route);
      const tab=Object.hasOwn(tabs,route)?route:'orders';
      if (!order && route!==tab) replace(tab);
      document.title=(order?'Заказ № '+order.id:titles[tab])+' — ВЕЩЬ';
      main.innerHTML=`<div class="account-layout">
        <div class="account-menu">
          <h1>Личный кабинет</h1>
          <nav aria-label="Разделы кабинета">${Object.entries(tabs).map(([id,title])=>
            `<a href="#${id}" ${tab===id?'aria-current="page"':''}>${title}</a>`).join('')}</nav>
          <button class="under" id="logout">Выйти</button>
        </div>
        <section class="account-section">
          <div id="account-view"></div>
          <p class="fine account-note">Демоверсия. ${storageAvailable?'Изменения профиля сохраняются в этой вкладке до выхода.':'Хранилище вкладки недоступно. Изменения будут потеряны при обновлении страницы.'}</p>
        </section>
      </div>`;
      get('logout').onclick=()=>{save(null);email=code='';replace();render();message.textContent='Вы вышли из кабинета.'};
      section(tab,order);
    }
    if (focus) {
      window.scrollTo({top:0,behavior:'instant'});
      main.querySelector('h2, h1[tabindex]')?.focus({preventScroll:true});
    }
  }
  document.addEventListener('shopupdate',()=>{
    const container=get('account-content');
    if (!profile || !container || location.hash!=='#favorites') return;
    const before=[...container.querySelectorAll('[data-bookmark]')];
    if (before.map(b=>b.dataset.bookmark).join() === [...saved].join()) return;
    const index=before.indexOf(document.activeElement);
    container.innerHTML=savedList();
    syncBookmarks();
    if (index!==-1) {
      const buttons=container.querySelectorAll('[data-bookmark]');
      (buttons[Math.min(index,buttons.length-1)] || container.querySelector('a'))?.focus();
    }
    message.textContent='В избранном осталось вещей: '+saved.size;
  });
  window.addEventListener('hashchange',()=>render());
  window.addEventListener('pageshow',event=>{
    if (event.persisted && storageAvailable) {
      profile=restore();
      render(false);
    }
  });
  if (Object.hasOwn(tabs,location.hash.slice(1))) afterLogin=location.hash.slice(1);
  if (new URLSearchParams(location.search).get('demo')==='1' && !profile) enter(sampleEmail);
  else render(false);
  document.querySelector('.load-fallback')?.remove();
})();
