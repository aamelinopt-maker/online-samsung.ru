/* Article interactions use the same local shell and rail mechanics as the blog. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const faqState=new WeakMap();
  $$('.article-faq-item').forEach(details=>{
    const summary=$('summary',details),answer=$('.article-faq-answer',details);
    const state={requestedOpen:details.open,animation:null,sync(){summary.setAttribute('aria-expanded',String(this.requestedOpen));if(answer)answer.inert=!this.requestedOpen;}};
    faqState.set(details,state);state.sync();
    details.addEventListener('toggle',()=>{if(!state.animation){state.requestedOpen=details.open;state.sync();}});
    summary.addEventListener('click',event=>{
      event.preventDefault();
      state.requestedOpen=!state.requestedOpen;state.sync();
      const from=details.getBoundingClientRect().height;
      if(state.animation){state.animation.cancel();state.animation=null;}
      if(reduced.matches||typeof details.animate!=='function'){details.open=state.requestedOpen;return;}
      // Measure the actual grid row, including its stretched closed height.
      details.open=state.requestedOpen;
      const to=details.getBoundingClientRect().height;
      details.open=true;
      const animation=details.animate([{height:from+'px'},{height:to+'px'}],{duration:180,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
      state.animation=animation;
      animation.onfinish=()=>{if(state.animation!==animation)return;state.animation=null;details.open=state.requestedOpen;state.sync();animation.cancel();};
    });
  });
  reduced.addEventListener('change',event=>{
    if(event.matches)$$('.article-faq-item').forEach(details=>{
      const state=faqState.get(details);
      if(state.animation){state.animation.cancel();state.animation=null;details.open=state.requestedOpen;state.sync();}
    });
  });
  function revealFaqTarget(target){
    const details=target?.closest('.article-faq-item');
    if(!details)return;
    const state=faqState.get(details);
    state.animation?.cancel();state.animation=null;
    details.open=true;state.requestedOpen=true;state.sync();
  }
  function hashTarget(){try{return document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return null;}}
  $$('.article-contents a[href^="#"]').forEach(link=>link.addEventListener('click',()=>revealFaqTarget(document.getElementById(link.hash.slice(1)))));
  window.addEventListener('hashchange',()=>{const target=hashTarget();revealFaqTarget(target);if(target?.closest('.article-faq-item'))target.scrollIntoView();});
  revealFaqTarget(hashTarget());
  const fitGeometry=new WeakMap();
  function fitImage(box){
    const im=$('img',box);if(!im)return;const r=box.getBoundingClientRect();if(!r.width||!r.height)return;
    const previous=fitGeometry.get(box);
    if(previous&&previous.width===r.width&&previous.height===r.height)return;
    const b=JSON.parse(box.dataset.bounds),w=+im.getAttribute('width'),h=+im.getAttribute('height');
    const category=box.classList.contains('m-category-media');
    const base=Math.min(r.width/w,r.height/h),scale=Math.min(r.width*(category ? 0.80 : 0.83)/((b[2]-b[0])*base),r.height*(category ? 0.78 : 0.85)/((b[3]-b[1])*base),5,1/base);
    box.style.setProperty('--fit-scale',scale);box.style.setProperty('--fit-x',(w/2-(b[0]+b[2])/2)*base*scale+'px');box.style.setProperty('--fit-y',(h/2-(b[1]+b[3])/2)*base*scale+'px');
    // Account for the optical transform and hover zoom when choosing a raster.
    // The bitmap canvas can be wider than its visible product/card frame.
    if(im.hasAttribute('srcset')){
      const sizes=Math.ceil(r.width*scale*1.04)+'px';
      if(im.sizes!==sizes)im.sizes=sizes;
    }
    fitGeometry.set(box,{width:r.width,height:r.height});
  }
  const fits=$$('[data-fit-image]');
  const observer=new ResizeObserver(entries=>entries.forEach(e=>fitImage(e.target)));
  fits.forEach(el=>{fitImage(el);observer.observe(el);});

  const productTrack=$('.article-products-track');
  let titleWidth=0;
  function alignProductTitles(force=false){
    const width=productTrack.getBoundingClientRect().width;
    if(!force&&width===titleWidth)return;
    titleWidth=width;
    const titles=$$('.m-product-copy h3',productTrack);
    titles.forEach(title=>title.style.minHeight='0');
    const height=Math.ceil(Math.max(0,...titles.map(title=>title.getBoundingClientRect().height)));
    titles.forEach(title=>title.style.minHeight=height+'px');
  }
  new ResizeObserver(()=>alignProductTitles()).observe(productTrack);
  document.fonts.ready.then(()=>alignProductTitles(true));
  $$('[data-rail]').forEach(rail=>{
    const track=$('[data-rail-track]',rail),previous=$('[data-rail-prev]',rail),next=$('[data-rail-next]',rail),progress=$('[data-rail-progress]',rail),status=$('[data-rail-status]',rail),slides=[...track.children];
    const seek=$('[data-rail-position]',rail);
    let frame=0,current=0,lastAnnounced=-1,drag=null,suppressClick=false;
    const position=()=>Math.round(track.scrollLeft/(slides[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap)));
    function update(){
      frame=0;current=position();const max=track.scrollWidth-track.clientWidth;
      track.classList.toggle('is-scrollable',max>=2);
      const offsets=[...new Set(slides.map(slide=>Math.round(Math.min(Math.max(0,max),slide.offsetLeft-slides[0].offsetLeft))))];
      seek.disabled=max<2;seek.max=offsets.length-1;
      seek.value=offsets.reduce((best,value,index)=>Math.abs(value-track.scrollLeft)<Math.abs(offsets[best]-track.scrollLeft)?index:best,0);
      previous.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft>=max-2;
      progress.style.transform=`scaleX(${max<2?0:Math.min(1,(track.scrollLeft+track.clientWidth)/track.scrollWidth)})`;
      const first=Math.min(slides.length,current+1),count=Math.max(1,Math.floor(track.clientWidth/(slides[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap))+.1));
      seek.setAttribute('aria-valuetext',`Товары ${first}–${Math.min(slides.length,first+count-1)} из ${slides.length}`);
      if(lastAnnounced!==current){status.textContent=`Товары ${first}–${Math.min(slides.length,first+count-1)} из ${slides.length}`;lastAnnounced=current;}
    }
    function go(index,immediate=false){
      const last=slides.length-1;
      index=Math.max(0,Math.min(last,index));
      const target=slides[index].offsetLeft-slides[0].offsetLeft;
      track.scrollTo({left:target,behavior:immediate||reduced.matches?'instant':'smooth'});
    }
    seek.addEventListener('input',()=>{go(Number(seek.value),true);});
    // Wait for a horizontal gesture before capturing: a normal click remains a link.
    track.addEventListener('pointerdown',event=>{
      if(event.pointerType!=='mouse'||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||track.scrollWidth-track.clientWidth<2||event.target.closest('button,input,select,textarea'))return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:track.scrollLeft,moved:false};
    });
    window.addEventListener('pointermove',event=>{
      if(!drag||event.pointerId!==drag.id)return;
      const distance=event.clientX-drag.x;
      if(!drag.moved){
        if(Math.abs(distance)<6||Math.abs(distance)<Math.abs(event.clientY-drag.y))return;
        drag.moved=true;track.classList.add('is-dragging');track.setPointerCapture(event.pointerId);
        window.getSelection()?.removeAllRanges();
      }
      event.preventDefault();track.scrollLeft=drag.left-distance;
    },{passive:false});
    function finishDrag(event){
      if(!drag||event.pointerId!==drag.id)return;
      const moved=drag.moved;drag=null;
      if(moved){
        suppressClick=true;setTimeout(()=>{suppressClick=false;},0);
        track.classList.remove('is-dragging');
        if(track.hasPointerCapture(event.pointerId))track.releasePointerCapture(event.pointerId);
        go(position());
      }
    }
    window.addEventListener('pointerup',finishDrag);
    window.addEventListener('pointercancel',finishDrag);
    track.addEventListener('lostpointercapture',finishDrag);
    track.addEventListener('click',event=>{if(suppressClick){event.preventDefault();event.stopImmediatePropagation();}},true);
    track.addEventListener('dragstart',event=>{if(track.classList.contains('is-scrollable'))event.preventDefault();});
    previous.onclick=()=>{go(position()-1);};next.onclick=()=>{go(position()+1);};
    track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update);},{passive:true});
    rail.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(position()+(e.key==='ArrowRight'?1:-1));}});
    new ResizeObserver(update).observe(track);update();
  });

  const products=Object.entries(window.samsungChromeContent.products).filter(([key])=>key.startsWith('article-')).map(([,product])=>product);
  function sync(){
    const state=window.samsungOffline.getState();
    $$('[data-article-favorite],[data-article-compare]').forEach(button=>{
      const key=button.hasAttribute('data-article-favorite')?'favorites':'compare',id=button.dataset.articleFavorite||button.dataset.articleCompare;
      button.setAttribute('aria-pressed',String(state[key].includes(id)));
    });
  }
  function toggle(key,id){
    const list=window.samsungOffline.getState()[key],next=list.includes(id)?list.filter(x=>x!==id):[...list,id];
    try{localStorage.setItem('samsung-offline:'+key,JSON.stringify(next));}catch{}
    window.dispatchEvent(new Event('samsung-offline-change'));
  }
  function boundary(card){
    const product=products.find(p=>p.id===card.dataset.productId),dialog=document.createElement('dialog');dialog.className='client-dialog';dialog.setAttribute('aria-labelledby','article-buy-title');
    dialog.innerHTML='<div class="client-dialog-header"><h2 id="article-buy-title"></h2><button class="client-close" type="button" aria-label="Закрыть">×</button></div><div class="client-dialog-content"><p></p><a class="button button-dark" rel="noopener" target="_blank">Открыть товар на сайте</a></div>';
    $('h2',dialog).textContent='Покупка на сайте';
    $('p',dialog).textContent='В локальной копии заказ не отправляется. Покупка доступна на странице товара в интернет-магазине.';
    $('a',dialog).href=product.url;$('[data-home-overlays]').append(dialog);$('.client-close',dialog).onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});dialog.showModal();if(!reduced.matches)dialog.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
  }
  document.addEventListener('click',event=>{
    const buy=event.target.closest('[data-article-buy]'),favorite=event.target.closest('[data-article-favorite]'),compare=event.target.closest('[data-article-compare]');
    if(buy){event.preventDefault();boundary(buy.closest('.m-product-card'));}
    if(favorite)toggle('favorites',favorite.dataset.articleFavorite);
    if(compare)toggle('compare',compare.dataset.articleCompare);
  });
  window.addEventListener('samsung-offline-change',sync);window.addEventListener('storage',sync);sync();
  const recommendations=$('.article-products');
  if('IntersectionObserver' in window&&!reduced.matches&&recommendations.getBoundingClientRect().top>=innerHeight-18){
    recommendations.classList.add('motion-reveal');
    const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){recommendations.classList.add('is-visible');observer.disconnect();}},{threshold:.06,rootMargin:'0px 0px -18px 0px'});observer.observe(recommendations);
    reduced.addEventListener('change',event=>{if(event.matches){recommendations.classList.add('is-visible');observer.disconnect();}});
  }
})();
