/* Store UI and connected maps; all addresses remain local. */
(()=>{
  const states = new Map();
  let providerPromise;
  const marker = 'assets/519ae3ca57b3-map-pointer.png';
  function provider() {
    if (window.ymaps?.Map) return Promise.resolve(window.ymaps);
    if (!providerPromise) providerPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=97f4b2fd-59ae-49f8-b3be-87f71ef5e82d';
      script.onload = () => window.ymaps.ready(() => resolve(window.ymaps));
      script.onerror = () => { script.remove(); providerPromise = null; reject(Error('Map offline')); };
      document.head.append(script);
    });
    return providerPromise;
  }
  function visibleStores() { return [...document.querySelectorAll('.shop-item')].filter(el=>!el.hidden); }
  function disposeMap(host) {
    const state=states.get(host);if(!state)return;
    state.map?.destroy();clearTimeout(state.timeout);
    state.intervals.forEach(clearInterval);state.timers.forEach(clearTimeout);
    state.observer?.disconnect();states.delete(host);
    host.replaceChildren();delete host.dataset.mapReady;delete host._offlineMap;
  }
  async function showMap(host, shops) {
    disposeMap(host);
    host.replaceChildren();delete host.dataset.mapReady;host.classList.add('offline-map');
    const canvas = document.createElement('div');canvas.className = 'offline-map-canvas';
    const fallback = document.createElement('div');fallback.className = 'offline-map-fallback';fallback.setAttribute('role','status');
    const title = document.createElement('strong');title.textContent = 'Для карты нужен интернет';
    const detail = document.createElement('p');detail.textContent = shops.length === 1 ? shops[0].querySelector('.shop-item__desc-adress').textContent.trim() : 'Адреса, телефоны и часы работы доступны в списке магазинов.';
    const link=document.createElement('a');link.textContent='Открыть в Яндекс Картах';link.target='_blank';link.rel='noopener';
    const point=shops[0] || document.querySelector('.shop-item');
    link.href=`https://yandex.ru/maps/?pt=${point.dataset.geolong},${point.dataset.geolat}&z=16&l=map`;
    const retry=document.createElement('button');retry.type='button';retry.textContent='Повторить';retry.onclick=()=>showMap(host,shops);
    fallback.append(title,detail,link,retry);host.append(canvas,fallback);
    const state={map:null,intervals:[],timers:[],observer:null};states.set(host,state);
    const ready=()=>{fallback.hidden=true;host.dataset.mapReady='true';clearTimeout(state.timeout);};
    state.timeout=setTimeout(()=>{if(!fallback.hidden)title.textContent='Карта недоступна. Проверьте подключение к интернету';},15000);
    try {
      if(!navigator.onLine)throw Error('offline');
      const ym=await provider();if(states.get(host)!==state)return;
      const coords=shops.map(el=>[+el.dataset.geolat,+el.dataset.geolong]);
      const map=state.map=new ym.Map(canvas,{center:coords[0] || [55.75,37.61],zoom:shops.length===1?16:10,controls:['zoomControl']},{searchControlProvider:'yandex#search'});
      map.behaviors.disable('scrollZoom');
      for(const shop of shops){
        const pin=new ym.Placemark([+shop.dataset.geolat,+shop.dataset.geolong],{hintContent:shop.querySelector('.shop-item__desc-name').textContent,balloonContent:shop.querySelector('.shop-item__desc').innerHTML},marker?{iconLayout:'default#image',iconImageHref:marker,iconImageSize:[44,54],iconImageOffset:[-5,-38]}:{});
        if(host.id==='map-shops')pin.events.add('click',()=>shop.querySelector('[data-store-map]').click());
        map.geoObjects.add(pin);
      }
      if(coords.length>1)map.setBounds(ym.util.bounds.fromPoints(coords),{checkZoomRange:true,zoomMargin:60});
      host._offlineMap=map;
      const tileLayer=map.layers.get(0)?.get(0);
      const layer=tileLayer?.getContainer?.() || tileLayer?._tileContainer;
      if(layer?.getTiles){
        const check=()=>{let loaded=false;layer.getTiles().each(tile=>{if(tile.isReady())loaded=true;});if(loaded)ready();};
        layer.events.add('ready',check);check();
        const poll=setInterval(()=>{if(states.get(host)!==state || fallback.hidden){clearInterval(poll);return;}check();},300);
        state.intervals.push(poll);state.timers.push(setTimeout(()=>clearInterval(poll),30000));
      }
      // Canvas-based Yandex layers do not expose getTiles(). A tainted ground
      // canvas proves a cross-origin tile was drawn; an empty canvas is readable.
      const rendered = setInterval(() => {
        if(states.get(host)!==state || fallback.hidden){clearInterval(rendered);return;}
        const ground=canvas.querySelector('[class*=ground-pane] canvas');
        if(!ground)return;
        try {
          const pixel=ground.getContext('2d').getImageData(ground.width/2,ground.height/2,1,1).data;
          if(pixel[3])ready();
        } catch(e) {if(e.name==='SecurityError')ready();}
      },250);
      state.intervals.push(rendered);state.timers.push(setTimeout(()=>clearInterval(rendered),60000));
      // A loaded tile image is meaningful map content, unlike an empty provider node.
      const observer=new MutationObserver(()=>{if([...canvas.querySelectorAll('img')].some(i=>i.complete&&i.naturalWidth>100)){ready();observer.disconnect();}});
      state.observer=observer;observer.observe(canvas,{childList:true,subtree:true,attributes:true});
      map.container.fitToViewport();
    } catch(e) { title.textContent='Для карты нужен интернет'; }
  }
  const $$ = s => [...document.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const input=document.querySelector('#store-search');
  const results=document.querySelector('.shops-results');
  const overview=document.querySelector('.shops-overview');
  const tabs=$$('[data-shop-city]');
  const stores=$$('.shop-item');
  const strip=document.querySelector('.shops-cities');
  let city='Москва',view='list';
  function closeDetails(){
    stores.forEach(shop=>{
      shop.classList.remove('is-selected');
      shop.querySelector('[data-store-map]').setAttribute('aria-expanded','false');
      const host=shop.querySelector('.shop-item__maps');host.hidden=true;disposeMap(host);
    });
  }
  const word=n=>n%10===1&&n%100!==11?'магазин':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'магазина':'магазинов';
  function filter(){
    closeDetails();
    const q=input.value.trim().toLocaleLowerCase('ru');
    for(const shop of stores){
      const text=[shop.querySelector('.shop-item__desc').textContent,shop.querySelector('.shop-item__metro').textContent].join(' ').toLocaleLowerCase('ru');
      shop.hidden=shop.dataset.city!==city || !text.includes(q);
    }
    const found=visibleStores();
    document.querySelector('.shops-count').textContent=`${city} · ${found.length} ${word(found.length)}`;
    document.querySelector('.shops-search-clear').hidden=!input.value;
    results.hidden=!found.length;
    document.querySelector('.shops-empty').hidden=!!found.length;
    if(view==='map'&&found.length)showMap(document.querySelector('#map-shops'),found);
    else disposeMap(document.querySelector('#map-shops'));
  }
  function setView(next){
    view=next;results.classList.toggle('is-map',next==='map');overview.hidden=next!=='map';
    $$('[data-shops-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shopsView===next)));
    filter();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>{
      city=tab.dataset.shopCity;tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
      input.value='';filter();tab.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'auto':'smooth'});
    });
    tab.addEventListener('keydown',e=>{
      let index;if(e.key==='ArrowRight')index=(i+1)%tabs.length;else if(e.key==='ArrowLeft')index=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')index=0;else if(e.key==='End')index=tabs.length-1;else return;
      e.preventDefault();tabs[index].focus();tabs[index].click();
    });
  });
  input.addEventListener('input',filter);
  function reset(){input.value='';filter();input.focus();}
  document.querySelector('.shops-search-clear').onclick=reset;
  document.querySelector('.shops-reset').onclick=reset;
  $$('[data-shops-view]').forEach(button=>button.addEventListener('click',()=>setView(button.dataset.shopsView)));
  stores.forEach(shop=>{
    const button=shop.querySelector('[data-store-map]'),host=shop.querySelector('.shop-item__maps');
    button.onclick=()=>{
      const open=button.getAttribute('aria-expanded')!=='true';closeDetails();
      button.setAttribute('aria-expanded',String(open));shop.classList.toggle('is-selected',open);
      if(view==='map'){showMap(document.querySelector('#map-shops'),open?[shop]:visibleStores());return;}
      if(open){host.hidden=false;showMap(host,[shop]);}
    };
  });
  const prev=document.querySelector('.shops-cities-prev'),next=document.querySelector('.shops-cities-next');
  function arrows(){const max=strip.scrollWidth-strip.clientWidth;prev.hidden=max<=2||strip.scrollLeft<2;next.hidden=max<=2||strip.scrollLeft>=max-2;}
  prev.onclick=()=>strip.scrollBy({left:-strip.clientWidth*.65,behavior:reduced.matches?'auto':'smooth'});
  next.onclick=()=>strip.scrollBy({left:strip.clientWidth*.65,behavior:reduced.matches?'auto':'smooth'});
  strip.addEventListener('scroll',arrows,{passive:true});new ResizeObserver(arrows).observe(strip);document.fonts.ready.then(arrows);
  window.addEventListener('online',()=>{for(const [host] of states){if(!host.hidden&&host.getClientRects().length)showMap(host,host.id==='map-shops'?visibleStores():[host.closest('.shop-item')]);}});
  // Shared city is a header preference, independent of the stores page filter.
  filter();

})();
