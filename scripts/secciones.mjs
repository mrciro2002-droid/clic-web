import {portada as p,equipo,contacto as c,noticias,novedades,actividades,informes,postulacion as post,archivo,proximas,hoy} from './datos.mjs'
import {esc as e,icon,ext,local,fecha,dateLabel,mail,wa,json} from './base.mjs'
const title=(s,target='',text='')=>`<div class="section-title"><h2>${s}</h2>${target?local(target,text):''}</div>`
const picture=(f,cls='',priority=false)=>`<img class="${cls}" src="${e(f.archivo)}" alt="${e(f.descripcion)}" loading="${priority?'eager':'lazy'}" decoding="async">`
const hero=`<section class="wrap hero" id="inicio">
<div class="copy"><p class="eyebrow">Cámara Universitaria de Libre Competencia de Chile</p>
<h1>${e(p.titulo)} <em>${e(p.enfasis)}</em></h1>
<p class="lead">${e(p.bajada)}</p>
<div class="row">${local('#novedades','Ver actividades','btn')}${local('#colabora','Quiero colaborar')}</div></div>
<img class="andes" width="1536" height="1024" fetchpriority="high" src="assets/img/santiago.webp" alt="Ilustración de Santiago de Chile al pie de la cordillera de los Andes.">
</section>`
const info=`<section class="band" id="proposito"><div class="wrap split">
  <h2>Quiénes somos</h2><div class="prose"><p class="large">${e(p.presentacion)}</p><p>${e(p.historia)}</p>${local('#equipo','Conoce al equipo')}</div></div></section>`
const iniciativas=[
  ['Visitas institucionales','Conocemos las oficinas de una organización y conversamos con sus equipos sobre cómo toman decisiones en su industria.','visita-global66','Visita a Global66'],
  ['Simulaciones','En el Market Stress Test, cada equipo asume un rol, evalúa información que va cambiando y defiende su respuesta ante una crisis corporativa.','market-stress-test-ii','Market Stress Test II'],
  ['Conversatorios','Women in Business abre un espacio de conversación en grupos pequeños sobre liderazgo y trayectoria profesional.','women-in-business-i','Women in Business I'],
  ['Talleres y encuentros','Trabajamos en preguntas prácticas con especialistas de distintas áreas, desde el uso de inteligencia artificial hasta el funcionamiento de los mercados.','mercado-libre','Taller en Mercado Libre'],
  ['Investigación y difusión','En nuestros informes estudiamos los cambios institucionales, políticos y económicos de Chile en distintos períodos.','informes','Biblioteca de informes']]
const pilares=[
 ['Libre competencia','Estudiamos qué permite entrar a un mercado y qué conductas limitan la posibilidad de competir.','visita-sqm'],
 ['Buenas prácticas corporativas','Examinamos cómo las organizaciones previenen riesgos, cuidan a sus clientes y responden cuando algo falla.','market-stress-test-ii'],
 ['Liderazgo joven','Creamos espacios para que jóvenes de distintas disciplinas propongan ideas, coordinen equipos y defiendan decisiones.','women-in-business']]
function example(slug,custom){
  const a=actividades.find(x=>x.slug===slug)
  if(slug==='informes')return local('informes.html',custom)
  if(!a)return local('archivo.html','Ver archivo')
  return `<a class="example" href="${a.url}">${a.fotos?.length?picture(a.fotos[0]):''}<span class="link">${e(custom||a.titulo)} ${icon('arrow')}</span></a>`
}
function fold([label,txt,slug,activity],i){
  return `<details class="fold" id="${activity?'iniciativa':'pilar'}-${i}"><summary><span>${e(label)}</span><span class="plus" aria-hidden="true"></span></summary><div><p>${e(txt)}</p>${example(slug,activity)}</div></details>`
}
const iniciativasHTML=`<section class="wrap band split" id="hacemos"><h2>Qué hacemos</h2><div>${iniciativas.map(fold).join('')}</div></section>`
const pilaresHTML=`<section class="tint" id="pilares"><div class="wrap band">${title('Nuestros pilares')}<div class="three">${pilares.map(fold).join('')}</div></div></section>`
const team=`<section class="wrap band" id="equipo"><div id="directiva">${title('Equipo'+(equipo.periodo?' · '+e(equipo.periodo):''),'participa.html#postulaciones','Postulaciones')}</div>
<div class="members">${equipo.miembros.map((m,i)=>`<article id="miembro-${i+1}">
  <div class="initials">${m.foto?picture({archivo:m.foto,descripcion:m.nombre}):e(m.iniciales)}</div><div><h3>${e(m.nombre)}</h3><p class="role">${e(m.cargo)}</p></div>
  <p>${e(m.funcion||'')}</p>${m.linkedin?ext(m.linkedin,'LinkedIn','social').replace('<a ',`<a aria-label="LinkedIn de ${e(m.nombre)}" `):''}</article>`).join('')}</div></section>`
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
const empty=`<p class="no-dates">Todavía no tenemos nuevas fechas confirmadas. ${ext(c.instagram,'Ver anuncios en Instagram')}</p>`
const agenda=`<section class="tint" id="agenda"><div class="wrap band">
${title('Próximas actividades','archivo.html','Ver archivo')}
<div class="calendar" hidden><div class="cal-nav">
<div class="cal-move"><button class="square" data-step="-1" aria-label="Anterior">${icon('prev')}</button><h3 aria-live="polite"></h3><button class="square" data-step="1" aria-label="Siguiente">${icon('next')}</button></div>
<div class="cal-view"><button data-mode="week" aria-pressed="true">Semana</button><button data-mode="month" aria-pressed="false">Mes</button><button data-step="0">Hoy</button></div></div>
<div class="days"></div><div class="day-list" aria-live="polite"></div></div>
<script type="application/json" id="agenda-data">${json(agendaItems)}</script>
<div class="future">${proximas.map(eventList).join('')}${proximas.length?`<div hidden>${empty}</div>`:empty}</div>
<div class="cal-more">${local('participa.html#inscripciones','Inscripciones')}${agendaItems.length?`<button class="link" data-last="${agendaItems[0].day}" hidden>Ir a la última fecha con actividad ${icon('arrow')}</button>`:''}</div>
</div></section>`
const newsList=[...novedades,...archivo.filter(a=>a.fecha)].sort((a,b)=>b.fecha.localeCompare(a.fecha))
const recientes=(full=false)=>`<section class="wrap band news" id="novedades">${title('Novedades CLiC',full?'archivo.html':'novedades.html',full?'Archivo de actividades':'Ver todas')}
${proximas.length?`<div class="highlights">${proximas.slice(0,full?undefined:2).map(eventList).join('')}</div>`:''}
<div class="three">${newsList.slice(0,full?undefined:3).map(tile).join('')}</div>
<div class="news-footer">${local('archivo.html','Archivo de actividades')}${local('novedades.html#actualidad','Actualidad en libre competencia')}</div></section>`
const actual=(full=false)=>`<section class="wrap band" id="actualidad">${title('Actualidad',full?'':'novedades.html#actualidad','Más noticias')}
${noticias.slice(0,full?undefined:3).map(n=>`<article class="story"><div class="meta">${dateLabel(n.fecha)}<span>${e(n.fuente)}</span></div><div><h3>${ext(n.enlace,n.titulo,'story-link')}</h3><p>${e(n.resumen)}</p></div></article>`).join('')}</section>`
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
