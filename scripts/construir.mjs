import {writeFileSync,readFileSync,readdirSync,unlinkSync} from 'node:fs'
import {portada,equipo,actividades,archivo,informes,noticias,novedades} from './datos.mjs'
import {esc as e,icon,local,ext,dateLabel,fecha,page,searchUI,menu,homeTo,json} from './base.mjs'
import {title,picture,hero,info,iniciativas,iniciativasHTML,pilaresHTML,team,tile,action,pdfLink,agenda,recientes,actual,participa} from './secciones.mjs'
const entry=(url,label,section,body='')=>({url,label,section,body})
const entries=[
  ...menu.map(([u,n])=>entry(homeTo(u),n,'Sección',({'#proposito':portada.presentacion,'#pilares':'Liderazgo joven, libre competencia, buenas prácticas corporativas, compliance','#agenda':'Calendario próximas actividades semana mes','#equipo':'Directiva cargos','#contacto':'Correo teléfono WhatsApp redes sociales Instagram LinkedIn','#actualidad':'FNE noticias de competencia'}[u]||''))),
  entry('index.html#inscripciones','Inscripciones a actividades','Participa','cupos registro asistir'),
  entry('index.html#postulaciones','Postulaciones a CLiC','Participa','postular formulario unirme sumarme'),
  entry('index.html#colabora','Colaborar con la Cámara','Participa','instituciones alianzas proponer actividad'),
  ...iniciativas.map(([label,body],i)=>entry('index.html#iniciativa-'+i,label,'Iniciativa',body)),
  ...actividades.map(a=>entry(a.url,a.titulo,a.tipo,[a.claves,a.resumen,a.lugar,a.fecha,fecha(a.fecha),a.pregunta,a.informe?'informe reseña pdf':'',...(a.apartados||[]).map(x=>x.texto),...(a.fotos||[]).map(x=>x.descripcion)].join(' '))),
  ...equipo.miembros.map((m,i)=>entry('index.html#miembro-'+(i+1),m.nombre,'Equipo',m.cargo+' '+(m.funcion||''))),
  ...[...noticias,...novedades].map(n=>entry(n.enlace,n.titulo,n.fuente||n.etiqueta,n.resumen+' '+n.fecha+' '+(n.fuente?'FNE':'CLiC'))),
  ...informes.map((i,n)=>entry('informes.html#informe-'+n,i.titulo+' '+i.periodo,'Informe','Biblioteca investigación')),
  entry('informes.html#voces','Voces CLiC · Javier Erices','Publicación','Productividad inversión')
]
writeFileSync('assets/js/indice.js','// Generado por scripts/construir.mjs\nwindow.clicIndex='+json(entries)+';\n')
const banner=(titulo,txt='')=>`<div class="wrap intro"><a class="back" href="index.html">← Inicio</a><h1>${e(titulo)}</h1>${txt?`<p class="lead">${e(txt)}</p>`:''}</div>`
const describe=(f,t,m,body,cur)=>page(f+'.html',t,m,banner(t)+body,cur)
page('index.html','CLiC',portada.bajada,hero+recientes()+agenda+info+iniciativasHTML+pilaresHTML+team+actual()+participa)
describe('equipo','Equipo de CLiC','Directiva, responsabilidades y perfiles de la Cámara.',team+participa,'#equipo')
describe('quienes-somos','Conoce la Cámara',portada.presentacion,info+iniciativasHTML+pilaresHTML+team,'#proposito')
describe('pilares','Principios de CLiC','Libre competencia, buenas prácticas corporativas y liderazgo joven.',pilaresHTML+iniciativasHTML,'#pilares')
describe('novedades','Noticias y actividades','Encuentros y convocatorias de CLiC y noticias sobre libre competencia en Chile.',recientes(true)+actual(true),'#novedades')
describe('agenda','Agenda de CLiC','Calendario semanal y mensual con acceso a inscripciones.',agenda+recientes(),'#agenda')
describe('participa','Inscripciones y contacto','Inscripciones, postulación a la Cámara y propuestas de colaboración.',participa,'#unete')
const options=values=>Array.from(new Set(values)).map(v=>`<option value="${e(v)}">${v==='sf'?'Sin fecha':e(v)}</option>`).join('')
const filters=`<form class="filters" hidden><label>Buscar actividad<input type="search" id="filter" placeholder="Nombre, lugar o tema"></label>
<label>Tipo<select id="tipo"><option value="">Todos los tipos</option>${options(archivo.map(a=>a.tipo))}</select></label>
<label>Año<select id="year"><option value="">Todos los años</option>${options(archivo.map(a=>a.fecha?.slice(0,4)||'sf'))}</select></label>
<button type="reset" class="link">Limpiar filtros</button></form>`
page('archivo.html','Archivo de actividades','Reseñas, fotografías e informes de las visitas institucionales, talleres y simulaciones de CLiC.',
 banner('Archivo de actividades')+`<section class="wrap archive" id="archivo">${filters}<p class="count" role="status"></p><div class="three">
 ${archivo.map(tile).join('')}</div><p class="none" hidden>Prueba otro nombre o elimina los filtros para ver todas las actividades.</p></section>`,'archivo.html')
