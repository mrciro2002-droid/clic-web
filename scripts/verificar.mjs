import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync,mkdtempSync,cpSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const pages=new Map(readdirSync('.').filter(f=>f.endsWith('.html')).map(f=>[f,readFileSync(f,'utf8')]))
// Comprobación sin red. Los enlaces temporales de importación pueden caducar.
const resources=new Set()
function asset(path){
  if(resources.has(path))return
  const data=readFileSync(path)
  const ext=path.split('.').pop().toLowerCase()
  const signature={png:'89504e470d0a1a0a',jpg:'ffd8ff',jpeg:'ffd8ff',webp:'52494646',pdf:'255044462d',woff:'774f4646'}[ext]
  if(signature){
    assert.equal(data.subarray(0,signature.length/2).toString('hex'),signature,'Contenido inválido en '+path)
    if(ext==='webp'){
      assert.equal(data.toString('ascii',8,12),'WEBP',path)
      assert.equal(data.readUInt32LE(4)+8,data.length,'WebP incompleto en '+path)
    }
    if(ext==='pdf')assert(data.subarray(-80).includes('%%EOF'),'PDF incompleto en '+path)
    if(ext==='woff')assert.equal(data.readUInt32BE(8),data.length,'Fuente incompleta en '+path)
  }
  resources.add(path)
}
for(const css of readdirSync('assets/css').filter(f=>f.endsWith('.css'))){
  const content=readFileSync(join('assets/css',css),'utf8')
  for(const [,file] of content.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)){
    if(!file.startsWith('data:'))asset(join('assets/css',file))
  }
}
let count=0
for(const [name,html] of pages){
  const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1])
  assert.equal(ids.length,new Set(ids).size,'Identificador repetido en '+name)
  assert.equal((html.match(/<h1\b/g)||[]).length,1,name)
  assert.doesNotMatch(html,/DesignPageV2|undefined|localhost|127\.0\.0\.1/i,name)
  for(const img of html.matchAll(/<img\b[^>]+>/g))assert.match(img[0],/ alt="/,name)
  for(const [,url] of html.matchAll(/(?:href|src|action)="([^"]*)"/g)){
    if(/^(https:|mailto:|tel:)/.test(url))continue
    const [path,fragment]=url.split('#')
    const target=path.split('?')[0]||name
    assert(existsSync(target),`${name} → ${url}`)
    if(target.startsWith('assets/'))asset(target)
    if(fragment)assert(pages.get(target)?.includes(`id="${fragment}"`),`${name} → ${url}`)
    count++
  }
}
const dir=mkdtempSync(join(tmpdir(),'clic-revision-'))
try{
  for(const d of ['data','scripts','assets'])cpSync(d,join(dir,d),{recursive:true})
  const build=()=>execFileSync(process.execPath,['scripts/construir.mjs'],{cwd:dir,stdio:'pipe'})
  build()
  for(const [f,html] of pages)assert.equal(readFileSync(join(dir,f),'utf8'),html,`Vuelve a generar ${f}`)
  const path=join(dir,'data/actividades/verificacion.json')
  const a={slug:'ejemplo-clic',titulo:'Visita de prueba',resumen:'Control de inscripción',visible:true,tipo:'Visita institucional',fecha:'2099-11-21',estado:'Abierta',cierre:'2099-11-19',enlace:'https://example.org/registro'}
  const write=()=>writeFileSync(path,JSON.stringify(a))
  write();build()
  for(const f of ['index','agenda','novedades','participa','actividad-ejemplo-clic'])assert(readFileSync(join(dir,f+'.html'),'utf8').includes(a.enlace),f)
  a.estado='Cupos agotados';write();build()
  assert(!readFileSync(join(dir,'index.html'),'utf8').includes(a.enlace))
  a.visible=false;write();build()
  assert(!existsSync(join(dir,'actividad-ejemplo-clic.html')))
  a.visible=true;a.estado='Abierta';a.enlace='https://example.org/DesignPageV2.aspx';write()
  assert.throws(build,/enlaces públicos HTTPS/)
  a.enlace='https://example.org';a.fecha='2099-02-31';write()
  assert.throws(build,/Fecha inválida/)
  a.visible=false;write();writeFileSync(join(dir,'data/contacto.json'),'{}')
  assert.throws(build,/Falta correo/)
  console.log(`${pages.size} páginas · ${count} referencias internas · ${resources.size} archivos locales verificados · prueba de altas, cierre, retirada y datos inválidos OK`)
}finally{rmSync(dir,{recursive:true,force:true})}
