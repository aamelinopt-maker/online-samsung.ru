/* Local quick tags and expandable filters; no Drupal lifecycle or AJAX. */
(() => {
  const start=()=>{
    // Shared site labels for the generated sorting and price controls.
    function labelSort(){
      document.querySelector('.select2-selection__rendered')?.setAttribute('aria-label','Порядок сортировки');
      const min=document.querySelector('#offline-price-min'),max=document.querySelector('#offline-price-max');
      if(!min||!max)return;
      [min,max].forEach((input,i)=>input.setAttribute('aria-label',i?'Максимальная цена, рубли':'Минимальная цена, рубли'));
      document.querySelectorAll('.facet-slider .ui-slider-handle').forEach((handle,i)=>{
        const value=Number((i?max:min).value.replace(/\D/g,''));
        handle.setAttribute('role','slider');handle.setAttribute('aria-label',i?'Максимальная цена':'Минимальная цена');
        handle.setAttribute('aria-valuemin',i?Number(min.value.replace(/\D/g,'')):Number(min.defaultValue));
        handle.setAttribute('aria-valuemax',i?Number(max.defaultValue):Number(max.value.replace(/\D/g,'')));
        handle.setAttribute('aria-valuenow',value);handle.setAttribute('aria-valuetext',new Intl.NumberFormat('ru-RU').format(value)+' рублей');
      });
    }
    labelSort();requestAnimationFrame(labelSort);window.addEventListener('offline-catalog-render',labelSort);
    // End shared site labels.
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
