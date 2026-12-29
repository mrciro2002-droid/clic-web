import {contacto as c,hoy} from './datos.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex').slice(0,10)
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c')
const web='https://mrciro2002-droid.github.io/clic-web/'
const nombre='Cámara Universitaria de Libre Competencia de Chile'
const icon=name=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${
  {search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',up:'<path d="M5 19 19 5M6 5h13v13"/>',download:'<path d="M12 3v12m-6-6 6 6 6-6M4 16v5h16v-5"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',down:'<path d="m6 9 6 6 6-6"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>'}[name]
}</svg>`
const ext=(url,label,klass='link')=>`<a class="${klass}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('up')}</a>`
const local=(url,label,klass='link')=>`<a class="${klass}" href="${esc(url)}">${esc(label)} ${icon('arrow')}</a>`
const fecha=(v,short=false)=>!v?'':new Intl.DateTimeFormat('es-CL',{day:'numeric',month:short?'short':'long',year:'numeric',timeZone:'UTC'}).format(new Date(v+'T12:00Z'))
const dateLabel=(d,s=false)=>d?`<time datetime="${esc(d)}">${fecha(d,s)}</time>`:''
const mail=s=>`mailto:${esc(c.correo)}?subject=${encodeURIComponent('CLiC · '+s)}`
const wa='https://wa.me/'+c.whatsapp
const menu=[['#proposito','Quiénes somos'],['#hacemos','Qué hacemos'],['#pilares','Pilares'],['#equipo','Equipo'],['#novedades','Novedades'],['#agenda','Agenda'],['archivo.html','Archivo de actividades'],['informes.html','Informes'],['#actualidad','Actualidad'],['#unete','Participa'],['#contacto','Contacto']]
const styles=['styles','clic-polish'].map(f=>`<link rel="stylesheet" href="assets/css/${f}.css?v=${hash(`assets/css/${f}.css`)}">`).join('\n')
const scripts=()=>['indice','main','clic-polish'].map(f=>`<script defer src="assets/js/${f}.js?v=${hash(`assets/js/${f}.js`)}"></script>`).join('\n')
const org={ '@context':'https://schema.org','@type':'Organization', name:nombre,alternateName:'CLiC',logo:web+'assets/img/logo-oscuro.png',url:web,email:c.correo,telephone:c.telefono,sameAs:[c.instagram,c.linkedin]}
const homeTo=id=>id.startsWith('#')?'index.html'+id:id
function page(file,title,desc,main,current='',preview='assets/img/og-image.png'){
  const isHome=file==='index.html',to=id=>isHome?id:homeTo(id)
  const label=isHome?'CLiC · '+nombre:title+' · CLiC'
  const entry=(n,rename)=>{let [id,name]=menu[n];return `<a href="${to(id)}" ${current===id?'aria-current="page"':''}>${rename||name}</a>`}
  const search=`<a href="buscar.html" class="square search" data-search aria-label="Buscar en CLiC" title="Buscar en CLiC (/)">${icon('search')}</a>`
  const brand=`<a class="logo" href="${isHome?'#inicio':'index.html'}" aria-label="CLiC, inicio"><img src="assets/img/logo-oscuro.png" alt="CLiC" width="408" height="234"></a>`
  const directory=menu.map((x,i)=>entry(i)).join('\n')
  const html=`<!DOCTYPE html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(label)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${web+file}">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${esc(label)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${file.startsWith('actividad-')?'article':'website'}">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${web+file}">
<meta property="og:image" content="${web+esc(preview)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/Fraunces_400Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/Inter_400Regular.woff" as="font" type="font/woff" crossorigin>
${styles}
${isHome?`<script type="application/ld+json">${json(org)}</script>`:''}
${scripts()}
</head>
<body>
<a class="skip" href="#main">Ir al contenido</a>
<header class="mast">
 <div class="wrap mast-row">
 ${brand}
 <nav aria-label="Navegación principal" class="top">
  <details class="subnav"><summary>La Cámara ${icon('down')}</summary><div>${entry(0)}${entry(1)}${entry(2)}${entry(10)}</div></details>
  ${entry(4)}${entry(5)}${entry(6,'Archivo')}${entry(7)}${entry(3)}
 </nav>
 <div class="actions">${search}<a href="${to('#unete')}" class="btn join">Participa ${icon('up')}</a>
 <details id="mobile"><summary class="square" aria-label="Índice de secciones">${icon('menu')}${icon('close')}</summary>
 <nav aria-label="Índice de secciones"><a href="${to('#inicio')}">Inicio</a>${directory}</nav></details></div>
 </div><div class="line"></div>
</header>
<main id="main" tabindex="-1">${main}</main>
<footer><div class="wrap footer">
 <div><a href="index.html" aria-label="Volver al inicio"><img src="assets/img/logo-blanco.png" alt="CLiC" width="90" height="52"></a><p>${nombre}</p></div>
 <nav aria-label="Índice del sitio">${directory}<a href="buscar.html">Buscador</a></nav>
 <div class="channel"><strong>Contacto</strong><a href="mailto:${esc(c.correo)}">${esc(c.correo)}</a><a href="tel:${esc(c.telefono.replace(/[ ()-]/g,''))}">${esc(c.telefono)}</a>${ext(wa,'WhatsApp')}${ext(c.instagram,'Instagram')}${ext(c.linkedin,'LinkedIn')}</div>
</div><div class="wrap end"><span>© ${hoy.slice(0,4)} CLiC · ${esc(c.ubicacion)}</span><a href="#main">Volver arriba ↑</a></div></footer>
<dialog id="search-dialog" aria-label="Buscar en CLiC"><div class="dialog-head"><h2>Buscar en CLiC</h2><form method="dialog"><button class="square" aria-label="Cerrar búsqueda">${icon('close')}</button></form></div>${searchUI('rapida')}</dialog>
</body>
</html>
`
  writeFileSync(file,html.replace(/[ \t]+$/gm,''))
}
function searchUI(id){return `<div class="lookup"><form action="buscar.html" role="search"><label for="${id}" class="sr">Buscar en todo el sitio</label><input id="${id}" type="search" placeholder="Actividad, persona o tema" name="q" autocomplete="off"><button class="square" aria-label="Buscar">${icon('search')}</button></form><p class="count" role="status"></p><div class="results"></div></div>`}
export {esc,icon,ext,local,fecha,dateLabel,mail,wa,menu,json,page,searchUI,homeTo}