const reports=informes.map((x,i)=>`<article id="informe-${i}" class="report"><a href="${e(x.enlace)}" target="_blank" rel="noopener noreferrer">
  <img src="${e(x.imagen)}" width="720" height="1019" alt="Portada del informe ${e(x.periodo)}"><div><span class="eyebrow">Informe ejecutivo</span><h2>${e(x.periodo)}</h2><p>${e(x.titulo)}</p><span class="link">Leer informe ${icon('up')}</span></div></a></article>`).join('')
page('informes.html','Biblioteca de informes','Estudios de CLiC sobre Chile y reseñas públicas de nuestras actividades.',
 banner('Biblioteca de informes')+`<div class="wrap" id="informes"><div class="reports">${reports}</div>
 <section class="band">${title('Reseñas de actividades','archivo.html','Ver archivo')}${archivo.filter(a=>a.informe).map(a=>`<article class="report-line">${local(a.url,a.titulo)}${pdfLink(a,'Descargar PDF','link')}</article>`).join('')}</section>
 <section class="band voice" id="voces"><img src="assets/img/javier-erices-primer-informe.webp" width="141" height="199" alt="Javier Erices, publicación de Voces CLiC"><div><span class="eyebrow">Voces CLiC</span><h2>Javier Erices</h2><p>¿Qué papel tienen la productividad y la inversión en el desarrollo de Chile? Una reflexión a propósito del primer informe de la Cámara.</p>${informes.length?local('#informe-0','Ver informe'):''}</div></section></div>`,'informes.html')
page('buscar.html','Buscar en CLiC','Busca temas, personas, noticias y actividades de la Cámara.',banner('Buscar en CLiC')+`<div class="wrap search-page">${searchUI('buscar')}<noscript><p>Usa la búsqueda de tu navegador para recorrer este índice.</p>${entries.map(x=>`<p><a href="${e(x.url)}">${e(x.label)}</a> · ${e(x.section)}</p>`).join('')}</noscript></div>`)
for(const a of actividades){
 const meta=`<div class="meta"><span>${e(a.tipo)}</span>${dateLabel(a.fecha)}${a.hora?`<span>${e(a.hora)} h</span>`:''}${a.lugar?`<span>${e(a.lugar)}</span>`:''}</div>`
 const photos=a.fotos||[]
 const back=a.pasada?'<a href="archivo.html" class="back">← Archivo de actividades</a>':'<a href="agenda.html" class="back">← Próximas actividades</a>'
 const story=`<article data-clic-activity class="wrap detail">
 ${back}
 <div class="detail-top"><div>${meta}<h1>${e(a.titulo)}</h1><p class="lead">${e(a.resumen)}</p>${action(a)}
 <div class="row">${a.informe?pdfLink(a):''}${a.publicacion?ext(a.publicacion,'Ver publicación original'):''}</div></div>
 ${photos.length?`<figure class="${photos[0].archivo.startsWith('assets/img/subidas/')?'':'original'}">${picture(photos[0],'',true)}<figcaption>${e(photos[0].descripcion)}</figcaption></figure>`:''}</div>
 <div class="reading">${(a.apartados||[]).map(s=>`<section><h2>${e(s.subtitulo)}</h2><p>${e(s.texto)}</p></section>`).join('')}
 ${a.pregunta?`<aside><div class="eyebrow">Para conversar</div><p>${e(a.pregunta)}</p></aside>`:''}
 ${photos.length>1?`<div class="gallery">${photos.slice(1).map(f=>`<figure>${picture(f)}<figcaption>${e(f.descripcion)}</figcaption></figure>`).join('')}</div>`:''}
 </div><div class="row finish">${local('archivo.html','Más actividades')}${local('participa.html#inscripciones','Cómo participar')}<button class="link print" hidden>Imprimir ficha ${icon('download')}</button></div>
 </article>`
 page(a.url,a.titulo,a.resumen,story,a.pasada?'archivo.html':'#agenda',photos[0]?.archivo)
}
// Quitar solo fichas creadas por este generador que ya no son visibles.
for(const f of readdirSync('.')){
 if(/^actividad-[a-z0-9-]+\.html$/.test(f)&&!actividades.some(a=>a.url===f)&&readFileSync(f,'utf8').includes('data-clic-activity'))unlinkSync(f)
}
console.log(`CLiC · ${actividades.length} actividades · ${noticias.length} noticias de actualidad · ${entries.length} resultados en el índice`)
