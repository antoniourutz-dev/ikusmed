import assert from 'node:assert/strict'
import {readFileSync as file,readdirSync} from 'node:fs'
// Offline contract tests. No traffic to the official services.
const mod=await import('data:text/javascript;base64,'+file('dist/server/test.mjs').toString('base64'))
const worker=mod.default
const ask=(path,method='GET')=>worker.fetch(new Request('https://ikusmed.invalid'+path,{method}))
let requests=[],responder,lookups=0,files=0
global.fetch=async (url,options)=>{
 const u=new URL(url)
 assert.equal(u.protocol,'https:')
 assert(['www.euskadi.eus','www.osakidetza.euskadi.eus','www.boe.es','cima.aemps.es','www.sanidad.gob.es'].includes(u.hostname))
 assert.deepEqual(Object.keys(options.headers),u.hostname==='www.sanidad.gob.es'?['Accept','User-Agent','Accept-Language']:['Accept']);assert.equal(options.redirect,'manual')
 requests.push(u)
 return responder(u)
}
const html=s=>new Response(s,{headers:{'Content-Type':'text/html;charset=UTF-8'}})
async function get(path,code=200){
 lookups++
 const r=await ask('/api/'+path)
 assert.equal(r.status,code,path)
 const d=await r.json()
 assert(!d.value!==!d.error,path);if(code===200)assert.equal(d.ok,!!d.value,path)
 return d
}
async function assets(dir){
 for(let f of readdirSync(dir,{withFileTypes:true})){
 const name=dir+'/'+f.name
 if(f.isDirectory()){await assets(name);continue}
 const r=await ask(name.slice(3))
 assert.equal(r.status,200)
 assert.deepEqual(Buffer.from(await r.arrayBuffer()),file(name))
 files++
 }
}
await assets('web')
assert.match(await (await ask('/')).text(),/<title>IkusMed/)
assert.equal((await ask('/','HEAD')).body,null)
assert.equal((await ask('/desconocido')).status,404)
assert.equal((await ask('/api/cima/723346','POST')).status,405)
for(const route of ['cima/12345','bif/1234567','boe/otro','art/it1/a999999','gv/noticia','cima/723346?extra=1','active/999999/1','active/0/40'])await get(route,400)
assert.equal(requests.length,0)
responder=u=>Response.json({nregistro:'123',presentaciones:[{nombre:'A',cn:123450},{nombre:'B',cn:'123456',comerc:true,psum:false}],docs:[{tipo:1,url:'https://cima.aemps.es/ficticia'}]})
let [a,b]=await Promise.all([get('cima/123456'),get('cima/123456')])
assert.equal(requests.length,1);assert.equal(a.value.name,'B');assert.equal(a.value.market,true)
assert.equal(a.value.supply,false);assert.equal(a.checkedAt,b.checkedAt);assert((await get('cima/123456')).cached)
assert.equal((await get('cima/999999',200)).error,'format')
responder=u=>new Response(null,{status:404})
assert.equal((await get('bif/122222',200)).error,'missing')
responder=u=>{throw new Error('test')}
assert.equal((await get('bif/122222',200)).error,'network')
responder=u=>Response.redirect('https://example.invalid/',302)
assert.equal((await get('bif/122222',200)).error,'redirect')
responder=u=>new Response(null,{status:503})
assert.equal((await get('bif/122222',200)).error,'HTTP-503')
responder=u=>html('<p>Formato inesperado</p>')
for(const path of ['cima/123455','bif/123455','boe/it1','art/it1/a170','gv/med'])assert.equal((await get(path,200)).error,'format')
const table=([k,v])=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>'
responder=u=>html('Nomenclátor de DICIEMBRE - 2026<table>'+[['Código nacional','122222'],['Nombre presentación medicamento','Prueba'],['Situación de financiación','Condicionada'],['Condiciones financiación restringidas','Visado']].map(table).join('')+'<tr><td>Indicación</td><td>Resuelto</td><td>Condiciones</td></tr></table>')
let bif=(await get('bif/122222')).value
assert.equal(bif.restricted,'Visado');assert.equal(bif.indications[0][2],'Condiciones')
assert.equal((await get('bif/122223',200)).error,'format')
responder=u=>html('<response><data><metadatos><identificador>BOE-A-2015-11724</identificador><fecha_actualizacion>20261205T122333Z</fecha_actualizacion><estatus_derogacion>N</estatus_derogacion></metadatos></data></response>')
assert.equal((await get('boe/it1')).value.updated,'2026-12-05')
assert.equal((await get('boe/it2',200)).error,'format')
responder=u=>html('<bloque id="a170"><version fecha_publicacion="20110101"><p>A</p></version><version fecha_publicacion="20260303" fecha_vigencia="20260402"><p class="titulo">B</p></version></bloque>')
const art=(await get('art/it1/a170')).value.versions
assert.equal(art[0].effect,'20260402');assert.equal(art[0].text,'B')
assert.equal((await get('art/it1/a169',200)).error,'format')
for(let [k,label] of Object.entries({dva:'Voluntades anticipadas',med:'Visados',ins:'Inspección médica',aid:'Adherencia',calendar:'Días inhábiles'})){
 responder=u=>html('<h1>Euskadi '+label+'</h1><a href="/abc/visado.pdf">Documento</a><a href="/20260605-DVA-CAS.docx">DVA</a><a href="/Protesis-MS-2022-.pdf">MS</a>Fecha de última modificación: 30/11/2026')
 const gv=(await get('gv/'+k)).value
 assert.equal(gv.updated,'2026-11-30')
 assert.deepEqual(gv.edition,['20260605-DVA-CAS.docx','Protesis-MS-2022-.pdf','visado.pdf'])
}
responder=u=>html('<h1>Osakidetza Euskadi · Listas de espera</h1><a href="/docs/Listas-de-espera-a-29-de-noviembre-de-2026.pdf">PDF</a>Fecha de última modificación: 01/12/2026')
const wait=(await get('gv/wait')).value
assert.deepEqual(wait,{updated:'2026-12-01',edition:['Listas-de-espera-a-29-de-noviembre-de-2026.pdf']})
responder=u=>html('<bloque id="a1-6"><version fecha_publicacion="20181206"><p>Artículo 14</p></version></bloque>')
assert.equal((await get('art/lopd/a1-6')).value.versions[0].text,'Artículo 14')
await get('art/lopd/a14',400)
const ix=JSON.parse(file('web/data/far.json')).index.findIndex(x=>x.term==='SEMAGLUTIDA')
responder=u=>u.pathname.endsWith('maestras')?Response.json({resultados:[{nombre:'SEMAGLUTIDA',id:111}]}):Response.json({pagina:1,totalFilas:1,tamanioPagina:25,resultados:[{cn:123456,nombre:'Prueba',comerc:true,pactivos:'SEMAGLUTIDA'}]})
const matched=(await get('active/'+ix+'/1')).value
assert.equal(matched.list[0].cn,'123456')
assert.equal(requests.at(-2).searchParams.get('nombre'),'SEMAGLUTIDA')
assert.equal(requests.at(-1).searchParams.get('idpractiv1'),'111')
assert.equal((await get('active/'+ix+'/2',200)).error,'presentation')
responder=u=>Response.json(u.pathname.endsWith('maestras')?{resultados:[]}:u.pathname.endsWith('medicamentos')?{resultados:[{nregistro:'888',nombre:'Ejemplo',pactivos:'SEMAGLUTIDA'}],pagina:3}:{nregistro:'888',pactivos:'SEMAGLUTIDA',presentaciones:[{comerc:true,cn:111111,nombre:'Ejemplo'}]})
assert.equal((await get('active/'+ix+'/3')).value.registrations[0].code,'888')
assert.equal((await get('packs/'+ix+'/3/888')).value.list[0].cn,'111111')
await get('packs/'+ix+'/3/999',400)
console.log('Archivos comprobados:',files,'Consultas de prueba al servidor:',lookups,'Respuestas de terceros simuladas.')
responder=u=>u.pathname.startsWith('/eu/')?html('Nomenclátor de DICIEMBRE - 2026<table>'+[['Código nacional','123451'],['Nombre presentación medicamento','Prueba'],['Situación de financiación','Condicionada']].map(table).join('')+'</table>'):new Response(null,{status:520})
assert.equal((await get('bif/123451')).value.locale,'/eu')
const apix=JSON.parse(file('web/data/far.json')).index.findIndex(x=>x.term==='APIXABAN')
responder=u=>Response.json(u.pathname.endsWith('/medicamento')?{pactivos:'APIXABÁN',presentaciones:[{nombre:'A',comerc:true,cn:u.searchParams.get('cn')}]}:{resultados:[],pagina:1})
const sel=await get('active/'+apix+'/1')
assert(sel.value.limited)
assert(sel.value.list.length>0)
console.log('Respaldo de BIFIMED y comprobación por selección parcial correctos. Consultas totales:',lookups)

// Exercise the Vercel bridge using the same offline request double.
const {default:bridge}=await import('./api/consulta.mjs')
async function simulate(url,status,method='GET'){
 const response={setHeader(){},end(s){this.body=s}}
 await bridge({url,method},response)
 assert.equal(response.statusCode,status,url)
 if(method!=='HEAD')return JSON.parse(response.body)
}
responder=()=>html('<h1>Euskadi Inspección médica</h1>Fecha de última modificación: 09/12/2026')
assert.equal((await simulate('/api/consulta?ruta=gv%2Fins',200)).value.updated,'2026-12-09')
await simulate('/api/consulta?ruta=gv%2Fins',200,'HEAD')
await simulate('/api/consulta?ruta=gv%2Fins',405,'POST')
for(const part of ['','?ruta=foo','?ruta=gv/ins&extra=a','?ruta=gv/ins&ruta=gv/dva','?ruta=../','?ruta=gv/noexiste','?ruta=cima/1234567','?ruta=https://example.com'])await simulate('/api/consulta'+part,400)
console.log('Adaptador de Vercel comprobado')
