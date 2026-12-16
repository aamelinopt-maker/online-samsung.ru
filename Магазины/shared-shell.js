/* Adapter for the unchanged shared header. Browser demo state only. */
(() => {
  'use strict';
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='samsung-offline:';
  const getState=()=>{const favorites=read(key+'favorites',[]),compare=read(key+'compare',[]);return{cart:[],favorites:Array.isArray(favorites)?favorites:[],compare:Array.isArray(compare)?compare:[]};};
  window.samsungOffline={getState,changeList(list,id){const state=getState();state[list]=state[list].filter(x=>String(x)!==String(id));write(key+list,state[list]);window.dispatchEvent(new Event('samsung-offline-change'));}};
  const cityKey='samsung-offline:fulfillment';
  const syncCity=()=>{const city=read(cityKey,{city:'Москва'}).city||'Москва';document.querySelectorAll('.home-chrome [data-city]').forEach(e=>e.textContent=city);};
  window.samsungFulfillment={chooseCity(){
    const host=document.querySelector('[data-home-overlays]'),dialog=document.createElement('dialog');dialog.className='client-dialog';dialog.setAttribute('aria-labelledby','blog-city-title');
    dialog.innerHTML='<div class="client-dialog-header"><h2 id="blog-city-title">Ваш город</h2><button class="client-close" type="button" aria-label="Закрыть">×</button></div><form class="client-city-form"><label for="blog-city">Город</label><input id="blog-city" type="text" autocomplete="address-level2" required minlength="2" maxlength="80"><button type="submit" class="button button-dark">Выбрать город</button></form>';
    host.append(dialog);dialog.querySelector('input').value=read(cityKey,{city:'Москва'}).city;
    dialog.querySelector('.client-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const city=dialog.querySelector('input').value.trim();if(city.length<2)return;write(cityKey,{city});syncCity();dialog.close();};dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});dialog.showModal();if(!reduced.matches)dialog.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
  }};
  syncCity();
  const cookies=document.querySelector('.client-cookies');
  if(cookies){cookies.hidden=!!read('samsung-blog:cookies',null);cookies.querySelector('[data-accept-cookies]').onclick=()=>{write('samsung-blog:cookies',true);cookies.hidden=true;};}
})();
