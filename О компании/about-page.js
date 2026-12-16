/* Browser-only page interactions. No form data is sent or persisted. */
(() => {
 'use strict';
 const tabs=[...document.querySelectorAll('[data-about-city]')];
 const panels=[...document.querySelectorAll('.about-store[role=tabpanel]')];
 const strip=document.querySelector('.about-tabs');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function choose(tab,writeHash=true){
  tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});
  panels.forEach(p=>p.hidden=p.id!==tab.getAttribute('aria-controls'));
  if(writeHash){try{history.replaceState(null,'','#'+tab.getAttribute('aria-controls'));}catch{}}
  tab.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'auto':'smooth'});
 }
 tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>choose(tab));
  tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();tabs[n].focus();choose(tabs[n]);});
 });
 function hashCity(){const tab=tabs.find(t=>'#'+t.getAttribute('aria-controls')===location.hash);if(tab)choose(tab,false);}
 hashCity();window.addEventListener('hashchange',hashCity);
 const prev=document.querySelector('.about-tabs-prev'),next=document.querySelector('.about-tabs-next');
 function arrows(){const max=strip.scrollWidth-strip.clientWidth;prev.hidden=max<=2||strip.scrollLeft<2;next.hidden=max<=2||strip.scrollLeft>=max-2;}
 prev.onclick=()=>strip.scrollBy({left:-strip.clientWidth*.65,behavior:reduced.matches?'auto':'smooth'});
 next.onclick=()=>strip.scrollBy({left:strip.clientWidth*.65,behavior:reduced.matches?'auto':'smooth'});
 strip.addEventListener('scroll',arrows,{passive:true});new ResizeObserver(arrows).observe(strip);document.fonts.ready.then(arrows);
 async function copyText(text){
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);return true;}catch{}}
  const active=document.activeElement,field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.cssText='position:fixed;left:-10000px;top:0';document.body.append(field);field.select();let ok=false;try{ok=document.execCommand('copy');}catch{}field.remove();active?.focus({preventScroll:true});return ok;
 }
 const copyLegal=document.querySelector('[data-copy-legal]');
 copyLegal.onclick=async()=>{
  const data=[...document.querySelectorAll('.about-requisites>div')].map(e=>e.querySelector('dt').textContent+': '+e.querySelector('dd').textContent).join('\n');
  const ok=await copyText(data);document.querySelector('.about-copy-status').textContent=ok?'Реквизиты скопированы.':'Не удалось скопировать автоматически. Выделите нужные реквизиты на странице.';
 };
 const form=document.querySelector('#about-inquiry'),draft=document.querySelector('.about-draft'),link=document.querySelector('[data-email-draft]');let draftText='';
 const questionInput=form.querySelector('textarea'),fieldError=document.querySelector('#question-error');
 questionInput.addEventListener('invalid',event=>{
  event.preventDefault();
  fieldError.textContent=questionInput.validity.valueMissing?'Напишите ваш вопрос.':questionInput.validity.tooShort?'Расскажите о вопросе чуть подробнее: не менее 10 символов.':questionInput.validationMessage;
  fieldError.hidden=false;questionInput.setAttribute('aria-invalid','true');questionInput.focus();
 });
 form.addEventListener('submit',e=>{
  e.preventDefault();if(!form.reportValidity())return;
  const topic=form.querySelector('select').value,question=form.querySelector('textarea').value.trim();
  if(question.length<10){form.querySelector('textarea').setCustomValidity('Расскажите о вопросе чуть подробнее: не менее 10 символов.');form.reportValidity();return;}
  draftText=topic+'\n\n'+question;
  link.href='mailto:info@online-samsung.ru?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(question);
  draft.querySelector('p').textContent='Письмо подготовлено. Откройте его в почтовой программе и отправьте.';
  draft.hidden=false;link.focus({preventScroll:true});link.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'instant':'smooth'});
 });
 form.addEventListener('input',()=>{questionInput.setCustomValidity('');questionInput.removeAttribute('aria-invalid');fieldError.hidden=true;draft.hidden=true;draftText='';});
 document.querySelector('.about-copy-draft').onclick=async()=>{
  const ok=await copyText(draftText);draft.querySelector('p').textContent=ok?'Текст письма скопирован. Отправьте его на info@online-samsung.ru.':'Не удалось скопировать автоматически. Откройте письмо в почтовой программе или выделите свой вопрос в форме.';
 };
})();
