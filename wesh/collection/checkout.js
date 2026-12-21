// Preview checkout. Nothing in the form is posted, logged or written to storage.
(() => {
  if (typeof get!=='function' || typeof customerDemo==='undefined' || typeof paymentPreview!=='function') return;
  const {points,restore,sampleEmail}=customerDemo;
  const content=get('checkout-content'), stop=get('order-stop'), form=get('order-form');
  const receipt=content.querySelector('.receipt'), compact=matchMedia('(max-width:940px)');
  const toggle=get('toggle-bill'), summary=get('receipt-body');
  const city=get('city'), point=get('point'), pickup=get('pickup'), street=get('street'), flat=get('flat');
  const next=get('continue-order'), review=get('review');
  const value=id=>get(id).value.trim().replace(/\s+/g,' ');
  const normalize=s=>s.trim().toLowerCase().replace(/ё/g,'е').replace(/^г\.?\s+/,'').replace(/[\s-]+/g,' ');
  let fingerprint='', reviewing=false, receiptData;

  function fitReceipt() {
    const top=document.querySelector('.mast').offsetHeight;
    receipt.classList.toggle('pin',!compact.matches && receipt.offsetHeight+top+48<=innerHeight);
  }
  function expand(show) {
    summary.hidden=!show;
    toggle.setAttribute('aria-expanded',String(show));
  }
  toggle.onclick=()=>expand(summary.hidden);
  compact.addEventListener('change',()=>expand(!compact.matches));
  expand(!compact.matches);
  new ResizeObserver(fitReceipt).observe(receipt);
  window.addEventListener('resize',fitReceipt);

  function item({id,p,size,qty,amount}) {
    // Older demo receipts may have only an ID and no snapshot.
    const current=find(id);
    const snapshot=p || current;
    const name=escaped(snapshot?.name || 'Вещь из заказа');
    const tag=current?'a':'span';
    const link=current?itemLink(current,size):'';
    const state=snapshot?.condition;
    const label=size==='Единый'?'Единый размер':'Размер '+size;
    const details=[snapshot?.color,label,qty+' шт.'].filter(Boolean).join(' · ');
    return `<li class="order-line">
      <${tag} class="order-photo" ${link} ${current?'aria-label="Открыть товар, '+name+'"':''}>${media(snapshot?.front,'',true,'92px')}</${tag}>
      <div class="order-info">
        ${snapshot?.brand?`<p class="fine">${escaped(snapshot.brand)}</p>`:''}
        <div class="item-heading"><${tag} ${link}>${name}</${tag}><span class="price">${money(amount)}</span></div>
        <p class="fine">${escaped(details)}</p>
        ${state?`<p class="fine">${escaped(state)}${state==='Новый с биркой'?'':' состояние'}</p>`:''}
      </div>
    </li>`;
  }
  function billLine(label,amount) {
    return `<div class="cost-line"><span>${label}</span><span class="price">${amount}</span></div>`;
  }
  function render() {
    // Keep the submitted receipt stable when the bag changes in a second tab.
    if (payment.locked()) return;
    const saved=!fingerprint && payment.submitted();
    const bill=saved?saved.receipt:cartTotals();
    const key=saved?saved.bag:JSON.stringify([cart,cartPromo,bill.total,bill.blocked]);
    if (fingerprint===key) return;
    const changed=Boolean(fingerprint);
    fingerprint=key;
    const back=cartStep('cart.html');
    document.querySelectorAll('[data-bag]').forEach(link=>link.href=back);
    if (changed) {
      payment.reset();
      setReview(false);
      get('cart-changed').textContent='Корзина изменилась. Проверьте состав и сумму ещё раз.';
      if (compact.matches) expand(true);
    }
    stop.hidden=Boolean(bill.count && !bill.blocked);
    content.hidden=!stop.hidden;
    if (!stop.hidden) {
      const title=stop.querySelector('h1'), action=stop.querySelector('.primary');
      title.textContent=bill.blocked?'Проверьте корзину':'Корзина пока пуста';
      const issue=bill.rows.find(row=>cartProblem(row));
      stop.querySelector('p').textContent=issue ? (issue.p?issue.p.name+'. ':'')+cartProblem(issue) : 'Чтобы перейти к оформлению, добавьте вещь из каталога.';
      action.href=issue?back:'catalog.html';
      action.textContent=issue?'Вернуться в корзину':'Перейти в каталог';
      get('demo-cart').hidden=Boolean(issue);
      if (changed) title.focus();
      return;
    }
    // Freeze display fields and totals, never the buyer's contact or delivery data.
    receiptData=saved?bill:{...bill,rows:bill.rows.map(({p,size,qty,amount})=>{
      const {id,name,brand,color,condition,front,price,oldPrice}=p;
      return {id,size,qty,amount,p:{name,brand,color,condition,front,price,oldPrice}};
    })};
    get('demo-link').hidden=!sampleCart;
    get('order-count').textContent='('+bill.count+')';
    get('order-items').innerHTML=receiptData.rows.map(item).join('');
    get('order-cost').innerHTML=billLine('Товары ('+bill.count+')',money(bill.regular))+
      (bill.markdown?billLine('Скидка на вещи','−'+money(bill.markdown)):'')+
      (bill.discount?billLine('Промокод '+demoPromo,'−'+money(bill.discount)):'')+
      billLine('Доставка','<span class="fine">Тариф уточняется</span>');
    content.querySelectorAll('[data-subtotal]').forEach(el=>el.textContent=money(bill.total));
    if (changed) get('order-message').textContent='Сумма за вещи изменилась. '+money(bill.total);
  }
  // A second tab can update stock, quantity or the code while the form is open.
  document.addEventListener('shopupdate',render);

  const cities=[...new Set(points.map(p=>p[0]))];
  for (const name of cities) get('city-options').append(new Option(name,name));
  function clearError(el) {
    if (!el.hasAttribute('aria-invalid')) return;
    el.removeAttribute('aria-invalid');
    get(el.id+'-error').textContent='';
  }
  function updatePoints() {
    const current=point.value;
    const name=normalize(city.value);
    const options=[];
    points.forEach(([town,address],index)=>{
      if (normalize(town)===name) options.push(new Option(address,String(index)));
    });
    const prompt=!name?'Сначала укажите город':options.length?'Выберите адрес':'Нет пунктов в примере';
    point.replaceChildren(new Option(prompt,''),...options);
    if (options.some(opt=>opt.value===current)) point.value=current;
    point.disabled=!pickup.checked || !options.length;
    get('point-hint').textContent=!name?'Для примера выберите город из списка или введите свой для доставки курьером.':
      options.length?'Адреса приведены для примера.':'Для этого города в примере нет пунктов. Выберите курьера или другой город.';
    clearError(point);
  }
  function shipping() {
    get('pickup-fields').hidden=!pickup.checked;
    get('courier-fields').hidden=pickup.checked;
    street.disabled=flat.disabled=pickup.checked;
    clearError(street);
    if (/\p{L}/u.test(city.value)) clearError(city);
    updatePoints();
  }
  city.addEventListener('input',updatePoints);
  city.addEventListener('change',updatePoints);
  form.querySelector('.methods').addEventListener('change',shipping);
  // The checkbox acknowledges the policy for this order, independently of the email.
  form.addEventListener('input',e=>clearError(e.target));
  const profile=restore();
  if (profile) {
    get('recipient').value=[profile.first,profile.last].filter(Boolean).join(' ');
    get('email').value=profile.email;
    get('phone').value=profile.phone;
    if (profile.point!==null) {
      pickup.checked=true;
      city.value=points[profile.point][0];
      shipping();
      point.value=String(profile.point);
    }
  }
  shipping();

  get('fill-demo').onclick=()=>{
    get('recipient').value='Анна Смирнова';
    get('email').value=sampleEmail;
    get('phone').value='+7 (000) 000-00-00';
    if (!value('city') || pickup.checked && point.disabled) city.value=points[0][0];
    shipping();
    if (pickup.checked && !point.value) point.selectedIndex=1;
    if (!pickup.checked && !value('street')) street.value='Примерная улица, 10';
    form.querySelectorAll('[aria-invalid]').forEach(clearError);
    get('order-message').textContent='Данные получателя и доставки заполнены для примера.';
  };

  function validate() {
    const name=value('recipient'), tel=value('phone');
    const errors=[];
    const add=(el,message)=>{
      el.setAttribute('aria-invalid','true');
      get(el.id+'-error').textContent=message;
      errors.push(el);
    };
    form.querySelectorAll('[aria-invalid]').forEach(clearError);
    if (name.split(' ').filter(part=>/\p{L}/u.test(part)).length<2 || /\d/.test(name))
      add(get('recipient'),'Укажите имя и фамилию получателя.');
    if (!/^\+?[\d\s()\-]+$/.test(tel) || !/^[78]?\d{10}$/.test(tel.replace(/\D/g,'')))
      add(get('phone'),'Проверьте номер. Например, +7 (000) 000-00-00.');
    if (!validEmail(get('email')))
      add(get('email'),'Укажите почту в формате name@example.com.');
    if (!/\p{L}/u.test(city.value)) add(city,'Укажите город или населённый пункт.');
    else if (pickup.checked) {
      if (point.disabled) add(city,'Выберите другой город из списка или доставку курьером.');
      else if (!point.value || normalize(points[point.value][0])!==normalize(city.value))
        add(point,'Выберите пункт выдачи.');
    }
    if (!pickup.checked && (!/\d/.test(value('street')) || !/\p{L}/u.test(value('street')))) add(street,'Укажите улицу и номер дома.');
    if (!get('consent').checked) add(get('consent'),'Подтвердите, что ознакомились с политикой конфиденциальности.');
    if (errors.length) {
      errors[0].focus();
      get('order-message').textContent='Проверьте заполнение формы. '+get(errors[0].id+'-error').textContent;
      return false;
    }
    return true;
  }
  function setReview(show) {
    reviewing=show;
    get('edit-order').hidden=show;
    review.hidden=!show;
    next.textContent=show?'Перейти к оплате':'Проверить заказ';
    if (show) {
      get('cart-changed').textContent='';
      get('review-person').textContent=[value('recipient'),value('phone'),value('email')].join('\n');
      get('review-method').textContent=pickup.checked?'Пункт выдачи':'Доставка курьером';
      get('review-address').textContent=pickup.checked ? points[point.value].join(', ') :
        [value('city'),value('street'),value('flat')].filter(Boolean).join(', ');
      if (compact.matches) expand(false);
    }
  }
  get('edit-data').onclick=()=>{
    setReview(false);
    get('recipient').focus();
  };
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const before=fingerprint;
    restoreShop();
    if (content.hidden || before!==fingerprint || !validate()) return;
    if (!reviewing) {
      setReview(true);
      get('review-title').focus({preventScroll:true});
      content.scrollIntoView({block:'start'});
      return;
    }
    payment.start();
  });
  const payment=paymentPreview({
    key:()=>fingerprint,
    receipt:()=>receiptData,
    verify:()=>{
      const before=fingerprint;
      restoreShop();
      return !content.hidden && before===fingerprint;
    },
    collapse:()=>{ if (compact.matches) expand(false); },
    prepareSample:()=>{
      get('fill-demo').click();
      setReview(true);
    }
  });
  render();
  payment.resume();
  document.querySelector('.load-fallback')?.remove();
})();
