/* One search component for all seven Samsung pages. Full results use the live shop. */
(() => {
  'use strict';
  const data = window.samsungSiteSearchData;
  if (!data || window.samsungSiteSearch) return;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value).toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/самсунг/g, 'samsung').replace(/галакси/g, 'galaxy').replace(/ультра/g, 'ultra').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  const indexed = data.products.map(product => ({...product, search: normalize(product.title)}));
  const historyKey = 'samsung-site:search-history';
  const resultsUrl = query => {
    const url = new URL('https://online-samsung.ru/');
    url.searchParams.set('digiSearch', 'true'); url.searchParams.set('term', query); url.searchParams.set('params', '|sort=DEFAULT');
    return url.href;
  };
  const readHistory = () => {
    try { const saved=JSON.parse(localStorage.getItem(historyKey)||'[]');return Array.isArray(saved)?saved.filter(q=>typeof q==='string'&&q.trim()&&q.length<=120).slice(0,4):[]; }
    catch { return []; }
  };
  function remember(query) {
    const term = query.trim().slice(0,120); if (!term) return;
    try { localStorage.setItem(historyKey,JSON.stringify([term,...readHistory().filter(q=>normalize(q)!==normalize(term))].slice(0,4))); } catch {}
  }
  let dialog, input, trigger, results, heading, allResults, status, history;
  function position() {
    if (!dialog?.open) return;
    const height=window.visualViewport?.height || innerHeight;
    const bottom=document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
    const top=Math.max(0,Math.min(Math.round(bottom),height-160));
    dialog.style.setProperty('--site-search-top',top+'px');
    dialog.style.setProperty('--site-search-height',Math.max(120,height-top)+'px');
  }
  function queryList(items) {
    return items.map(query=>'<li><button type="button" class="site-search__query" data-search-query="'+escape(query)+'">'+escape(query)+'</button></li>').join('');
  }
  function renderHistory() {
    const recent=readHistory();history.hidden=!recent.length;
    history.querySelector('ul').innerHTML=queryList(recent);
  }
  function productCard(product) {
    return '<a class="site-search__product" href="'+escape(product.url)+'"><img class="site-search__image" src="'+escape(product.image)+'" width="240" height="144" alt="" decoding="async"><h3 class="site-search__name">'+escape(product.title)+'</h3><p class="site-search__color">'+escape(product.color||'')+'</p><div class="site-search__prices"><span class="site-search__price">'+money(product.price)+'</span>'+(product.oldPrice>product.price?'<s class="site-search__old-price">'+money(product.oldPrice)+'</s>':'')+'</div></a>';
  }
  function render() {
    const query=input.value.trim(), words=normalize(query).split(' ').filter(Boolean);
    const found=words.length?indexed.filter(product=>words.every(word=>product.search.includes(word))):data.popular;
    heading.textContent=query?'Результаты поиска':'Популярные товары';
    results.innerHTML=found.length?found.slice(0,8).map(productCard).join(''):'<p class="site-search__empty">Ничего не найдено. Попробуйте другое название или модель.</p>';
    results.classList.toggle('site-search__grid',!!found.length);
    status.textContent=query?(found.length?'Найдено товаров: '+found.length:'Товары не найдены'):'Популярные товары';
    allResults.hidden=!query;allResults.href=resultsUrl(query);
  }
  function close() { dialog?.close(); }
  function create() {
    dialog=document.createElement('dialog');dialog.id='site-search';dialog.className='site-search';dialog.setAttribute('aria-label','Поиск по каталогу');
    dialog.innerHTML='<div class="site-search__inner"><div class="site-search__toolbar"><form class="site-search__form" role="search"><label class="site-search__sr" for="site-search-input">Поиск по каталогу</label><svg class="site-search__glass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input class="site-search__input" id="site-search-input" type="search" maxlength="120" autocomplete="off" placeholder="Поиск по каталогу" enterkeyhint="search" required><button class="site-search__submit" type="submit">Найти</button></form><button class="site-search__close" type="button" aria-label="Закрыть поиск"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="site-search__body"><aside class="site-search__aside"><section class="site-search__history" hidden><div class="site-search__history-heading"><h2 class="site-search__heading">Недавно искали</h2><button class="site-search__clear-history" type="button">Очистить</button></div><ul class="site-search__queries"></ul></section><h2 class="site-search__heading">Часто ищут</h2><ul class="site-search__queries">'+queryList(data.frequent)+'</ul></aside><section class="site-search__results" aria-labelledby="site-search-results-title"><h2 class="site-search__heading" id="site-search-results-title">Популярные товары</h2><p class="site-search__sr" role="status" aria-live="polite" aria-atomic="true"></p><div class="site-search__grid" data-search-results></div><a class="site-search__all" hidden>Все результаты на сайте магазина →</a></section></div></div>';
    document.body.append(dialog);
    input=dialog.querySelector('input');results=dialog.querySelector('[data-search-results]');heading=dialog.querySelector('#site-search-results-title');allResults=dialog.querySelector('.site-search__all');status=dialog.querySelector('[role=status]');history=dialog.querySelector('.site-search__history');
    dialog.querySelector('.site-search__close').addEventListener('click',close);
    dialog.addEventListener('keydown',event=>{
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
    });
    input.addEventListener('input',render);
    dialog.querySelector('form').addEventListener('submit',event=>{event.preventDefault();const query=input.value.trim();if(query){remember(query);location.assign(resultsUrl(query));}});
    dialog.addEventListener('click',event=>{
      const query=event.target.closest('[data-search-query]');
      if(query){input.value=query.dataset.searchQuery;render();input.focus({preventScroll:true});}
      if(event.target.closest('a'))remember(input.value);
      if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientY<rect.top||event.clientY>rect.bottom)close();}
    });
    dialog.querySelector('.site-search__clear-history').addEventListener('click',()=>{try{localStorage.removeItem(historyKey);}catch{}renderHistory();input.focus({preventScroll:true});});
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      document.querySelector('#search-toggle')?.setAttribute('aria-expanded','false');
      document.dispatchEvent(new CustomEvent('site-search:toggle'));
      if(trigger?.isConnected)trigger.focus({preventScroll:true});
    });
  }
  window.samsungSiteSearch={
    open(query='') {
      if(!dialog)create();
      trigger=document.activeElement;
      const toggle=document.querySelector('#search-toggle');
      toggle?.setAttribute('aria-controls','site-search');toggle?.setAttribute('aria-expanded','true');
      input.value=String(query||'').slice(0,120);renderHistory();render();
      if(!dialog.open)dialog.showModal();
      position();dialog.scrollTop=0;input.focus({preventScroll:true});
      document.dispatchEvent(new CustomEvent('site-search:toggle'));
    },
    close,
    get isOpen(){return !!dialog?.open;}
  };
  window.addEventListener('resize',position,{passive:true});
  window.visualViewport?.addEventListener('resize',position,{passive:true});
  document.addEventListener('DOMContentLoaded',()=>document.querySelector('#search-toggle')?.setAttribute('aria-controls','site-search'));
})();
