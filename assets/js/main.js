(() => {
  'use strict'
  const $=(s,root=document)=>root.querySelector(s)
  const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
  const clean=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  const matches=(query,text)=>clean(query).split(' ').every(part=>clean(text).includes(part))
  const index=window.clicIndex||[]
  const dropdowns=all('header details')
  function collapse(keep){
    dropdowns.forEach(d=>{if(d!==keep)d.open=false})
  }
  document.addEventListener('click',e=>{
    const current=e.target.closest('header details')
    collapse(e.target.closest('a')?null:current)
  })
  document.addEventListener('focusin',e=>collapse(e.target.closest('header details')))
  // Un solo desplegable abierto por grupo. Admite navegadores sin details[name].
  for(const fold of all('details.fold')){
    fold.addEventListener('toggle',()=>{
      if(fold.open)for(const other of all('.fold',fold.parentElement))if(other!==fold)other.open=false
    })
    fold.addEventListener('click',ev=>{
      if(ev.defaultPrevented||ev.target.closest('a,summary,button')||!window.getSelection()?.isCollapsed)return
      fold.open=false
      $('summary',fold).focus({preventScroll:true})
    })
  }
  function visitHash(){
    const target=document.getElementById(location.hash.slice(1))
    if(!target){
      const destination={'#archivo':'archivo.html','#informes':'informes.html','#directiva':'equipo.html#directiva',
        '#inscripciones':'participa.html#inscripciones','#postulaciones':'participa.html#postulaciones',
        '#contacto':'participa.html#contacto','#calendario':'agenda.html','#actividades':'archivo.html'}
      if(destination[location.hash])location.replace(destination[location.hash])
    }
    if(target?.matches('.fold')){
      target.open=true;target.scrollIntoView({block:'start'})
    }
    if(target?.closest('main')) {
      target.setAttribute('tabindex','-1');target.focus({preventScroll:true})
    }
  }
  window.addEventListener('hashchange',visitHash)
  if(location.hash)visitHash()
  const dialog=$('#search-dialog')
  function openSearch(){
    collapse()
    if(!dialog?.showModal||!index.length){location.href='buscar.html';return}
    dialog.showModal()
    $('input',dialog).focus()
  }
  $('[data-search]').addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||!index.length)return
    e.preventDefault();openSearch()
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!dialog.open){
      const d=dropdowns.find(d=>d.open)
      if(d){d.open=false;$('summary',d).focus()}
    }
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!dialog.open){
      e.preventDefault();openSearch()
    }
  })
  dialog.addEventListener('click',e=>{
    if(e.target.closest('a'))dialog.close()
    if(e.target!==dialog)return
    const b=dialog.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
  })
  for(const box of all('.lookup')){
    const form=$('form',box),input=$('input',box),list=$('.results',box),notice=$('.count',box)
    const mini=!!box.closest('dialog')
    if(!mini)input.value=new URLSearchParams(location.search).get('q')||''
    function run(){
      const query=input.value.trim()
      const results=query?index.filter(x=>matches(query,x.label+' '+x.section+' '+x.body)).sort((a,b)=>Number(matches(query,b.label))-Number(matches(query,a.label))):mini?index.slice(0,11):index
      notice.textContent=query?(results.length?`${results.length} resultado${results.length===1?'':'s'}`:'No encontramos coincidencias. Prueba con otra palabra.'):'Índice de CLiC'
      list.replaceChildren()
      for(const item of results){
        const a=document.createElement('a')
        a.href=item.url
        if(item.url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer'}
        const span=document.createElement('span'),label=document.createElement('small')
        label.textContent=item.section
        span.append(label,item.label);a.append(span);list.append(a)
      }
      return results
    }
    if(index.length){
      input.addEventListener('input',run)
      input.addEventListener('keydown',e=>{
        if(e.key==='ArrowDown'&&list.firstElementChild){e.preventDefault();list.firstElementChild.focus()}
      })
      form.addEventListener('submit',e=>{
        if(mini&&run().length===1){e.preventDefault();list.firstElementChild.click()}
      })
      run()
    }
  }
  if(location.hash==='#buscar')openSearch()
  const filters=$('.filters')
  if(filters){
    const tiles=all('.archive .tile')
    function apply(){
      const s=$('#filter').value,k=$('#tipo').value,y=$('#year').value
      let count=0
      for(const t of tiles){
        const item=index.find(x=>x.url===$('a',t).getAttribute('href'))
        t.hidden=!matches(s,t.textContent+' '+(item?.body||''))||(!!k&&k!==t.dataset.kind)||(!!y&&y!==t.dataset.year)
        if(!t.hidden)count++
      }
      $('.archive .count').textContent=`${count} ${count===1?'actividad':'actividades'}`
      $('.none').hidden=count!==0
    }
    filters.addEventListener('input',apply)
    filters.addEventListener('submit',e=>{e.preventDefault();apply()})
    filters.addEventListener('reset',()=>requestAnimationFrame(apply))
    filters.hidden=false;apply()
  }
  const print=$('.print')
  if(print){print.hidden=false;print.addEventListener('click',()=>window.print())}
  const mast=$('.mast'),progress=$('.line'),nav=all('.mast a[href^="#"]:not(.logo)')
  const sections=Array.from(new Set(nav.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean)))
  let pending=false
  function scroll(){
    pending=false
    const full=document.documentElement.scrollHeight-innerHeight
    progress.style.transform=`scaleX(${full>0?Math.min(1,Math.max(0,scrollY/full)):0})`
    const focus=Math.max(mast.offsetHeight+30,innerHeight*.32)
    const active=sections.filter(s=>s.getBoundingClientRect().top<=focus)
      .sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0]
    for(const link of nav){
      const on=active&&(link.hash==='#'+active.id||(active.id==='contacto'&&link.hash==='#unete'))
      if(on)link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(scroll)}}
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('load',scroll)
  scroll()
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const motion=new IntersectionObserver(items=>items.forEach(i=>{
      if(i.isIntersecting){i.target.classList.add('appear');motion.unobserve(i.target)}
    }),{rootMargin:'0px 0px 25px 0px'})
    all('.section-title,#clic-about-title,.about-lead,.about-text p,#hacemos-title,.calendar,.andes,.members article,.tile,.story,.fold,.report,.participate-grid article').forEach(el=>{
      if(el.getBoundingClientRect().top>innerHeight)motion.observe(el)
    })
  }
})()
