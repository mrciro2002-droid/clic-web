import {portada as p,equipo,contacto as c,noticias,novedades,actividades,informes,postulacion as post,archivo,proximas,hoy} from './datos.mjs'
import {esc as e,icon,ext,local,fecha,dateLabel,mail,wa,json} from './base.mjs'
const title=(s,target='',text='')=>`<div class="section-title"><h2>${s}</h2>${target?local(target,text):''}</div>`
const picture=(f,cls='',priority=false)=>`<img class="${cls}" src="${e(f.archivo)}" alt="${e(f.descripcion)}" loading="${priority?'eager':'lazy'}" decoding="async">`
const hero=`<section class="hero" id="inicio">
  <div class="wrap copy">
    <div class="hero-heading"><h1>${e(p.titulo)} <em>${e(p.enfasis)}</em>.</h1><img class="hero-heading__logo" src="assets/img/logo-oscuro.png" alt="Logotipo de CLiC" width="408" height="234" decoding="async"></div>
    <p class="lead">${e(p.bajada)}</p>
    <div class="row">${local('#novedades','Ver actividades','btn')}${local('#colabora','Quiero colaborar')}</div>
  </div>
</section>`
const info=`<section class="band" id="proposito"><div class="wrap">
  <h2 id="clic-about-title">${e(p.comunidad)}</h2>
  <p class="about-lead">${e(p.presentacion)}</p>
  <div class="about-text"><p>${e(p.historia)}</p><p>${e(p.mirada)}</p></div>
</div></section>`
const iniciativas=[
  ["Formación", "Charlas, talleres, seminarios y encuentros con profesionales y académicos para acercar conocimientos y experiencias reales.", "market-stress-test-ii", "Market Stress Test II"],
  ["Comunidad", "Una red interdisciplinaria donde jóvenes de distintas carreras comparten perspectivas y construyen proyectos.", "women-in-business", "Women in Business II"],
  ["Vinculación", "Visitas institucionales y encuentros con organizaciones que acercan a los jóvenes al funcionamiento de los mercados.", "visita-sqm", "Visita a SQM"],
  ["Difusión", "Informes, contenidos y conversaciones que hacen más accesible la libre competencia y las buenas prácticas corporativas.", "informes", "Informe ejecutivo de CLiC"]
]
const pilares=[
  ["Libre competencia", "Creemos en mercados abiertos, transparentes y competitivos. Comprender sus reglas es una herramienta para impulsar mejores decisiones y oportunidades.", "market-stress-test-ii", null, "Un mercado más justo comienza con jóvenes que se atreven a comprenderlo."],
  ["Buenas prácticas corporativas", "Creemos que la ética, el cumplimiento normativo y el buen gobierno no son requisitos accesorios: son la base de organizaciones responsables y sostenibles.", "women-in-business", null, "Hacer las cosas bien también es una forma de liderar."],
  ["Liderazgo joven", "Creemos en el potencial de los jóvenes para conectar ideas, aprender de experiencias reales y transformar conversaciones en iniciativas concretas.", "visita-global66", null, "El futuro de los mercados también se construye desde hoy."]
]
function example(slug,custom){
  const a=actividades.find(x=>x.slug===slug)
  if(slug==='informes'){
    const i=informes[0]
    if(!i)return local('informes.html','Biblioteca de informes')
    return `<a class="example" href="informes.html#informe-0">${picture({archivo:i.imagen,descripcion:'Portada del informe de CLiC'})}<span class="link">${e(custom)} · ${e(i.periodo)} ${icon('arrow')}</span></a>`
  }
  if(!a)return local('archivo.html','Ver archivo')
  return `<a class="example" href="${a.url}">${a.fotos?.length?picture(a.fotos[0]):''}<span class="link">${e(custom||a.titulo)} ${icon('arrow')}</span></a>`
}
function fold([label,txt,slug,activity,idea],i){
  const group=activity?'iniciativa':'pilar'
  return `<details class="fold" name="${group}" id="${group}-${i}"><summary><h3>${e(label)}</h3><span class="plus" aria-hidden="true"></span></summary><div><div><p>${e(txt)}</p>${idea?`<p class="vision">${e(idea)}</p>`:''}</div>${example(slug,activity)}</div></details>`
}
const iniciativasHTML=`<section class="band" id="hacemos"><div class="wrap"><h2 id="hacemos-title">Formación aplicada, comunidad y red profesional</h2><div class="folds">${iniciativas.map(fold).join('')}</div></div></section>`
const pilaresHTML=`<section class="tint" id="pilares"><div class="wrap band">${title('Tres claves que definen nuestro trabajo')}<div class="folds">${pilares.map(fold).join('')}</div></div></section>`
const team=`<section class="band tone" id="equipo"><div class="wrap"><div id="directiva">${title('Nuestro equipo'+(equipo.periodo?' · '+e(equipo.periodo):''),'participa.html#postulaciones','Postulaciones')}</div>
<p class="team-about">Un grupo multidisciplinario de jóvenes que impulsa la formación en libre competencia y buenas prácticas corporativas en Chile.</p>
<div class="members">${equipo.miembros.map((m,i)=>`<article id="miembro-${i+1}">
  <div class="initials">${m.linkedin?'<a class="member-photo-link" href="'+e(m.linkedin)+'" target="_blank" rel="noopener noreferrer" aria-label="Ver LinkedIn de '+e(m.nombre)+'">':''}${m.foto?picture({archivo:m.foto,descripcion:m.nombre}):e(m.iniciales)}${m.linkedin?'</a>':''}</div><div><h3>${e(m.nombre)}</h3><p class="role">${e(m.cargo)}</p></div>
  <p>${e(m.funcion||'')}</p>${m.linkedin?ext(m.linkedin,'LinkedIn','social').replace('<a ',`<a aria-label="LinkedIn de ${e(m.nombre)}" `):''}</article>`).join('')}</div></div></section>`
