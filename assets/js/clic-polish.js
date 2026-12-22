/* CLiC: microinteracciones y acordeones accesibles */
document.addEventListener('DOMContentLoaded',()=>{
 const groups=document.querySelectorAll('.clic-collapsible-grid');
 groups.forEach(group=>group.querySelectorAll('details').forEach(detail=>{
  // La cabecera ocupa toda la tarjeta cerrada; la superficie abierta
  // también responde, sin interferir con enlaces ni selección de texto.
  detail.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   if(event.target.closest('summary,a,button,input,select,textarea,label,[contenteditable],[role="button"]'))return;
   if(window.getSelection()?.isCollapsed===false)return;
   detail.open=!detail.open;
   if(!detail.open)detail.querySelector('summary').focus({preventScroll:true});
  });
  detail.addEventListener('toggle',()=>{if(detail.open)group.querySelectorAll('details').forEach(other=>{if(other!==detail)other.open=false})});
 }));

 // El buscador usa los mismos destinos y el mismo orden que el menú.
 const trigger=document.getElementById('clic-search-open');
 const overlay=document.getElementById('clic-site-search');
 if(trigger && overlay){
  const input=document.getElementById('clic-global-input');
  const results=document.getElementById('clic-global-results');
  const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const synonyms={
   equipo:'directiva', agenda:'próximas actividades calendario de actividades',
   informes:'biblioteca de publicaciones', unete:'postulaciones inscripciones contacto'
  };
  const entries=[];
  document.querySelectorAll('#primary-nav a[href]').forEach(link=>{
   const id=link.hash.slice(1);
   entries.push({label:link.textContent.trim(),href:link.getAttribute('href'),keywords:synonyms[id]||''});
   if(id==='proposito')entries.push({label:'Qué hacemos',href:link.getAttribute('href').replace('#proposito','#hacemos'),keywords:'iniciativas'});
  });
  function setSearch(open){
   overlay.hidden=!open;
   trigger.setAttribute('aria-expanded',String(open));
   if(open)input.focus();
  }
  function dismiss(){
   setSearch(false);
   const toggle=document.getElementById('nav-toggle');
   (trigger.getClientRects().length ? trigger : toggle).focus({preventScroll:true});
  }
  trigger.addEventListener('click',()=>setSearch(overlay.hidden));
  document.getElementById('clic-search-close').addEventListener('click',dismiss);
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape' && !overlay.hidden)dismiss();
  });
  input.addEventListener('input',()=>{
   results.replaceChildren();
   const q=normalize(input.value);
   if(!q)return;
   for(const {label,href,keywords} of entries){
    if(!normalize(label+' '+keywords).includes(q))continue;
    const a=document.createElement('a');
    a.href=href;
    a.textContent=label;
    results.append(a);
   }
   if(!results.children.length)results.textContent='No se encontraron resultados.';
  });
  results.addEventListener('click',event=>{
   if(event.target.closest('a'))setSearch(false);
  });
  document.querySelector('#primary-nav').addEventListener('click',event=>{
   if(event.target.closest('a'))setSearch(false);
  });
  window.addEventListener('hashchange',()=>setSearch(location.hash==='#buscar'));
  if(location.hash==='#buscar')setSearch(true);
 }
 // Revelado gradual de toda la interfaz (no solo la portada).
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let observer=null;
 const selectors=[
  'main .hero__title','main .hero__text','main .section__head',
  'main .section__title','main .lede','main .clic-about__body > *',
  'main .clic-reveal-card','main .news-card','main .clic-news-guide article',
  'main .clic-archive-grid article','main .clic-week-nav','main .clic-week',
  'main .cta-band__inner > *','main .team-card','main .team-grid > *',
  'main .clic-photo-slot','main .grid > article','main .grid > a',
  'main .section > .wrap > p','footer .footer__grid > *'
 ];
 const targets=[...new Set([...document.querySelectorAll(selectors.join(','))])].filter(el=>{
  return !el.closest('[hidden],template')&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden';
 });
 function clearMotion(){
  if(observer){observer.disconnect();observer=null}
  targets.forEach(el=>el.classList.remove('clic-scroll-ready'));
 }
 function startMotion(){
  if(motion.matches||!('IntersectionObserver' in window)){clearMotion();return}
  clearMotion();
  observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting){
     entry.target.classList.add('clic-scroll-visible');
     observer.unobserve(entry.target);
    }
   });
  },{threshold:0.07,rootMargin:'0px 0px -25px 0px'});
  targets.forEach((el,i)=>{
   el.classList.add('clic-scroll-reveal');
   el.style.setProperty('--clic-delay',((i%3)*65)+'ms');
   const rect=el.getBoundingClientRect();
   if(rect.top<window.innerHeight*0.92&&rect.bottom>0){el.classList.add('clic-scroll-visible')}
   else{el.classList.add('clic-scroll-ready');observer.observe(el)}
  });
 }
 startMotion();
 motion.addEventListener('change',startMotion);
 // Parallax muy sutil solo en fondos decorativos, nunca en textos o controles.
 const decorative=[...document.querySelectorAll('.clic-about')];
 let pending=false;
 function updateParallax(){
  pending=false;
  if(motion.matches)return;
  decorative.forEach(el=>{
   const rect=el.getBoundingClientRect();
   if(rect.bottom<0||rect.top>innerHeight)return;
   const progress=(innerHeight-rect.top)/(innerHeight+rect.height);
   el.style.setProperty('--clic-parallax-y',((progress-.5)*16).toFixed(1)+'px');
  });
 }
 window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(updateParallax)}},{passive:true});
});
