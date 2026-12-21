// Front-end demonstration only. No bank form, credentials, API calls or order creation.
function paymentPreview({key,verify,collapse,prepareSample,receipt}) {
  const content=get('checkout-content'), form=get('order-form'), flow=get('payment-flow');
  const heading=get('order-heading'), caption=get('order-caption');
  const back=document.querySelector('.back-bag'), help=document.querySelector('.order-help');
  const initial={heading:heading.textContent,caption:caption.textContent,title:document.title};
  const titles={payment:'Оплата заказа',pending:'Проверяем оплату',error:'Оплата не прошла',success:'Заказ принят'};
  const messages={
    pending:'Ждём подтверждения от банка. Повторно оплачивать заказ не нужно.',
    error:'Банк отклонил платёж. Попробуйте ещё раз или выберите другой способ оплаты.',
    success:'Спасибо за заказ! Сохраните его номер на случай, если понадобится связаться с магазином.'
  };
  const card=flow.querySelector('[value="card"]'), sbp=flow.querySelector('[value="sbp"]');
  const method=()=>sbp.checked?'sbp':'card';
  let step='', number='', waiting, example=false, shipping='';
  const locked=()=>step==='pending' || step==='success';

  function methodHint() {
    get('method-hint').textContent=sbp.checked
      ? 'Для проверки СБП открывать приложение банка не нужно.'
      : 'Реквизиты карты для проверки не нужны.';
  }
  get('pay-choice').addEventListener('change',methodHint);
  get('copy-number').onclick=async()=>{
    const label=get('copy-status');
    try {
      await navigator.clipboard.writeText(number);
      label.textContent='Номер скопирован';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(get('payment-number'));
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent='Номер выделен для копирования';
    }
  };
  function focusPage() {
    heading.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  function render(next,focus=true) {
    clearTimeout(waiting);
    step=next;
    const active=Boolean(step), choosing=step==='payment';
    if (active) content.dataset.step=step;
    else delete content.dataset.step;
    flow.hidden=!active;
    form.hidden=active;
    content.querySelector('.order-ref').hidden=!active;
    get('copy-status').textContent='';
    get('pay-choice').hidden=!choosing;
    get('pay-outcome').hidden=choosing;
    get('try-again').hidden=step!=='error';
    get('continue-shopping').hidden=step!=='success';
    get('check-status').hidden=step!=='pending';
    get('payment-number').textContent=number;
    heading.textContent=active?titles[step]:initial.heading;
    document.title=active?titles[step]+' — ВЕЩЬ':initial.title;
    caption.textContent=!active?initial.caption:step==='success'
      ? 'Демоверсия. Деньги не списаны, заказ не отправлен.'
      : 'Демоверсия. Деньги не списываются.';
    help.href=active?'help.html#delivery':'help.html#order';
    back.querySelector('span').textContent=!active?'Корзина':locked()?'Каталог':'К заказу';
    back.href=!active?cartStep('cart.html'):locked()?'catalog.html':location.pathname+location.search;
    if (choosing) methodHint();
    if (active && !choosing) {
      get('result-text').textContent=messages[step];
      get('result-method').textContent=sbp.checked?'СБП':'Банковская карта';
      get('result-total-label').textContent=step==='success'?'Оплачено':'Сумма за вещи';
      const address=get('review-address').textContent;
      get('result-delivery').textContent=address?get('review-method').textContent:'Доставка';
      get('result-address').textContent=address || shipping;
    }
    // A reload can recover the simulated step without storing any recipient details.
    const state={...history.state};
    if (active) {
      state.previewPayment={number,method:method(),step,bag:key(),example,shipping};
      if (locked()) state.previewPayment.receipt=receipt();
    } else delete state.previewPayment;
    history.replaceState(state,'',location.pathname+location.search+(active?'#'+step:''));
    collapse();
    if (focus) focusPage();
  }
  function reset() {
    number='';
    example=false;
    card.checked=true;
    render('',false);
  }
  back.addEventListener('click',e=>{
    if (!step || locked() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    render('');
  });
  function start() {
    if (step) return;
    get('cart-changed').textContent='';
    example=false;
    shipping=get('review-method').textContent;
    if (!number) number=sampleCart?'1049':String(10000+Math.floor(Math.random()*90000));
    render('payment');
  }
  function confirm() {
    if (step!=='pending') return;
    render('success');
    if (sampleCart) return;
    // Consume the submitted quantities once, leaving later additions alone.
    const paid=receipt();
    const remaining=loadCart().map(row=>{
      const line=paid.rows.find(item=>item.id===row.id && item.size===row.size);
      return {...row,qty:row.qty-(line?.qty || 0)};
    }).filter(row=>row.qty>0);
    try {
      write('cart',remaining);
      if (!remaining.length || paid.discount) write('promo',[]);
      restoreShop();
    } catch {
      get('result-text').textContent+=' Не удалось обновить корзину. Проверьте её перед следующим заказом.';
    }
  }
  get('pay-now').onclick=()=>{
    if (step!=='payment' || !verify()) return;
    render('pending');
    // Only the local demo advances on a timer. A real payment needs server confirmation.
    waiting=setTimeout(confirm,3000);
  };
  get('demo-decline').onclick=()=>{
    if (step==='payment' && verify()) render('error');
  };
  get('check-status').onclick=confirm;
  get('try-again').onclick=()=>{
    if (step==='error' && verify()) render('payment');
  };
  function submitted() {
    const saved=history.state?.previewPayment;
    if (!saved?.receipt || location.hash!=='#'+saved.step ||
        !['pending','success'].includes(saved.step)) return;
    return saved;
  }
  function resume() {
    if (content.hidden) return;
    const requested=location.hash.slice(1);
    if (!Object.hasOwn(titles,requested)) return;
    const saved=history.state?.previewPayment;
    const matching=saved && saved.bag===key() && saved.step===requested && /^\d{4,5}$/.test(saved.number);
    // Only the isolated sample accepts a bare link to a simulated outcome.
    if (!sampleCart && (!matching || !submitted())) {
      reset();
      get('consent').checked=false;
      get('cart-changed').textContent='Данные заказа не сохранены. Проверьте получателя и доставку и заново подтвердите согласие перед оплатой.';
      return;
    }
    example=matching?saved.example:sampleCart;
    if (sampleCart) prepareSample();
    shipping=matching?saved.shipping:get('review-method').textContent;
    number=matching?saved.number:'1049';
    if (matching && saved.method==='sbp') sbp.checked=true;
    else card.checked=true;
    render(requested,false);
  }
  // Opening another preview link can change only the fragment, without reloading.
  window.addEventListener('hashchange',()=>{
    if (location.hash==='#main') return;
    if (sampleCart && Object.hasOwn(titles,location.hash.slice(1))) {
      resume();
      focusPage();
    } else if (step && !location.hash && !locked()) {
      render('');
    }
  });
  return {start,reset,resume,locked,submitted};
}
