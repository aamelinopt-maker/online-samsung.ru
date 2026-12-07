/* Isolated preview only: campaign content can be replaced without editing products. */
(() => {
 const campaign={
  title:'Galaxy Z Fold8 Ультра',
  description:'Дизайн и возможности складного смартфона',
  image:'../карточка товара/assets/SM-F976BZKBCAU_12-png-5d8d71d4e6a2.webp',
  href:'https://online-samsung.ru/promotion/z-fold-8-z-flip-8'
 };
 function mount(){
  const grid=document.querySelector('.catalog__grid');
  if(!grid||grid.querySelector('[data-landing-preview]'))return;
  const status=document.querySelector('.offline-filter-status');
  const sorted=document.querySelector('.catalog__sorting select').value!=='default';
  if(!status.hidden||sorted||!grid.querySelector('.catalog-preview'))return;
  const item=document.createElement('div');item.className='catalog__grid-item';item.dataset.landingPreview='';
  const link=document.createElement('a');link.className='catalog-landing-card';link.href=campaign.href;
  link.setAttribute('aria-label',campaign.title+' — о модели');
  const title=document.createElement('span');title.className='catalog-landing-card__title';title.textContent=campaign.title;
  const description=document.createElement('span');description.className='catalog-landing-card__description';description.textContent=campaign.description;
  const visual=document.createElement('span');visual.className='catalog-landing-card__visual';
  const image=document.createElement('img');image.src=campaign.image;image.alt='';image.width=1200;image.height=800;image.decoding='async';visual.append(image);
  const action=document.createElement('span');action.className='catalog-landing-card__action';action.innerHTML='О модели <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
  link.append(title,description,visual,action);item.append(link);
  if(!document.querySelector('.pager--load-more').hidden)grid.lastElementChild.remove();
  grid.prepend(item);
 }
 window.addEventListener('offline-catalog-render',mount);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
