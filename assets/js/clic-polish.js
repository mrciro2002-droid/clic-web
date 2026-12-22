/* CLiC: microinteracciones y acordeones accesibles */
document.addEventListener('DOMContentLoaded',()=>{
 const groups=document.querySelectorAll('.clic-collapsible-grid');
 groups.forEach(group=>group.querySelectorAll('details').forEach(detail=>{
  detail.addEventListener('toggle',()=>{if(detail.open)group.querySelectorAll('details').forEach(other=>{if(other!==detail)other.open=false})});
 }));

 // Enlace activo, incluso cuando la página se abre con un fragmento.
 const nav=document.querySelector('#primary-nav');
 if(nav){
  const page=location.pathname.split('/').pop()||'index.html';
  nav.querySelectorAll('a[href]').forEach(a=>{
   const href=a.getAttribute('href');
   const target=href.split('#')[0]||'index.html';
   const isCurrent=target===page;
   if(isCurrent){a.setAttribute('aria-current','page');a.classList.add('clic-active')}
   else{a.removeAttribute('aria-current');a.classList.remove('clic-active')}
  });
 }
 // Mantener sincronizado el menú con la sección que se está leyendo.
 // En páginas independientes se conserva su botón activo; en Inicio, el
 // indicador sigue el desplazamiento por las secciones disponibles.
 if(nav){
  const currentFile=location.pathname.split('/').pop()||'index.html';
  const sectionLinks={
   proposito:'quienes-somos.html',pilares:'pilares.html',
   hacemos:'index.html',novedades:'novedades.html',
   agenda:'agenda.html',unete:'participa.html'
  };
  const sections=[...document.querySelectorAll('main section[id]')].filter(el=>sectionLinks[el.id]&&getComputedStyle(el).display!=='none');
  let lastActive='';
  const setActive=href=>{
   if(href===lastActive)return;
   lastActive=href;
   nav.querySelectorAll('a[href]').forEach(a=>{
    const match=a.getAttribute('href').split('#')[0]===href;
    a.classList.toggle('clic-active',match);
    if(match)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
   });
  };
  if(currentFile==='index.html'&&sections.length){
   let scheduled=false;
   const syncActive=()=>{
    scheduled=false;
    const line=window.scrollY+Math.min(innerHeight*.35,250);
    let selected='index.html';
    for(const section of sections){if(section.offsetTop<=line)selected=sectionLinks[section.id]}
    setActive(selected);
   };
   addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(syncActive)}},{passive:true});
   addEventListener('resize',syncActive,{passive:true});
   syncActive();
  }else setActive(currentFile);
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
