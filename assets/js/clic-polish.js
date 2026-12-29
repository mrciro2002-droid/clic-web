// Agenda y fechas de cierre. Las fechas civiles son de Santiago, sin conversión a la zona del visitante.
(() => {
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago'}).format(new Date())
  for(const el of document.querySelectorAll('[data-close]')){
    if(el.dataset.close<today)el.textContent=el.closest('#postulaciones')?'Postulaciones cerradas.':'Inscripción cerrada.'
  }
  for(const list of document.querySelectorAll('.future,.highlights')){
    for(const item of list.querySelectorAll('[data-day]')){
      if(item.dataset.day<today)item.remove()
    }
    if(!list.querySelector('[data-day]')&&list.querySelector('[hidden]'))list.querySelector('[hidden]').hidden=false
  }
  const cal=document.querySelector('.calendar')
  if(!cal)return
  const data=JSON.parse(document.querySelector('#agenda-data').textContent)
  const days=cal.querySelector('.days'),heading=cal.querySelector('h3'),out=cal.querySelector('.day-list')
  const dates=key=>new Date(key+'T12:00Z')
  const key=d=>d.toISOString().slice(0,10)
  const add=(d,n)=>new Date(d.getTime()+n*86400000)
  const monday=d=>add(d,-((d.getUTCDay()+6)%7))
  const label=(d,options)=>new Intl.DateTimeFormat('es-CL',{timeZone:'UTC',...options}).format(d)
  const full=d=>label(d,{day:'numeric',month:'long',year:'numeric'})
  let mode='week',cursor=dates(today),selected=''
  function draw(){
    const weekly=mode==='week'
    const first=weekly?cursor:new Date(Date.UTC(cursor.getUTCFullYear(),cursor.getUTCMonth(),1,12))
    const start=monday(first),end=weekly?add(start,6):new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0,12))
    heading.textContent=weekly?new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).formatRange(start,end):label(first,{month:'long',year:'numeric'})
    days.replaceChildren()
    for(const name of ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']){
      const el=document.createElement('span');el.textContent=name;days.append(el)
    }
    const events=data.filter(x=>x.day>=key(weekly?start:first)&&x.day<=key(end)).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))
    for(let d=start;d<=end;d=add(d,1)){
      const id=key(d)
      if(!weekly&&d<first){days.append(document.createElement('div'));continue}
      const btn=document.createElement('button')
      const ev=events.filter(a=>a.day===id)
      btn.textContent=String(d.getUTCDate())
      btn.dataset.date=id
      btn.setAttribute('aria-pressed',String(id===selected))
      btn.setAttribute('aria-label',[full(d),...ev.map(x=>x.title)].join(', '))
      if(id===today)btn.setAttribute('aria-current','date')
      if(ev.length)btn.className='busy'
      days.append(btn)
    }
    out.replaceChildren()
    const display=events.filter(x=>!selected||x.day===selected)
    if(selected&&!display.length)out.textContent=full(dates(selected))+' · Sin actividades confirmadas.'
    if(!selected&&!events.length)out.textContent=weekly?'No hay actividades para esta semana.':'No hay actividades para este mes.'
    for(const x of display){
      const a=document.createElement('a')
      a.href=x.url;a.textContent=`${full(dates(x.day))}${x.time?' · '+x.time+' h':''} · ${x.title} →`
      out.append(a)
    }
    cal.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===mode)))
  }
  cal.addEventListener('click',ev=>{
    const btn=ev.target.closest('button')
    if(!btn)return
    const {date,mode:next,step}=btn.dataset
    if(date){
      cursor=dates(date);selected=selected===date?'':date
      draw();days.querySelector(`[data-date="${date}"]`).focus({preventScroll:true});return
    }
    selected=''
    if(next)mode=next
    if(step==='0')cursor=dates(today)
    else if(step)cursor=mode==='week'?add(cursor,Number(step)*7):new Date(Date.UTC(cursor.getUTCFullYear(),cursor.getUTCMonth()+Number(step),1,12))
    draw()
  })
  const last=document.querySelector('[data-last]')
  if(last){
    last.hidden=false
    last.addEventListener('click',()=>{
      cursor=dates(last.dataset.last);selected=last.dataset.last;draw()
      days.querySelector('[aria-pressed="true"]').focus({preventScroll:true});cal.scrollIntoView({block:'center'})
    })
  }
  draw();cal.hidden=false
})()
