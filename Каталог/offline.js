/* Browser-only compatibility for the saved catalog. No orders or forms are sent. */
(() => {
'use strict';
const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();
ready(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const products = window.OFFLINE_CATALOG;
  const cartUrl = 'https://online-samsung.ru/cart';
  const productsById = new Map(products.map(p=>[p.id,p]));
  const grid = $('.catalog__grid');
  const pageSize = Number(grid.dataset.pageSize) || 21;
  const campaigns = JSON.parse($('#catalog-campaigns')?.textContent || '[]').slice(0,2);
  const pager = $('.pager--load-more');
  const saved = (() => { try { return JSON.parse(localStorage.getItem('offline-samsung-catalog-v1')) || {}; } catch { return {}; } })();
  const state = { facets: new Map(), min: 21990, max: 254990, sort: 'default', limit: pageSize, query: '', cart: {}, favorites: new Set(saved.favorites || []), compare: new Set(saved.compare || []) };
  const persist = () => { try { localStorage.setItem('offline-samsung-catalog-v1', JSON.stringify({favorites: [...state.favorites], compare: [...state.compare]})); } catch {} };
  const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dialog = document.createElement('dialog');
  dialog.className = 'offline-dialog';
  dialog.innerHTML = '<button class="offline-dialog-close" type="button" aria-label="Закрыть">×</button><div class="offline-dialog-content"></div>';
  document.body.append(dialog);
  const open = html => { $('.offline-dialog-content', dialog).innerHTML = html; if (!dialog.open) {dialog.showModal();window.catalogReferenceMotion?.open(dialog);} };
  const close = () => dialog.close();
  $('.offline-dialog-close', dialog).addEventListener('click', close);
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)close(); } });
  const toast = document.createElement('div'); toast.className='offline-toast';toast.setAttribute('role','status');document.body.append(toast); let toastTimer;
  const notify = text => { toast.textContent=text;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),3500); };
  const cartNotice=document.createElement('aside');cartNotice.className='catalog-cart-notice';cartNotice.hidden=true;cartNotice.setAttribute('aria-label','Товар добавлен в корзину');document.body.append(cartNotice);
  let cartNoticeTimer,cartNoticeHideTimer;
  function positionCartNotice(){if(cartNotice.hidden)return;const header=$('.site-header'),edge=header?.getBoundingClientRect().bottom||0;cartNotice.style.setProperty('--catalog-notice-top',Math.max(innerWidth<=600?16:24,edge>0?edge+16:0)+'px');}
  function dismissCartNotice(){clearTimeout(cartNoticeTimer);clearTimeout(cartNoticeHideTimer);cartNotice.classList.remove('is-visible');cartNoticeHideTimer=setTimeout(()=>{cartNotice.hidden=true;},220);}
  function scheduleCartNotice(){clearTimeout(cartNoticeTimer);if(cartNotice.matches(':hover')||cartNotice.contains(document.activeElement))return;cartNoticeTimer=setTimeout(dismissCartNotice,7000);}
  function notifyCart(product){
    clearTimeout(cartNoticeTimer);clearTimeout(cartNoticeHideTimer);
    cartNotice.innerHTML=`<div class="catalog-cart-notice__image"><img src="${escape(product.image)}" width="${product.imageWidth}" height="${product.imageHeight}" alt="" decoding="async"></div><div class="catalog-cart-notice__copy" role="status" aria-live="polite" aria-atomic="true"><h3 class="catalog-cart-notice__title">${escape(product.title)}</h3><p class="catalog-cart-notice__message"><svg aria-hidden="true"><use href="#hc-i-bag"></use></svg><span>Добавлен в <a href="${cartUrl}">корзину</a></span></p></div><button class="catalog-cart-notice__close" type="button" aria-label="Закрыть уведомление"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>`;
    cartNotice.hidden=false;
    const box=$('.catalog-cart-notice__image',cartNotice),img=$('img',box),bounds=product.bounds,w=product.imageWidth,h=product.imageHeight;
    const base=Math.min(box.clientWidth/w,box.clientHeight/h),scale=Math.min(box.clientWidth*.9/((bounds[2]-bounds[0])*base),box.clientHeight*.9/((bounds[3]-bounds[1])*base),5,1/base);
    img.style.transform=`translate(${(w/2-(bounds[0]+bounds[2])/2)*base*scale}px,${(h/2-(bounds[1]+bounds[3])/2)*base*scale}px) scale(${scale})`;
    positionCartNotice();cartNotice.classList.add('is-visible');scheduleCartNotice();
  }
  cartNotice.addEventListener('click',e=>{if(e.target.closest('.catalog-cart-notice__close'))dismissCartNotice();});
  cartNotice.addEventListener('pointerenter',()=>clearTimeout(cartNoticeTimer));cartNotice.addEventListener('pointerleave',scheduleCartNotice);
  cartNotice.addEventListener('focusin',()=>clearTimeout(cartNoticeTimer));cartNotice.addEventListener('focusout',()=>requestAnimationFrame(scheduleCartNotice));
  cartNotice.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismissCartNotice();}});
  document.addEventListener('pointerdown',e=>{if(cartNotice.classList.contains('is-visible')&&!cartNotice.contains(e.target))dismissCartNotice();});
  let cartNoticeFrame;
  const scheduleCartNoticePosition=()=>{if(!cartNotice.hidden&&!cartNoticeFrame)cartNoticeFrame=requestAnimationFrame(()=>{cartNoticeFrame=0;positionCartNotice();});};
  window.addEventListener('scroll',scheduleCartNoticePosition,{passive:true});window.addEventListener('resize',scheduleCartNoticePosition,{passive:true});
  function sync() {
    $$('.product-add-to-cart').forEach(el => {
      const id = el.dataset.productId;const card=el.closest('.product-teaser');if(!card)return;
      const favorite = $('.favorite-link',card);if(favorite) {favorite.classList.toggle('action-add',!state.favorites.has(id));favorite.classList.toggle('action-remove',state.favorites.has(id));(favorite.matches('a,button')?favorite:$('a,button',favorite))?.setAttribute('aria-pressed',String(state.favorites.has(id)));}
      const compare = $('.commerce_compare-link',card);if(compare) {compare.classList.toggle('offline-selected',state.compare.has(id));compare.setAttribute('aria-pressed',String(state.compare.has(id)));compare.title=state.compare.has(id)?'Убрать из сравнения':'Добавить в сравнение';const parent=compare.closest('.product-teaser__compare-button');parent.classList.toggle('offline-selected',state.compare.has(id));compare.closest('.commerce_compare').classList.toggle('added',state.compare.has(id));parent.setAttribute('role','button');parent.setAttribute('tabindex','0');parent.setAttribute('aria-label',compare.title);parent.setAttribute('aria-pressed',String(state.compare.has(id)));}
      let buy=$('.button--add-to-cart,[data-cart-destination]',card);if(buy){
        const added=Boolean(state.cart[id]),tag=added?'a':'button';
        if(buy.localName!==tag){const replacement=document.createElement(tag);for(const attr of buy.attributes)replacement.setAttribute(attr.name,attr.value);replacement.innerHTML=buy.innerHTML;buy.replaceWith(replacement);buy=replacement;}
        if(added){buy.href=cartUrl;buy.removeAttribute('type');buy.dataset.cartDestination='';buy.classList.remove('button--add-to-cart');}
        else{buy.type='button';buy.removeAttribute('href');buy.removeAttribute('data-cart-destination');buy.classList.add('button--add-to-cart');}
        buy.classList.toggle('offline-selected',added);buy.setAttribute('aria-label',(added?'Перейти в корзину: ':'Добавить в локальную корзину: ')+productsById.get(id)?.title);const label=buy.querySelector('span');if(label)label.textContent=added?'Перейти в корзину':'В корзину';
      }
    });
    persist();
    window.dispatchEvent(new CustomEvent('samsung-offline-change'));
  }
  function matching() {
    let list=products.filter(p=>p.price>=state.min && p.price<=state.max && p.title.toLocaleLowerCase('ru').includes(state.query.toLocaleLowerCase('ru')) && [...state.facets.values()].every(set=>!set.size || [...set].some(id=>p.facets.includes(id))));
    if(state.sort==='price_up')list.sort((a,b)=>a.price-b.price);if(state.sort==='price_down')list.sort((a,b)=>b.price-a.price);return list;
  }
  function render() {
    const list=matching();
    // Campaigns are grid slots, never products or filter results. Keep their
    // positions stable when loading more and when the grid changes columns.
    const unfiltered=!state.facets.size && state.min===21990 && state.max===254990 && !state.query;
    const active=unfiltered && state.sort==='default'
      ? campaigns.filter((c,i)=>c.slot<state.limit && list.length>c.slot-i) : [];
    const capacity=state.limit-active.length;
    const cells=list.slice(0,capacity).map(p=>p.html);
    active.forEach(c=>cells.splice(c.slot,0,c.html));
    grid.innerHTML=list.length?cells.join(''):'<p class="offline-empty" role="status">По выбранным условиям товаров не найдено. Измените фильтры или нажмите «Сбросить».</p>';
    if(pager)pager.hidden=list.length<=capacity;
    let status=$('.offline-filter-status');if(!status){status=document.createElement('p');status.className='offline-filter-status';status.setAttribute('role','status');}
    const toolbar=$('#block-sortbyviewkatalogdisplaypage');
    if(toolbar&&status.parentElement!==toolbar)toolbar.insertBefore(status,$('.catalog__sorting',toolbar));
    else if(!status.parentNode)grid.before(status);
    status.textContent=`Найдено: ${list.length}`;status.hidden=!state.facets.size && state.min===21990 && state.max===254990 && !state.query;
    $$('a[data-drupal-facet-item-id]').forEach(a=>{const active=[...state.facets.values()].some(s=>s.has(a.dataset.offlineFacetKey));a.classList.toggle('is-active',active);a.setAttribute('aria-checked',String(active));});
    sync();
    window.dispatchEvent(new CustomEvent('offline-catalog-render'));
  }
  function reset(){state.facets.clear();state.query='';state.min=21990;state.max=254990;state.limit=pageSize;updatePrice();render();}
  function collection(kind) {
    if(kind==='cart'){location.assign(cartUrl);return;}
    const ids=[...state[kind]];
    const list=ids.map(id=>productsById.get(id)).filter(Boolean);
    open(`<h2>${kind==='compare'?'Сравнение':'Избранное'}</h2><p>Ваш выбор сохранён в этом браузере.</p>`+
      (list.length?list.map(p=>{const tmp=document.createElement('div');tmp.innerHTML=p.html;return `<article class="offline-collection-item"><img src="${$('img',tmp).getAttribute('src')}" alt=""><div><a href="${$('.product-teaser__variations-title a',tmp).href}" target="_blank" rel="noopener">${escape(p.title)}</a><p>${money(p.price)}</p></div><button type="button" data-remove="${p.id}" data-collection="${kind}" aria-label="Удалить ${escape(p.title)}">×</button></article>`}).join(''):'<p>Пока пусто.</p>'));
  }
  dialog.addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b){state[b.dataset.collection].delete(b.dataset.remove);sync();collection(b.dataset.collection);}});
  // Keep catalog actions local; navigation links retain their original targets.
  document.addEventListener('click',e=>{
    const target=e.target.closest('a,button,.cookies-message__button,.commerce_compare,.product-teaser__compare-button');if(!target)return;
    const claim=()=>{e.preventDefault();e.stopImmediatePropagation();};
    if(target.matches('.cookies-message__button')){claim();$('#block-cookie-form')?.classList.remove('active');$('#block-cookie-form').hidden=true;try{localStorage.setItem('offline-catalog-cookies','yes');}catch{}return;}
    const facet=target.closest('a[data-drupal-facet-item-id]');if(facet){claim();const key=facet.closest('[data-facet-id]').dataset.facetId;const id=facet.dataset.offlineFacetKey;const set=state.facets.get(key)||new Set();set.has(id)?set.delete(id):set.add(id);if(set.size)state.facets.set(key,set);else state.facets.delete(key);state.limit=pageSize;render();return;}
    if(target.closest('#block-reset')){claim();reset();return;}
    if(target.closest('.pager--load-more')){claim();const previous=state.limit;state.limit+=pageSize;render();const next=grid.children[previous];if(next)requestAnimationFrame(()=>{next.querySelector('h3 a')?.focus({preventScroll:true});next.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'nearest'});});return;}
    const card=target.closest('.product-teaser');if(card){const id=$('[data-product-id][data-product-sku]',card)?.dataset.productId;
      if(target.matches('.favorite')){claim();state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);sync();notify(state.favorites.has(id)?'Добавлено в избранное в этом браузере':'Удалено из избранного');return;}
      if(target.matches('.commerce_compare-link,.commerce_compare,.product-teaser__compare-button')){claim();state.compare.has(id)?state.compare.delete(id):state.compare.add(id);sync();return;}
      if(target.matches('.button--add-to-cart')){claim();if(state.cart[id]){location.assign(cartUrl);return;}state.cart[id]=(state.cart[id]||0)+1;sync();notifyCart(productsById.get(id));return;}
      if(target.matches('.product-availability-button')){claim();open('<h2>Уведомление о наличии</h2><p>Сохранённая страница не отправляет заявки. Подписаться на уведомление можно на сайте магазина.</p>');return;}
    }
    if(target.matches('.tag-block__tag:not(.tag-block__action)')){
      const path=new URL(target.href).pathname;const facet=$$('a[data-drupal-facet-item-id]').find(a=>new URL(a.href).pathname===path);
      if(facet){claim();state.facets.clear();const key=facet.closest('[data-facet-id]').dataset.facetId;state.facets.set(key,new Set([facet.dataset.offlineFacetKey]));state.limit=pageSize;render();return;}
    }
    if(target.matches('a.use-ajax') || target.getAttribute('href')?.includes('/user/login')){claim();open('<h2>Онлайн-сервис магазина</h2><p>Для входа в аккаунт или отправки заявки требуется интернет и сайт магазина.</p><a class="btn" href="https://online-samsung.ru" target="_blank" rel="noopener">Открыть сайт</a>');}
  },true);
  document.addEventListener('submit',e=>{if(e.target.closest('.home-chrome,.site-search') || e.target.matches('[data-shared-form]'))return;e.preventDefault();e.stopImmediatePropagation();const input=$('input[type="search"],input[type="text"]',e.target);if(input){state.query=input.value.trim();state.limit=pageSize;close();render();$('.catalog__main').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}else notify('Форма сохранённой страницы не отправляет данные.');},true);
  if(!window.jQuery)$('.catalog__sorting select')?.addEventListener('change',e=>{state.sort=e.target.value;state.limit=pageSize;render();});
  if(window.jQuery?.fn.select2){$('.catalog__sorting [data-initial-select2]')?.remove();const select=$('.catalog__sorting select');select.classList.remove('select2-hidden-accessible');select.removeAttribute('tabindex');select.removeAttribute('aria-hidden');jQuery(select).select2({minimumResultsForSearch:Infinity,dropdownAutoWidth:true,dropdownParent:jQuery('.catalog__sorting')});}
  if(window.jQuery)jQuery('.catalog__sorting select').on('change.offline',function(){state.sort=this.value;state.limit=pageSize;render();});
  const slider=$('.facet-slider');const li=slider?.parentElement;
  if(slider && li){
    let fields=$('.filters__range-group',li);
    if(!fields){fields=document.createElement('div');fields.className='filters__range-group';
    fields.innerHTML='<div class="filters__range-field filters__range-min"><input class="form-element" id="offline-price-min" inputmode="numeric" type="text" value="21990"><label for="offline-price-min">от</label></div><div class="filters__range-divider"></div><div class="filters__range-field filters__range-max"><input class="form-element" id="offline-price-max" inputmode="numeric" type="text" value="254990"><label for="offline-price-max">до</label></div>';
    li.prepend(fields);}
    if(window.jQuery?.fn.slider)jQuery(slider).slider({range:true,min:21990,max:254990,values:[21990,254990],slide:(e,ui)=>{state.min=ui.values[0];state.max=ui.values[1];$('#offline-price-min').value=state.min;$('#offline-price-max').value=state.max;},stop:()=>{state.limit=pageSize;render();}});
    $$('input',fields).forEach(input=>input.addEventListener('change',()=>{state.min=Math.max(21990,Math.min(254990,Number($('#offline-price-min').value.replace(/\D/g,''))||21990));state.max=Math.max(state.min,Math.min(254990,Number($('#offline-price-max').value.replace(/\D/g,''))||254990));state.limit=pageSize;updatePrice();render();}));
  }
  function updatePrice(){if($('#offline-price-min')){$('#offline-price-min').value=state.min;$('#offline-price-max').value=state.max;if(window.jQuery?.fn.slider)jQuery(slider).slider('values',[state.min,state.max]);}}
  // Local storage also works on browsers that block file: cookies.
  try{if(localStorage.getItem('offline-catalog-cookies')){$('#block-cookie-form').classList.remove('active');$('#block-cookie-form').hidden=true;}else $('#block-cookie-form')?.classList.add('active');}catch{$('#block-cookie-form')?.classList.add('active');}
  $$('[data-drupal-facet-item-id]').forEach(a=>{a.setAttribute('role','checkbox');a.setAttribute('aria-checked','false');a.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();a.click();}});});
  document.addEventListener('keydown',e=>{if(e.target.matches('.product-teaser__compare-button') && ['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();}});
  $$('a[href^="/"]').forEach(a=>a.href='https://online-samsung.ru'+a.getAttribute('href'));
  sync();
  window.offlineCatalog={reset,state,matching,render,sync,open,close,collection,notify};
});
})();
