/* CLiC: microinteracciones y acordeones accesibles */
document.addEventListener('DOMContentLoaded',()=>{
 const groups=document.querySelectorAll('.clic-collapsible-grid');
 groups.forEach(group=>group.querySelectorAll('details').forEach(detail=>{
  detail.addEventListener('toggle',()=>{if(detail.open)group.querySelectorAll('details').forEach(other=>{if(other!==detail)other.open=false})});
 }));
 const nav=document.querySelector('#primary-nav');
 if(nav){const page=location.pathname.split('/').pop()||'index.html';nav.querySelectorAll('a[href]').forEach(a=>{const target=a.getAttribute('href').split('#')[0];if(target===page){a.setAttribute('aria-current','page')}else a.removeAttribute('aria-current')})}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('clic-in-view');io.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll('.clic-about__body>*,.clic-news-guide>*,.clic-week,.clic-photo-slot').forEach(el=>{el.classList.add('clic-enter');io.observe(el)});
 }
});
