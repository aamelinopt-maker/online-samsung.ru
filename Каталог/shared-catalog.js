/* Adapt the reused homepage chrome to this catalog's existing local state. */
(() => {
  const products=window.OFFLINE_CATALOG;
  window.samsungChromeContent={products:Object.fromEntries(products.map(p=>[p.id,{...p,price:new Intl.NumberFormat('ru-RU').format(p.price)+' ₽',thumbnail:p.image}]))};
  const start=()=>{
    const api=window.offlineCatalog;
    const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    window.samsungOffline={getState:()=>({cart:Object.entries(api.state.cart).map(([id,quantity])=>({id,quantity})),favorites:[...api.state.favorites],compare:[...api.state.compare]}),changeList:(key,id)=>{const set=api.state[key];set.has(id)?set.delete(id):set.add(id);api.sync();}};
    window.samsungFulfillment={chooseCity:()=>{let city='Москва';try{city=localStorage.getItem('offline-samsung-city')||city;}catch{}api.open('<h2>Ваш город</h2><form class="shared-city-form" data-shared-form><label>Название города<input name="city" maxlength="80" required value="'+esc(city)+'"></label><button class="btn" type="submit">Сохранить</button><p>Город сохраняется в этом браузере. Расчёт доставки доступен на сайте магазина.</p></form>');$('.shared-city-form').onsubmit=e=>{e.preventDefault();const name=new FormData(e.target).get('city').trim();$$('[data-city]').forEach(el=>el.textContent=name);try{localStorage.setItem('offline-samsung-city',name);}catch{}api.close();};}};
    try{const city=localStorage.getItem('offline-samsung-city');if(city)$$('[data-city]').forEach(el=>el.textContent=city);}catch{}
    const reduced=matchMedia('(prefers-reduced-motion:reduce)');
    let activePromotions;
    function closePromotions(restoreFocus=false){
      if(!activePromotions)return;
      const root=activePromotions,toggle=$('[data-catalog-promotions]',root),list=$('.catalog-promotions__more',root);
      list.getAnimations().forEach(a=>a.cancel());list.hidden=true;
      toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Показать все акции');
      root.classList.remove('is-expanded');activePromotions=null;
      if(restoreFocus)toggle.focus({preventScroll:true});
    }
    document.addEventListener('click',e=>{
      const toggle=e.target.closest('[data-catalog-promotions]');
      if(!toggle){if(activePromotions&&!activePromotions.contains(e.target))closePromotions();return;}
      e.preventDefault();e.stopImmediatePropagation();
      const root=toggle.closest('.client-hit-promotions');
      if(root===activePromotions){closePromotions();return;}
      closePromotions();
      const list=$('.catalog-promotions__more',root);list.hidden=false;
      root.classList.add('is-expanded');activePromotions=root;
      toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Скрыть дополнительные акции');
      if(!reduced.matches)list.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
    },true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activePromotions){e.preventDefault();e.stopImmediatePropagation();closePromotions(true);}},true);
    document.addEventListener('focusin',e=>{if(activePromotions&&!activePromotions.contains(e.target))closePromotions();});
    window.addEventListener('offline-catalog-render',()=>closePromotions());
    reduced.addEventListener('change',e=>{if(e.matches)activePromotions?.querySelector('.catalog-promotions__more').getAnimations().forEach(a=>a.finish());});
    // The legacy drawer shared its backdrop with the replaced navigation.
    // Give the catalog filters one owner and preserve the homepage menu behavior.
    const aside=$('.catalog__aside'),filterClose=$('.mobile-filter__close'),filterButton=$('.catalog__filter-icons');aside.id='catalog-filters';filterButton.setAttribute('role','button');filterButton.tabIndex=0;filterButton.setAttribute('aria-controls',aside.id);filterButton.setAttribute('aria-expanded','false');
    const filterBackdrop=document.createElement('div');filterBackdrop.className='catalog-filter-backdrop';filterBackdrop.hidden=true;filterBackdrop.dataset.catalogFilterBackdrop='';document.body.append(filterBackdrop);
    filterClose.setAttribute('role','button');filterClose.tabIndex=0;filterClose.textContent='×';filterClose.setAttribute('aria-label','Закрыть фильтры');
    let filterInert=[],filterTrigger;
    const isFilterDrawer=()=>getComputedStyle(aside).position==='fixed';
    function focusFilterClose(){if(!aside.classList.contains('active'))return;if(getComputedStyle(aside).visibility==='hidden'){requestAnimationFrame(focusFilterClose);return;}filterClose.focus({preventScroll:true});}
    function closeFilters(restore=true){filterButton.setAttribute('aria-expanded','false');aside.classList.remove('active');filterBackdrop.hidden=true;document.documentElement.classList.remove('catalog-filter-open');filterInert.forEach(([el,value])=>el.inert=value);filterInert=[];aside.inert=isFilterDrawer();if(restore)filterTrigger?.focus({preventScroll:true});}
    function openFilters(trigger){filterButton.setAttribute('aria-expanded','true');filterTrigger=trigger;aside.inert=false;aside.classList.add('active');filterBackdrop.hidden=false;document.documentElement.classList.add('catalog-filter-open');filterInert=$$('[data-home-chrome],.catalog__main,[data-home-footer],[data-mobile-bottom-nav],#block-cookie-form').map(el=>[el,el.inert]);filterInert.forEach(([el])=>el.inert=true);focusFilterClose();}
    document.addEventListener('click',e=>{const el=e.target.closest('.catalog__filter-icons,.mobile-filter__close,[data-catalog-filter-backdrop]');if(!el)return;e.preventDefault();e.stopImmediatePropagation();if(el.matches('.catalog__filter-icons'))openFilters(el);else closeFilters();},true);
    document.addEventListener('keydown',e=>{if(e.target===filterButton&&[' ','Enter'].includes(e.key)){e.preventDefault();openFilters(filterButton);return;}if(e.target===filterClose&&[' ','Enter'].includes(e.key)){e.preventDefault();closeFilters();}if(filterBackdrop.hidden)return;if(e.key==='Escape'){e.preventDefault();closeFilters();}if(e.key==='Tab'){const focusables=$$('a[href],button,input,[tabindex="0"]',aside).filter(el=>el.getClientRects().length);const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},true);
    window.addEventListener('resize',()=>{if(!isFilterDrawer()&&!filterBackdrop.hidden)closeFilters(false);aside.inert=isFilterDrawer()&&filterBackdrop.hidden;});aside.inert=isFilterDrawer();
    // Keep the shared icon layout; the cart itself is a normal destination link.
    $$('[data-cart-open]').forEach(trigger=>{
      trigger.href='https://online-samsung.ru/cart';
      ['aria-controls','aria-expanded','aria-haspopup'].forEach(name=>trigger.removeAttribute(name));
      const anchor=document.createElement('div');anchor.className='client-cart-anchor';
      trigger.before(anchor);anchor.append(trigger);
    });
    function sync(){
      $$('[data-count]').forEach(el=>{const k=el.dataset.count,n=k==='cart'?Object.values(api.state.cart).reduce((n,x)=>n+x,0):api.state[k]?.size||0;el.textContent=n;el.hidden=!n;});

    }
    window.addEventListener('samsung-offline-change',sync);
    sync();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
