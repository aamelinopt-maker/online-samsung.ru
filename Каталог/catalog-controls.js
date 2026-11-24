/* Local quick tags and expandable filters; no Drupal lifecycle or AJAX. */
(() => {
  const start=()=>{
    const block=document.querySelector('#block-tagblock'),strip=block.querySelector('.tag-block');
    function tags(){
      if(innerWidth<1280){block.classList.remove('tag-block__close');block.querySelectorAll('.tag-block__action').forEach(e=>e.remove());return;}
      if(block.querySelector('.tag-block__action'))return;
      const more=document.createElement('span');more.className='tag-block__action';more.textContent='Ещё';more.setAttribute('role','button');more.tabIndex=0;
      const hide=document.createElement('a');hide.href='#';hide.className='tag-block__tag tag-block__action';hide.textContent='Скрыть';
      block.append(more);strip.append(hide);block.classList.add('tag-block__close');
    }
    document.addEventListener('click',e=>{
      const action=e.target.closest('#block-tagblock .tag-block__action,.product-filter__more');if(!action)return;
      e.preventDefault();
      if(action.matches('.tag-block__action')){block.classList.toggle('tag-block__close');block.querySelectorAll('.tag-block__action').forEach(el=>el.setAttribute('aria-expanded',String(!block.classList.contains('tag-block__close'))));}
      else{const field=action.closest('.filters__field'),expanded=field.classList.toggle('active');action.textContent=expanded?'Скрыть':'Показать ещё';action.setAttribute('aria-expanded',String(expanded));}
    });
    document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('.product-filter__more,[role="button"].tag-block__action')){e.preventDefault();e.target.click();}});
    window.addEventListener('resize',tags,{passive:true});tags();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
