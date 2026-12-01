const productList=document.querySelector('#products');
function addQuickViews(){
  productList.querySelectorAll('.product').forEach(card=>{
    if(card.querySelector('.quick-view'))return;
    const open=card.querySelector('.product-open');
    const button=document.createElement('button');
    button.type='button';button.className='quick-view';
    button.dataset.product=open.dataset.product;
    button.setAttribute('aria-label',`Быстрый просмотр: ${card.querySelector('.product-name').textContent}`);
    button.textContent='+';
    card.querySelector('.product-image').append(button);
  });
}
addQuickViews();
new MutationObserver(addQuickViews).observe(productList,{childList:true});
