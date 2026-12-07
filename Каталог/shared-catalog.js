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

/* External dark-mode compatibility. The site's own theme remains light. */
(() => {
  const root=document.documentElement,preference=matchMedia('(prefers-color-scheme:dark)');
  let frame,watching=false;
  const swatches=new Set();
  function luminance(color){const rgb=color.match(/[\d.]+/g);return rgb&&rgb.length>=3?(Number(rgb[0])*.2126+Number(rgb[1])*.7152+Number(rgb[2])*.0722)/255:null;}
  function autoDark(){
    const probe=document.createElement('span');
    probe.style.cssText='display:none;background-color:Canvas;color-scheme:light';root.append(probe);
    const active=getComputedStyle(probe).backgroundColor!=='rgb(255, 255, 255)';probe.remove();return active;
  }
  function preserveSwatches(){
    document.querySelectorAll('.color-choice__label,.facet_custom_color').forEach(el=>{
      let image=el.querySelector('[data-samsung-swatch]');
      if(!image){
        // Read author values: extensions may recolor the computed background.
        const url=el.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
        const color=el.style.backgroundColor;
        if(!url&&!color)return;
        image=document.createElement('img');image.dataset.samsungSwatch='';image.alt='';image.setAttribute('aria-hidden','true');
        image.src=url?new URL(url,document.baseURI).href:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><path fill="'+color+'" d="M0 0h1v1H0z"/></svg>');
        el.append(image);
      }
      image.hidden=false;swatches.add(image);
    });
  }
  const contentObserver=new MutationObserver(()=>{if(root.classList.contains('samsung-external-dark'))schedule();});
  function update(){
    frame=null;
    // Disconnect while inserting the temporary probe and color samples.
    contentObserver.disconnect();
    const reader=root.dataset.darkreaderScheme==='dark';
    const native=!reader&&autoDark();
    const body=document.body,style=body&&getComputedStyle(body),base=getComputedStyle(root);
    const bg=style?.backgroundColor==='rgba(0, 0, 0, 0)'?base.backgroundColor:style?.backgroundColor;
    const measured=bg&&luminance(bg)<.3&&luminance(style.color)>.6;
    const external=reader||native||Boolean(measured);
    root.classList.toggle('samsung-auto-dark',native);root.classList.toggle('samsung-external-dark',external);
    if(external)preserveSwatches();else swatches.forEach(image=>image.hidden=true);
    for(const image of swatches)if(!image.isConnected)swatches.delete(image);
    if(body&&external)contentObserver.observe(body,{childList:true,subtree:true});
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  function start(){
    if(watching)return;watching=true;update();
    const observer=new MutationObserver(schedule);
    observer.observe(root,{attributes:true,attributeFilter:['class','style','data-darkreader-mode','data-darkreader-scheme']});
    observer.observe(document.head,{childList:true,subtree:true,characterData:true});
    observer.observe(document.body,{attributes:true,attributeFilter:['class','style']});
    preference.addEventListener('change',schedule);window.addEventListener('focus',schedule);
    // The product's legacy body transitions colors for 500ms. Re-check the
    // settled colors when an extension is switched off mid-session.
    document.addEventListener('transitionend',event=>{if(event.target===document.body||event.target===root)schedule();},true);
    document.addEventListener('transitioncancel',event=>{if(event.target===document.body||event.target===root)schedule();},true);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
    window.addEventListener('samsung-offline-change',schedule);window.addEventListener('offline-catalog-render',schedule);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