const state=a=>a.pasada?'Realizada':a.estado==='Abierta'?'Inscripción abierta':a.estado==='Cerrada'?'Inscripción cerrada':a.estado==='Por confirmar'?'Inscripción por confirmar':a.estado
function tile(a){
 const f=a.fotos?.[0]||(a.imagen?{archivo:a.imagen,descripcion:a.titulo}:null)
 const tag=a.tipo||a.etiqueta
 return `<article class="tile" data-kind="${e(tag)}" data-year="${e(a.fecha?.slice(0,4)||'sf')}">
 <a href="${e(a.url||a.enlace)}"${a.url?'':' target="_blank" rel="noopener noreferrer"'}>
 ${f?`<div class="frame${/women-in-business\.webp|market-stress-test-ii\.webp|visita-(sqm|global66)\.webp/.test(f.archivo)?'':' small'}">${picture(f)}</div>`:'<div class="frame small"><img src="assets/img/logo-oscuro.png" alt="" class="fallback"></div>'}
 <div class="meta"><span>${e(tag)}</span>${dateLabel(a.fecha,true)}</div>
 <h3>${e(a.titulo)} ${icon(a.url?'arrow':'up')}</h3>
 <p>${e(a.resumen)}</p></a>
 ${a.informe?pdfLink(a,'Reseña PDF','link'):''}</article>`
}
function pdfLink(a,t='Descargar reseña PDF',cls='btn'){return `<a class="${cls}" href="${e(a.informe)}" aria-label="${t} de ${e(a.titulo)}" download>${icon('download')} ${t}</a>`}
function action(a){
 if(a.pasada)return ''
 const cta=a.estado==='Abierta'?ext(a.enlace,'Inscribirme','btn'):`<a class="link" href="${mail('Consulta sobre '+a.titulo)}">Consultar por correo ${icon('up')}</a>`
 return `<div class="enroll"${a.cierre?` data-close="${a.cierre}"`:''}><strong>${state(a)}</strong> ${a.estado==='Abierta'?`<span>Hasta el ${fecha(a.cierre)}</span>`:''} ${cta}</div>`
}
const agendaItems=actividades.filter(a=>a.fecha).map(a=>({title:a.titulo,day:a.fecha,time:a.hora||'',url:a.url}))
const eventList=a=>`<article class="listing" data-day="${a.fecha}"><div class="meta">${dateLabel(a.fecha)} ${e(a.hora||'')}</div><h3>${local(a.url,a.titulo)}</h3>${action(a)}</article>`
const empty=`<p class="no-dates">Todavía no tenemos nuevas fechas confirmadas.</p>`
const agenda=`<section class="tint" id="agenda"><div class="wrap band">
${title('Próximas actividades','archivo.html','Ver archivo')}
<p class="agenda-intro">Revisa el calendario de CLiC y las ${ext(c.instagram,'próximas actividades en Instagram')}.</p>
<div class="calendar" hidden><div class="cal-nav">
<div class="cal-move"><button class="square" data-step="-1" aria-label="Anterior">${icon('prev')}</button><h3 aria-live="polite"></h3><button class="square" data-step="1" aria-label="Siguiente">${icon('next')}</button></div>
<div class="cal-view"><button data-mode="week" aria-pressed="true">Semana</button><button data-mode="month" aria-pressed="false">Mes</button><button data-step="0">Hoy</button></div></div>
<div class="days"></div><div class="day-list" aria-live="polite"></div></div>
<script type="application/json" id="agenda-data">${json(agendaItems)}</script>
<div class="future">${proximas.map(eventList).join('')}${proximas.length?`<div hidden>${empty}</div>`:''}</div>
<div class="cal-more">${local('participa.html#inscripciones','Inscripciones')}${agendaItems.length?`<button class="link" data-last="${agendaItems[0].day}" hidden>Ir a la última fecha con actividad ${icon('arrow')}</button>`:''}</div>
</div></section>`
const newsList=[...novedades,...archivo.filter(a=>a.fecha)].sort((a,b)=>b.fecha.localeCompare(a.fecha))
const recientes=(full=false)=>`<section class="band news" id="novedades"><div class="wrap">${title('Novedades CLiC',full?'archivo.html':'novedades.html',full?'Archivo de actividades':'Ver todas')}
${proximas.length?`<div class="highlights">${proximas.slice(0,full?undefined:2).map(eventList).join('')}</div>`:''}
<nav class="news-paths" aria-label="Enlaces de novedades">${local('archivo.html','Actividades')}${local('informes.html','Informes institucionales')}${local('participa.html#postulaciones','Convocatorias')}</nav>
<div class="three">${newsList.slice(0,full?undefined:3).map(tile).join('')}</div>
<div class="news-footer">${local('archivo.html','Archivo de actividades')}${local('novedades.html#actualidad','Actualidad en libre competencia')}</div></div></section>`
const actual=(full=false)=>`<section class="wrap band" id="actualidad">${title('Actualidad',full?'':'novedades.html#actualidad','Más noticias')}
<div class="current-grid"><img class="andes" width="1536" height="1024" loading="lazy" src="assets/img/santiago.webp" alt="Ilustración de Santiago de Chile al pie de la cordillera de los Andes."><div>
${noticias.slice(0,full?undefined:3).map(n=>`<article class="story"><div class="meta">${dateLabel(n.fecha)}<span>${e(n.fuente)}</span></div><div><h3>${ext(n.enlace,n.titulo,'story-link')}</h3><p>${e(n.resumen)}</p></div></article>`).join('')}</div></div></section>`
const openPost=post.estado==='Disponible'&&(!post.cierre||post.cierre>=hoy)
const participa=`<section class="participate" id="unete"><div class="wrap band">
 <h2>Participa en CLiC</h2><div class="participate-grid">
 <article id="inscripciones"><h3>Inscripciones</h3><p>Para asistir a una visita, taller o encuentro, revisa la ficha de la actividad que te interesa.</p>
 <div class="future">${proximas.map(eventList).join('')}${proximas.length?`<div hidden>${empty}</div>`:'<p>Las próximas fechas están por confirmar.</p>'}</div>
 ${local('agenda.html','Consultar agenda','btn')}</article>
 <article id="postulaciones"><h3>Postulaciones</h3><p>${e(post.resumen)}</p><div class="enroll" ${openPost&&post.cierre?`data-close="${post.cierre}"`:''}>${openPost?`${post.cierre?`<p>Hasta el ${fecha(post.cierre)}</p>`:''}${ext(post.enlace,post.titulo,'btn')}`:`<p>${post.estado==='Por confirmar'?'Próxima convocatoria por confirmar.':'Postulaciones cerradas.'}</p><a class="link" href="${mail('Próxima convocatoria')}">Consultar convocatoria</a>`}</div></article>
 <article id="contacto"><h3>Contacto</h3><p>Para consultas sobre cupos, actividades o la Cámara, escríbenos directamente.</p><a href="mailto:${e(c.correo)}">${e(c.correo)}</a>${ext(wa,'Escribir por WhatsApp','btn')}</article></div>
 <div id="colabora"><div><h3>Colabora con CLiC</h3><p>¿Representas a una empresa, un estudio o una universidad? Cuéntanos qué tema te gustaría abordar, el formato y las fechas posibles para organizar una visita, un taller o una simulación.</p></div>
 <a class="link" href="${mail('Propuesta de colaboración')}">Proponer una actividad ${icon('up')}</a></div>
 </div></section>`
export {title,picture,hero,info,iniciativas,iniciativasHTML,pilaresHTML,team,tile,action,pdfLink,agenda,recientes,actual,participa}
