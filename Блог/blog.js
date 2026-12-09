/* Native horizontal rails, local article search and an accessible feature carousel. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const topics=$('#blog-topics'),topicsPrev=$('[data-topics-prev]'),topicsNext=$('[data-topics-next]');
  const topicsMobile=matchMedia('(max-width:767px)');
  let topicsFrame=0;
  function updateTopics(){
    topicsFrame=0;
    const max=topics.scrollWidth-topics.clientWidth,active=topicsMobile.matches&&max>2;
    topicsPrev.hidden=!active||topics.scrollLeft<=2;
    topicsNext.hidden=!active||topics.scrollLeft>=max-2;
  }
  function scheduleTopics(){if(!topicsFrame)topicsFrame=requestAnimationFrame(updateTopics);}
  for(const [button,direction] of [[topicsPrev,-1],[topicsNext,1]])button.addEventListener('click',()=>{
    topics.scrollBy({left:direction*Math.max(120,topics.clientWidth*.7),behavior:reduced.matches?'instant':'smooth'});
  });
  topics.addEventListener('scroll',scheduleTopics,{passive:true});
  topicsMobile.addEventListener('change',scheduleTopics);
  new ResizeObserver(scheduleTopics).observe(topics);
  document.fonts.ready.then(scheduleTopics);updateTopics();
  topics.addEventListener('focusin',event=>{
    const link=event.target.closest('a');if(!link||!topicsMobile.matches)return;
    const edge=topics.getBoundingClientRect(),box=link.getBoundingClientRect();
    if(box.right>edge.right-40)topics.scrollBy({left:box.right-edge.right+40,behavior:reduced.matches?'instant':'smooth'});
    else if(box.left<edge.left+40)topics.scrollBy({left:box.left-edge.left-40,behavior:reduced.matches?'instant':'smooth'});
  });
  const controllers=[];
  $$('[data-rail]').forEach(rail=>{
    const track=$('[data-rail-track]',rail),previous=$('[data-rail-prev]',rail),next=$('[data-rail-next]',rail),progress=$('[data-rail-progress]',rail),status=$('[data-rail-status]',rail),slides=[...track.children],feature=rail.hasAttribute('data-feature');
    const seek=$('[data-rail-position]',rail);
    let timer,frame=0,hover=false,visible=true,current=0,lastAnnounced=-1,drag=null,suppressClick=false;
    const autoplayDelay=9000;
    const position=()=>Math.round(track.scrollLeft/(slides[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap)));
    function update(){
      frame=0;const previousSlide=current;current=position();const max=track.scrollWidth-track.clientWidth;
      track.classList.toggle('is-scrollable',max>=2);
      const offsets=[...new Set(slides.map(slide=>Math.round(Math.min(Math.max(0,max),slide.offsetLeft-slides[0].offsetLeft))))];
      seek.disabled=max<2;seek.max=offsets.length-1;
      seek.value=offsets.reduce((best,value,index)=>Math.abs(value-track.scrollLeft)<Math.abs(offsets[best]-track.scrollLeft)?index:best,0);
      previous.disabled=!feature&&track.scrollLeft<2;next.disabled=!feature&&track.scrollLeft>=max-2;
      progress.style.transform=`scaleX(${max<2?0:Math.min(1,(track.scrollLeft+track.clientWidth)/track.scrollWidth)})`;
      if(feature){
        $('[data-feature-counter]',rail).textContent=`${current+1} / ${slides.length}`;
        if(previousSlide!==current)restart();
      }
      const first=Math.min(slides.length,current+1),count=feature?1:Math.max(1,Math.floor(track.clientWidth/(slides[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap))+.1));
      seek.setAttribute('aria-valuetext',feature?`Материал ${first} из ${slides.length}`:`Статьи ${first}–${Math.min(slides.length,first+count-1)} из ${slides.length}`);
      if(lastAnnounced!==current){status.textContent=feature?`Материал ${first} из ${slides.length}`:`Статьи ${first}–${Math.min(slides.length,first+count-1)} из ${slides.length}`;lastAnnounced=current;}
      if(feature)slides.forEach((slide,i)=>{slide.inert=i!==current;slide.setAttribute('aria-hidden',String(i!==current));});
    }
    function go(index,immediate=false){
      const last=slides.length-1;
      if(feature)index=(index+slides.length)%slides.length;else index=Math.max(0,Math.min(last,index));
      const target=slides[index].offsetLeft-slides[0].offsetLeft;
      track.scrollTo({left:target,behavior:immediate||reduced.matches?'instant':'smooth'});
    }
    seek.addEventListener('input',()=>{go(Number(seek.value),true);restart();});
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
        drag.moved=true;track.classList.add('is-dragging');track.setPointerCapture(event.pointerId);clearInterval(timer);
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
        go(position());restart();
      }
    }
    window.addEventListener('pointerup',finishDrag);
    window.addEventListener('pointercancel',finishDrag);
    track.addEventListener('lostpointercapture',finishDrag);
    track.addEventListener('click',event=>{if(suppressClick){event.preventDefault();event.stopImmediatePropagation();}},true);
    track.addEventListener('dragstart',event=>{if(track.classList.contains('is-scrollable'))event.preventDefault();});
    previous.onclick=()=>{go(position()-1);restart();};next.onclick=()=>{go(position()+1);restart();};
    track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update);},{passive:true});
    rail.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(position()+(e.key==='ArrowRight'?1:-1));restart();}});
    function restart(){
      clearInterval(timer);
      if(!feature||drag?.moved||hover||!visible||document.hidden||reduced.matches)return;
      timer=setInterval(()=>go(position()+1),autoplayDelay);
    }
    if(feature){
      rail.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;restart();}});rail.addEventListener('pointerleave',()=>{hover=false;restart();});
      new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart();},{threshold:.2}).observe(rail);
      document.addEventListener('visibilitychange',restart);reduced.addEventListener('change',restart);restart();
    }
    new ResizeObserver(update).observe(track);update();controllers.push({update,restart});
  });
  // Reveal complete content frames once, with the same 650 ms / 18 px motion as the homepage.
  const revealFrames=$$('.blog-section-heading,.blog-article-track,.blog-section > .blog-rail-footer');
  let revealObserver;
  if('IntersectionObserver' in window&&!reduced.matches){
    document.documentElement.classList.add('blog-motion-ready');
    revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}
    }),{threshold:.06,rootMargin:'0px 0px -18px 0px'});
    revealFrames.forEach(element=>{
      element.classList.add('blog-reveal');
      if(element.getBoundingClientRect().top<innerHeight-18)element.classList.add('is-visible');
      else revealObserver.observe(element);
    });
  }
  reduced.addEventListener('change',event=>{
    if(event.matches){document.documentElement.classList.remove('blog-motion-ready');revealObserver?.disconnect();revealFrames.forEach(element=>element.classList.add('is-visible'));}
  });
  const form=$('.blog-search'),input=$('#blog-search'),panel=$('#blog-search-results'),content=$('[data-blog-content]'),grid=$('.blog-search-grid'),status=$('.blog-search-status');
  const cards=$$('.blog-section .blog-card');let queryTimer;
  const normalize=value=>value.toLocaleLowerCase('ru').replace(/ё/g,'е');
  function search(query,writeUrl=true){
    const q=query.trim();input.value=query;panel.hidden=!q;content.hidden=!!q;grid.replaceChildren();
    if(q){
      const found=cards.filter(card=>normalize($('h3',card).textContent).includes(normalize(q)));
      found.forEach(card=>grid.append(card.cloneNode(true)));
      status.textContent=found.length?`Найдено статей: ${found.length}`:'Статьи не найдены. Попробуйте другое название устройства или рубрику.';
    }
    if(writeUrl){const url=new URL(location.href);if(q)url.searchParams.set('q',q);else url.searchParams.delete('q');try{history.replaceState(null,'',url);}catch{}}
    controllers.forEach(c=>{c.update();c.restart();});
  }
  form.onsubmit=e=>{e.preventDefault();clearTimeout(queryTimer);search(input.value);};
  input.addEventListener('input',()=>{clearTimeout(queryTimer);queryTimer=setTimeout(()=>search(input.value),120);});
  input.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();clearTimeout(queryTimer);search('');}});
  $('[data-blog-reset]').onclick=()=>{search('');input.focus();};
  $$('.blog-topics a').forEach(a=>a.addEventListener('click',()=>{if(input.value)search('');}));
  window.addEventListener('popstate',()=>search(new URL(location.href).searchParams.get('q')||'',false));
  const initial=new URL(location.href).searchParams.get('q');if(initial)search(initial,false);
})();
