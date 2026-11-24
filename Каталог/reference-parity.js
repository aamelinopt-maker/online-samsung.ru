/* Match reference timings without replacing the accepted page structure. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ease='cubic-bezier(.22,1,.36,1)',running=new Set(),cardAnimations=new Set();
  let previousOrder='',observer;
  function run(el,frames,options){
    if(reduced.matches||!el?.animate)return;
    const a=el.animate(frames,options);running.add(a);
    a.finished.catch(()=>{}).finally(()=>{running.delete(a);cardAnimations.delete(a);});return a;
  }
  function syncLock(){document.documentElement.classList.toggle('catalog-reference-dialog-open',Boolean(document.querySelector('dialog[open]')));}
  function open(el,kind=''){
    syncLock();el.getAnimations().forEach(a=>a.cancel());
    if(el.classList.contains('offline-dialog')){
      const title=el.querySelector('h2')?.textContent||'';
      if(title==='Корзина')kind='cart';
      else if(title==='Сравнение')kind='compare';
    }
    if(kind==='cart')return run(el,[{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'translateX(0)'}],{duration:360,easing:ease});
    if(kind==='Сравнение'||kind==='compare')return run(el,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translate(0)'}],{duration:340,easing:ease});
    return run(el,[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
  }
  window.catalogReferenceMotion={open};
  const start=()=>{
    const api=window.offlineCatalog;
    function cards(){
      const els=[...document.querySelectorAll('.catalog-preview')];
      const order=els.map(el=>el.dataset.id).join('|');if(order===previousOrder)return;previousOrder=order;
      cardAnimations.forEach(a=>a.cancel());cardAnimations.clear();
      els.forEach((el,index)=>{const a=run(el,[{opacity:.25,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:390,delay:Math.min(index,8)*22,easing:ease});if(a)cardAnimations.add(a);});
    }
    function tags(){
      const selected=new Set([...api.state.facets.values()].flatMap(s=>[...s]));
      document.querySelectorAll('.tag-block__tag:not(.tag-block__action)').forEach(tag=>{
        const facet=[...document.querySelectorAll('a[data-offline-facet-key]')].find(a=>a.href===tag.href);
        const active=Boolean(facet&&selected.has(facet.dataset.offlineFacetKey));tag.classList.toggle('is-active',active);tag.setAttribute('aria-current',active?'true':'false');
      });
    }
    function reveal(){
      const el=document.querySelector('.catalog__description');if(!el)return;
      el.classList.add('catalog-reference-reveal');
      if(!('IntersectionObserver'in window)||reduced.matches){el.classList.add('is-visible');return;}
      document.documentElement.classList.add('catalog-reference-motion-ready');
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.06,rootMargin:'0px 0px -18px 0px'});observer.observe(el);
    }
    window.addEventListener('offline-catalog-render',()=>{tags();cards();});
    window.addEventListener('samsung-offline-change',tags);
    document.addEventListener('close',syncLock,true);
    new MutationObserver(syncLock).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
    reduced.addEventListener('change',event=>{if(!event.matches)return;running.forEach(a=>a.cancel());observer?.disconnect();document.documentElement.classList.remove('catalog-reference-motion-ready');document.querySelectorAll('.catalog-reference-reveal').forEach(el=>el.classList.add('is-visible'));});
    document.querySelectorAll('.desktop-nav a[href="index.html"]').forEach(a=>a.setAttribute('aria-current','page'));
    tags();cards();reveal();syncLock();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
