import {readFileSync, existsSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=path=>JSON.parse(readFileSync(path,'utf8'))
function requireValue(condition,info){
  if(!condition)throw Error('Revisa el contenido de CLiC. '+info)
}
function fields(item,keys){
  for(const k of keys)requireValue(typeof item[k]==='string' && item[k].trim(),`Falta ${k} en ${item.titulo||item.nombre||'una ficha'}`)
}
function collection(dir){
  return readdirSync(`data/${dir}`).filter(f=>f.endsWith('.json')).sort().map(f=>read(`data/${dir}/${f}`))
    .filter(item=>item.visible===true).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'','es'))
}
function date(value){
  if(!value)return
  const dt=new Date(value+'T12:00Z')
  requireValue(/^\d{4}-\d\d-\d\d$/.test(value)&&!isNaN(dt)&&dt.toISOString().slice(0,10)===value,'Fecha inválida '+value)
}
function link(value){
  if(!value)return
  const u=new URL(value)
  requireValue(u.protocol==='https:' && !u.username && !u.password && !/designpage|\/edit(?:[/?#]|$)/i.test(value),'Utiliza enlaces públicos HTTPS de lectura o respuesta.')
}
function media(value,pdf=false){
  if(!value)return
  requireValue(/^assets\/img\/(?:subidas\/)?[\w.-]+$/i.test(value)&&(pdf?/\.pdf$/i:/\.(webp|jpe?g|png)$/i).test(value)&&existsSync(value),'Archivo no válido o inexistente '+value)
}
const CHILE=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago'})
const hoy=CHILE.format(new Date())
const portada=read('data/portada.json'),equipo=read('data/equipo.json'),contacto=read('data/contacto.json')
const postulacion=read('data/postulaciones.json'),{informes}=read('data/informes.json')
const actividades=collection('actividades'),noticias=collection('actualidad'),novedades=collection('novedades')
fields(contacto,['correo','telefono','whatsapp','linkedin','instagram','ubicacion'])
requireValue(/^[^@?\s]+@[^@?\s]+\.[^@?\s]+$/.test(contacto.correo)&&/^\d{8,15}$/.test(contacto.whatsapp)&&/^[+\d ()-]+$/.test(contacto.telefono),'Datos de contacto inválidos')
link(contacto.instagram);link(contacto.linkedin)
fields(portada,['titulo','enfasis','bajada','comunidad','presentacion','historia','mirada'])
requireValue(equipo.miembros.length>0,'Equipo vacío')
for(const m of equipo.miembros){
  fields(m,['nombre','cargo','iniciales']); link(m.linkedin);media(m.foto)
}
for(const i of informes){
  fields(i,['titulo','periodo','enlace','imagen']);link(i.enlace);media(i.imagen)
}
fields(postulacion,['titulo','resumen','estado']);link(postulacion.enlace);date(postulacion.cierre)
requireValue(['Disponible','Cerrada','Por confirmar'].includes(postulacion.estado),'Estado de postulación')
if(postulacion.estado==='Disponible')fields(postulacion,['enlace'])
for(const n of [...noticias,...novedades]){
  fields(n,['titulo','fecha','resumen','enlace',noticias.includes(n)?'fuente':'etiqueta']);date(n.fecha);link(n.enlace);media(n.imagen)
}
const slugs=new Set()
for(const a of actividades){
  fields(a,['slug','titulo','resumen','tipo','estado'])
  requireValue(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)&&!slugs.has(a.slug),'Identificador inválido o duplicado '+a.slug)
  slugs.add(a.slug)
  requireValue(['Realizada','Por confirmar','Abierta','Cerrada','Cupos agotados'].includes(a.estado),'Estado de '+a.titulo)
  date(a.fecha);date(a.cierre);link(a.publicacion);link(a.enlace);media(a.informe,true)
  requireValue(!a.hora||/^([01]\d|2[0-3]):[0-5]\d$/.test(a.hora),'Hora de '+a.titulo)
  if(a.estado!=='Realizada')fields(a,['fecha'])
  if(a.estado==='Abierta')fields(a,['enlace','cierre'])
  if(a.cierre)requireValue(a.cierre<=a.fecha,'Cierre posterior a la actividad '+a.titulo)
  for(const s of a.apartados||[])fields(s,['subtitulo','texto'])
  for(const f of a.fotos||[]){fields(f,['archivo','descripcion']);media(f.archivo)}
  a.url=`actividad-${a.slug}.html`
  a.pasada=a.estado==='Realizada'||a.fecha<hoy
  if(!a.pasada&&a.cierre&&a.cierre<hoy&&a.estado==='Abierta')a.estado='Cerrada'
}
const proximas=actividades.filter(a=>!a.pasada).reverse()
const archivo=actividades.filter(a=>a.pasada)
export {read,portada,equipo,contacto,noticias,novedades,actividades,informes,postulacion,archivo,proximas,hoy}
