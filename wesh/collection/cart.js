// The drawer and full page share the same inventory and totals in shop.js.
(() => {
  if (typeof get!=='function') return;
  const mount=get('basket-content');
  const status=get('basket-status');
  const heart='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20.7 3.6 12.2C-1.8 6.4 6.2-1.2 12 5.9c5.8-7.1 13.8.5 8.4 6.3Z"/></svg>';
  const arrow='<svg aria-hidden="true" viewBox="0 0 20 16"><path d="M2 8h16m-6-6 6 6-6 6"/></svg>';
  const sampleNote=sampleCart?'<p class="sample-caption">Пример корзины · <a class="under" href="cart.html">Открыть свою</a></p>':'';
  let removed=null;
  const words=n=>n%100>=11&&n%100<=14?'вещей':n%10===1?'вещь':n%10>=2&&n%10<=4?'вещи':'вещей';
  function chooseSize({p,size,qty,limit},i) {
    if (!available(p) || (limit && p.sizes.length===1)) return size==='Единый'?'Единый размер':'Размер '+escaped(size);
    const options=p.sizes.filter(s=>stock(p,s)>0).map(s=>{
      const occupied=cart.some((row,j)=>i!==j && row.id===p.id && row.size===s);
      const reason=occupied?'в корзине':stock(p,s)<qty?'мало в наличии':'';
      return `<option value="${escaped(s)}" ${s===size?'selected':reason?'disabled':''}>${escaped(s)}${s!==size&&reason?' · '+reason:''}</option>`;
    }).join('');
    return `<label class="size-change">Размер <span>
      <select data-size-at="${i}" aria-label="Размер, ${escaped(p.name)}">
        ${limit?'':`<option selected disabled>${escaped(size)}</option>`}${options}
      </select>
      <svg aria-hidden="true" viewBox="0 0 14 8"><path d="m1 1 6 6 6-6"/></svg>
    </span></label>`;
  }
  function quantity({p,qty,limit,size},i) {
    if (!limit) return '';
    if (qty===1 && limit===1) return '<span class="stock-one">В наличии 1 шт.</span>';
    return `<div class="item-qty" role="group" aria-label="Количество, ${escaped(p.name)}, размер ${escaped(size)}">
      <button data-less="${i}" aria-label="Уменьшить количество" ${qty<=1?'disabled':''}>−</button>
      <span>${qty}</span>
      <button data-more="${i}" aria-label="Увеличить количество" ${qty>=limit?'disabled':''}>+</button>
    </div>`;
  }
  function productLine(row,i) {
    const {p,size,limit,amount,qty}=row;
    const issue=cartProblem(row);
    if (!p) return `<li class="bag-line">
      <span class="bag-photo" aria-hidden="true"></span>
      <div class="bag-details">
        <span class="bag-item-name">Вещь недоступна</span>
        <p class="bag-info">${size==='Единый'?'Единый размер':'Размер '+escaped(size)} · ${qty} шт.</p>
        <p class="bag-issue">${issue} Стоимость не включена в итог.</p>
        <div class="bag-actions"><button data-drop="${i}" aria-label="Убрать недоступную вещь">Убрать</button></div>
      </div></li>`;
    const sold=!available(p);
    const previous=sale(p)?`<s>${money(p.oldPrice*Math.min(qty,limit))}</s>`:'';
    return `<li class="bag-line">
      <a class="bag-photo" ${itemLink(p,size)} aria-label="Открыть товар, ${escaped(p.name)}">${media(p.front,'',i<2,'140px')}</a>
      <div class="bag-details">
        <div class="bag-top">
          <a class="bag-item-name" ${itemLink(p,size)}>${p.brand?`<span>${escaped(p.brand)}</span>`:''}${escaped(p.name)}</a>
          <div class="bag-price">${limit?`${previous}<span class="price">${money(amount)}</span>${qty>limit?`<small>за ${limit} шт.</small>`:qty>1?`<small>${money(p.price)} за шт.</small>`:''}`:''}</div>
        </div>
        <p class="bag-info">${escaped(p.color)}${p.condition?' · '+escaped(p.condition)+(p.condition==='Новый с биркой'?'':' состояние'):''}</p>
        <div class="bag-choices"><div>${chooseSize(row,i)}</div>${quantity(row,i)}</div>
        ${issue?`<p class="bag-issue">${issue}${!limit?' Стоимость не включена в итог.':''}</p>`:''}
        <div class="bag-actions">
          ${sold?`<a class="under" href="product.html?id=${encodeURIComponent(p.id)}#related">Похожие вещи</a>`:`
            <button data-keep="${i}" aria-label="Переместить в избранное, ${escaped(p.name)}">${heart}В избранное</button>`}
          <button data-drop="${i}" aria-label="Убрать из корзины, ${escaped(p.name)}">Убрать</button>
        </div>
      </div>
    </li>`;
  }
  function undoLine(tag="div") {
    if (!removed) return '';
    const name=escaped(find(removed.row.id)?.name || 'Недоступная вещь');
    return `<${tag} class="bag-undo"><span>${name} · ${removed.moved?'В избранном':'Убрано из корзины'}</span>
      <button id="restore-line" class="under">Вернуть</button></${tag}>`;
  }
  function discountField() {
    if (cartPromo) return `<div class="bill-line applied-code"><span>Промокод ${demoPromo}</span><button class="under" id="cancel-code">Убрать</button></div>`;
    return `<details id="discount">
      <summary>Промокод</summary>
      <form id="add-code" novalidate>
        <label class="sr-label" for="code-input">Промокод</label>
        <div><input id="code-input" placeholder="Введите код" maxlength="32" autocomplete="off" aria-describedby="code-hint code-error">
        <button>Применить</button></div>
        <p id="code-error" role="alert"></p>
        <p class="fine" id="code-hint">Для проверки скидки 10% введите ${demoPromo}.</p>
      </form>
    </details>`;
  }
  function summary(bill) {
    return `<section class="bill" aria-labelledby="bill-label">
      <h2 id="bill-label">Ваш заказ</h2>
      <div class="bill-rowset">
        <div class="bill-line"><span>Товары (${bill.count})</span><span class="price">${money(bill.regular)}</span></div>
        ${bill.markdown?`<div class="bill-line saving"><span>Скидка на вещи</span><span class="price">−${money(bill.markdown)}</span></div>`:''}
        ${bill.discount?`<div class="bill-line saving"><span>Скидка по промокоду</span><span class="price">−${money(bill.discount)}</span></div>`:''}
        <div class="bill-line"><span>Доставка</span><span class="fine">Тариф уточняется</span></div>
      </div>
      ${discountField()}
      <div class="bill-line total"><span>Итого</span><span id="bag-total" class="price">${money(bill.total)}</span></div>
      ${bill.blocked?'<p class="block-note">Проверьте размер и количество вещей в корзине. Недоступные позиции нужно убрать.</p>':''}
      <button id="bag-checkout" class="primary" ${bill.blocked?'disabled':''}>Оформить заказ</button>
      <p id="checkout-note" class="fine" role="status">Демоверсия. Оплата отключена.</p>
      ${sampleNote}
    </section>`;
  }
  function empty() {
    return `<div class="empty-bag">
      <h1>Корзина пока пуста</h1>
      ${undoLine()}
      <a href="catalog.html" class="primary">Перейти в каталог</a>
      ${saved.size?'<button class="under" data-panel="saved" aria-haspopup="dialog">Открыть избранное ('+saved.size+')</button>':''}
      ${sampleNote}
    </div>`;
  }
  function render() {
    const bill=cartTotals();
    const open=get('discount')?.open;
    const draft=get('code-input')?.value||'';
    if (!bill.rows.length) {
      mount.innerHTML=empty();
      return;
    }
    const lines=bill.rows.map(productLine);
    if (removed) lines.splice(removed.index,0,undoLine('li'));
    mount.innerHTML=`<div class="basket-grid">
      <section aria-labelledby="bag-label">
        <div class="basket-heading">
          <h1 id="bag-label">Корзина</h1>
          <a href="catalog.html">Продолжить покупки ${arrow}</a>
        </div>
        <ul class="bag-lines">${lines.join('')}</ul>
      </section>
      ${summary(bill)}
    </div>`;
    if (get('discount') && open) {
      get('discount').open=true;
      get('code-input').value=draft;
    }
  }
  function commit(selector,note='') {
    if (!sync()) { removed=null; render(); return; }
    const bill=cartTotals();
    const button=mount.querySelector(selector);
    if (button) button.focus({preventScroll:true});
    status.textContent=note+' В корзине '+bill.count+' '+words(bill.count)+'. Итого '+money(bill.total)+'.';
  }
  function removeLine(index,moved) {
    const [row]=cart.splice(index,1);
    const newFavorite=moved && !saved.has(row.id);
    if (moved) saved.add(row.id);
    removed={row,index,moved,newFavorite,promo:cartPromo};
    commit('#restore-line',moved?'Вещь перемещена в избранное.':'Вещь убрана.');
    get('restore-line')?.scrollIntoView({block:'nearest',behavior:motion()});
  }
  function restoreLine() {
    const {index,row,newFavorite,promo}=removed;
    if (newFavorite) saved.delete(row.id);
    cart.splice(index,0,row);
    cartPromo=promo;
    removed=null;
    commit('[data-drop="'+index+'"]','Вещь возвращена.');
    mount.querySelectorAll('.bag-item-name')[index]?.scrollIntoView({block:'nearest',behavior:motion()});
  }
  mount.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button) return;
    const d=button.dataset;
    if (button.id==='restore-line') return restoreLine();
    if (button.id==='cancel-code') {
      cartPromo='';
      if (removed) removed.promo='';
      commit('#discount summary','Промокод отменён.');
      return;
    }
    if (button.id==='bag-checkout') {
      if (cartTotals().blocked || !cart.length) return;
      location.assign(cartStep('checkout.html'));
      return;
    }
    if ('keep' in d || 'drop' in d) return removeLine(Number(d.keep??d.drop),'keep' in d);
    if (!('less' in d || 'more' in d)) return;
    const index=Number(d.less??d.more);
    const row=cart[index];
    const limit=stock(find(row.id),row.size);
    if ('more' in d && row.qty<limit) row.qty++;
    else if ('less' in d && row.qty>1) row.qty--;
    else return;
    const focus=row.qty>=limit?'less':row.qty===1?'more':'less' in d?'less':'more';
    commit(limit===1 && row.qty===1?'[data-drop="'+index+'"]':'[data-'+focus+'="'+index+'"]');
  });
  mount.addEventListener('change',e=>{
    const index=e.target.dataset.sizeAt;
    if (index===undefined) return;
    const row=cart[index], size=e.target.value;
    if (row.qty>stock(find(row.id),size) || cart.some(r=>r.id===row.id&&r.size===size)) return render();
    row.size=size;
    removed=null;
    commit('[data-size-at="'+index+'"]','Размер изменён на '+size+'.');
  });
  mount.addEventListener('submit',e=>{
    e.preventDefault();
    if (e.target.id!=='add-code') return;
    const input=get('code-input'), code=input.value.trim().toUpperCase();
    if (code!==demoPromo) {
      input.setAttribute('aria-invalid','true');
      get('code-error').textContent=code?'Такой промокод не найден. Проверьте написание.':'Введите промокод.';
      input.focus();
      return;
    }
    cartPromo=demoPromo;
    if (removed) removed.promo=demoPromo;
    commit('#cancel-code','Промокод применён.');
  });
  mount.addEventListener('input',e=>{
    if (e.target.id==='code-input') {
      e.target.removeAttribute('aria-invalid');
      get('code-error').textContent='';
    }
  });
  document.addEventListener('shopupdate',render);
  window.addEventListener('storage',e=>{
    if (!sampleCart && (!e.key || e.key==='vesh.collection.cart')) {
      removed=null;
      render();
      status.textContent='Корзина обновлена в другой вкладке.';
    }
  });
  render();
  document.querySelector('.load-fallback')?.remove();
})();
