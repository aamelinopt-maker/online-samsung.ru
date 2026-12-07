/* Match reference timings without replacing the accepted page structure. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ease='cubic-bezier(.22,1,.36,1)',running=new Set(),cardAnimations=new Set();
  let previousIds=[],initialized=false,observer;
  const observed=new Set(),revealedIds=new Set();
  function run(el,frames,options){
    if(reduced.matches||!el?.animate)return;
    const a=el.animate(frames,options);running.add(a);
    a.finished.catch(()=>{}).finally(()=>{running.delete(a);cardAnimations.delete(a);});return a;
  }
  function syncLock(){document.documentElement.classList.toggle('catalog-reference-dialog-open',Boolean(document.querySelector('dialog[open]')));}
  function open(el){
    syncLock();el.getAnimations().forEach(a=>a.cancel());
    return run(el,[{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
  }
  window.catalogReferenceMotion={open};
  const start=()=>{
    const api=window.offlineCatalog;
    function visible(el){
      el.classList.add('is-visible');
      const content=el.querySelector('.catalog-preview,.catalog-landing-card');
      const id=content?.dataset.id || content?.getAttribute('href');if(id)revealedIds.add(id);
      observer?.unobserve(el);observed.delete(el);
    }
    if('IntersectionObserver'in window&&!reduced.matches){
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)visible(entry.target);}),{threshold:.06,rootMargin:'0px 0px -18px 0px'});
      document.documentElement.classList.add('catalog-reference-motion-ready');
    }
    function reveal(el){
      el.classList.add('catalog-reference-reveal');
      if(!observer||reduced.matches||el.getBoundingClientRect().top<innerHeight-18){visible(el);return;}
      observer.observe(el);observed.add(el);
    }
    function cards(){
      const els=[...document.querySelectorAll('.catalog-preview,.catalog-landing-card')];
      const ids=els.map(el=>el.dataset.id || el.getAttribute('href'));
      const appended=initialized&&ids.length>previousIds.length&&previousIds.every((id,i)=>id===ids[i]);
      cardAnimations.forEach(a=>a.cancel());cardAnimations.clear();
      observed.forEach(el=>{if(!el.isConnected){observer?.unobserve(el);observed.delete(el);}});
      els.forEach((el,index)=>{
        const wrapper=el.parentElement,box=wrapper.getBoundingClientRect();
        if(revealedIds.has(ids[index]))visible(wrapper);else reveal(wrapper);
        // Collection switches on the homepage crossfade together, without a
        // vertical stagger. Loading more leaves the existing cards still.
        if(initialized&&!appended&&box.bottom>0&&box.top<innerHeight){
          const a=run(el,[{opacity:0},{opacity:1}],{duration:220,easing:ease});if(a)cardAnimations.add(a);
        }
      });
      previousIds=ids;initialized=true;
    }
    function tags(){
      const selected=new Set([...api.state.facets.values()].flatMap(s=>[...s]));
      document.querySelectorAll('.tag-block__tag:not(.tag-block__action)').forEach(tag=>{
        const facet=[...document.querySelectorAll('a[data-offline-facet-key]')].find(a=>a.href===tag.href);
        const active=Boolean(facet&&selected.has(facet.dataset.offlineFacetKey));tag.classList.toggle('is-active',active);tag.setAttribute('aria-current',active?'true':'false');
      });
    }
    window.addEventListener('offline-catalog-render',()=>{tags();cards();});
    window.addEventListener('samsung-offline-change',tags);
    document.addEventListener('close',syncLock,true);
    new MutationObserver(syncLock).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
    reduced.addEventListener('change',event=>{if(!event.matches)return;running.forEach(a=>a.cancel());observer?.disconnect();observed.clear();document.documentElement.classList.remove('catalog-reference-motion-ready');document.querySelectorAll('.catalog-reference-reveal').forEach(visible);});
    document.querySelectorAll('.desktop-nav a[href="index.html"]').forEach(a=>a.setAttribute('aria-current','page'));
    tags();cards();const description=document.querySelector('.catalog__description');if(description)reveal(description);syncLock();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
