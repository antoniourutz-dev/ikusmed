// Lookup keys are limited to public identifiers. Never send a search string or a request header upstream.
const serviceCache=new Map(), pending=new Map()
function flatten(value){
 return String(value??'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&#(x?[a-f0-9]+);/gi,(_,n)=>{let code=n.startsWith('x')?parseInt(n.slice(1),16):+n;return code>0&&code<1114112?String.fromCodePoint(code):' '}).replace(/&(nbsp|amp|lt|gt|quot|aacute|eacute|iacute|oacute|uacute|ntilde);/ig,(_,k)=>({nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',ntilde:'ñ'})[k.toLowerCase()]).replace(/\s+/gu,' ').trim()
}
const normLabel=s=>flatten(s).normalize('NFD').replace(/[\u0300-\u036f]/gu,'').toLowerCase().replace(/[:*]+$/g,'').trim()
const assertResult=x=>{if(!x)throw Error('format')}
function bifimed(html,cn){
 let rows=Object.create(null),indications=[]
 for(const r of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/ig)){
 const v=[...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]\s*>/ig)].map(m=>flatten(m[1]))
 if(v.length===3&&/^resuelto|^en (?:estudio|tramite)|^sin resolver|^pendiente/i.test(normLabel(v[1]))&&v[0]&&v[2]&&v[0].length+v[2].length<9500&&indications.length<15)indications.push(v)
 if(v.length>=2&&v[0].length<80&&v[1].length<650)rows[normLabel(v[0])]=v[1]
 }
 const read=p=>Object.entries(rows).find(([k])=>k.startsWith(p))?.[1]||''
 const edition=flatten(html).match(/nomencl[áa]tor\s+de\s+([a-záéíóú]+)\s*[-– ]+\s*(20\d\d)/i)
 const name=read('nombre presentacion'),status=read('situacion de financiacion')
 assertResult(edition&&read('codigo nacional')===cn&&name&&status)
 return {cn,name,indications,active:read('principio activo'),status,restricted:read('condiciones financiacion restringidas'),nomenclature:read('estado de nomenclator'),copay:read('aportacion usuario'),edition:edition[1]+' '+edition[2]}
}
async function finance(id){
 const path='/farmacia/medicamentos.do?cn='+id+'&metodo=verDetalle'
 const read=async locale=>{
 const html=await requestSource('https://www.sanidad.gob.es'+locale+path,'text/html')
 return {...bifimed(html,id),locale}
 }
 try{return await read('')}
 catch(e){
 if(!/^HTTP-5\d{2}$/.test(e.message))throw e
 return read('/eu')
 }
}
const ingredientNames=x=>x.pactivos||x.pActivos||x.principiosActivos?.map?.(p=>p.nombre).join(', ')||''
const isPage=(data,page)=>Number(data.pagina??data.numPagina??data.paginaActual??1)===page
async function byIngredient(name,page){
 const json=async path=>JSON.parse(await requestSource('https://cima.aemps.es/cima/rest/'+path,'application/json'))
 const valid=x=>normLabel(ingredientNames(x)).split(/[^a-z]+/).includes(normLabel(name))
 const mapped=x=>({cn:String(x.cn),name:x.nombre,active:ingredientNames(x)})
 const matches=x=>/^\d{6}$/.test(x.cn)&&x.nombre&&x.comerc===true&&valid(x)
 let reason='ingredient'
 try{
 const master=await json('maestras?maestra=1&nombre='+encodeURIComponent(name))
 const items=Array.isArray(master)?master:master.resultados
 const rows=items?.filter(x=>normLabel(x.nombre)===normLabel(name)&&/^\d{1,9}$/.test(x.id))
 if(rows?.length===1){
 reason='presentation'
 const response=await json('presentaciones?idpractiv1='+rows[0].id+'&comerc=1&pagina='+page)
 const {resultados,totalFilas,tamanioPagina}=response
 assertResult(Array.isArray(resultados)&&isPage(response,page))
 let list=resultados.filter(matches).map(mapped)
 if(list.length)return {name,page,list,more:page<20&&Number(totalFilas)>page*Number(tamanioPagina)}
 }
 }catch(e){
 if(!['format','missing'].includes(e.message)&&!(e instanceof SyntaxError))throw e
 }
 // A second official catalogue groups commercial presentations under their medicine.
 const data=await json('medicamentos?practiv1='+encodeURIComponent(name)+'&comerc=1&pagina='+page)
 if(!Array.isArray(data.resultados)||!isPage(data,page))throw Error(reason)
 const list=new Map(),registrations=[]
 for(const m of data.resultados){
 if((ingredientNames(m)&&!valid(m))||!m.nombre||!/^\d{1,16}$/.test(m.nregistro))continue
 const packs=m.presentaciones?.map(p=>({...p,pactivos:ingredientNames(m)})).filter(matches)||[]
 if(packs.length)for(const p of packs)list.set(p.cn,mapped(p))
 else registrations.push({code:String(m.nregistro),name:m.nombre,active:ingredientNames(m)})
 }
 if(!list.size&&!registrations.length&&data.resultados.length)throw Error(reason)
 return {name,page,list:[...list.values()],registrations,more:page<20&&Number(data.totalFilas)>page*Number(data.tamanioPagina)}
}
async function fromMedicine(id,page,reg){
 const results=await getPublic('/api/active/'+id+'/'+page)
 const selected=results.value.registrations?.find(x=>x.code===reg)
 if(!selected)throw Error('invalid')
 const x=JSON.parse(await requestSource('https://cima.aemps.es/cima/rest/medicamento?nregistro='+reg,'application/json'))
 assertResult(String(x.nregistro)===reg&&normLabel(ingredientNames(x)).split(/[^a-z]+/).includes(normLabel(substances[id])))
 const list=(x.presentaciones||[]).filter(p=>/^\d{6}$/.test(p.cn)&&p.nombre&&p.comerc===true).map(p=>({cn:String(p.cn),name:p.nombre,active:ingredientNames(x)}))
 if(!list.length)throw Error('presentation')
 return {name:substances[id],list}
}
function cima(raw,cn){
 let x=JSON.parse(raw),p=(x.presentaciones||[]).find(p=>String(p.cn)===cn)
 assertResult(p&&p.nombre)
 let url=(x.docs||[]).find(d=>+d.tipo===1)?.url
 if(!/^https:\/\/(?:cima\.aemps\.es|www\.ema\.europa\.eu|ema\.europa\.eu)\//i.test(url))url=null
 return {cn,name:p.nombre,active:x.pactivos||x.principiosActivos?.map(p=>p.nombre).join(', ')||'',registro:String(x.nregistro||''),market:typeof p.comerc==='boolean'?p.comerc:null,supply:typeof p.psum==='boolean'?p.psum:null,suspended:!!p.estado?.susp,revoked:!!p.estado?.rev,url}
}
function boe(raw,id){
 assertResult(raw.includes(id)&&/<(?:metadatos|data)[ >]/i.test(raw))
 const get=k=>flatten(raw.match(new RegExp('<'+k+'(?: [^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1])
 const rawDate=get('fecha_actualizacion').slice(0,8)
 assertResult(/^\d{8}$/.test(rawDate)&&get('identificador')===id)
 return {id,title:get('titulo'),updated:rawDate.slice(0,4)+'-'+rawDate.slice(4,6)+'-'+rawDate.slice(6),repealed:get('estatus_derogacion'),expired:get('vigencia_agotada'),annulled:get('estatus_anulacion')}
}
function block(raw,part){
 assertResult(raw.match(/<bloque\b[^>]*\bid="([^"]+)"/i)?.[1]===part)
 const versions=[...raw.matchAll(/<version\b([^>]*)>([\s\S]*?)<\/version>/gi)].map(m=>{
 const attrs=Object.fromEntries([...m[1].matchAll(/(\w+)\s*=\s*"([^"]+)"/g)].map(v=>[v[1],v[2]]))
 let d=attrs.fecha_publicacion||attrs.fecha_publicacion_norma||''
 const text=[...m[2].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(t=>flatten(t[1])).filter(Boolean).join('\n')
 return {date:d,effect:/^\d{8}$/.test(attrs.fecha_vigencia)?attrs.fecha_vigencia:'',text:text.slice(0,40000),cut:text.length>40000||/<(?:table|img)\b/i.test(m[2])}
 }).filter(v=>v.text&&/^\d{8}$/.test(v.date)).sort((a,b)=>b.date.localeCompare(a.date))
 assertResult(versions.length)
 return {versions:versions.slice(0,6)}
}
function basque(body,key){
 const text=flatten(body)
 const date=text.match(/(?:[úu]ltima modificaci[oó]n|actualizaci[oó]n)\s*:?\s*(\d{2}\/\d{2}\/20\d\d)/i)?.[1]
 assertResult((key==='wait'?/osakidetza/i:/euskadi/i).test(text)&&date&&({wait:/listas de espera/i,dva:/voluntades anticipadas/i,med:/visado/i,ins:/inspecci[oó]n m[eé]dica/i,aid:/copago|adherencia/i,calendar:/inh[áa]biles/i})[key].test(text))
 return {updated:date.split('/').reverse().join('-'),edition:[...new Set([...body.matchAll(/href\s*=\s*["']([^"'<>]+\.(?:pdf|docx))(?:[?#][^"']*)?["']/ig)].map(m=>m[1].split('/').pop()).filter(s=>/listas-de-espera|visado|dieteticos|directriz|establecimientos|protesis-m[is]|presoterapia|adaptacion-nuevo-catalogo|dva|modificacion-de-datos|adherencia/i.test(s)))].sort().slice(0,18)}
}
const pages={
 wait:'https://www.osakidetza.euskadi.eus/listas-de-espera/webosk00-oskcon/es/',
 dva:'https://www.euskadi.eus/informacion/voluntades-anticipadas-va/web01-a2inform/es/',
 med:'https://www.euskadi.eus/informacion/medicamentos-de-visado/web01-a2farma/es/',
 ins:'https://www.euskadi.eus/informacion/inspeccion-medica/web01-a2inform/es/',
 aid:'https://www.euskadi.eus/informacion/ayudas-para-la-adherencia-al-tratamiento-copago/web01-a2inform/es/',
 calendar:'https://www.euskadi.eus/gobierno-vasco/-/calendario-fecha-y-hora-oficial/'
}
async function requestSource(url,accept){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6800)
 try{
 let res
 const origin=new URL(url).origin
 const headers={Accept:accept}
 if(origin==='https://www.sanidad.gob.es'){
 headers['User-Agent']='IkusMed/2.0 (consulta documental de medicamentos)'
 headers['Accept-Language']='es-ES, es;q=0.9, eu;q=0.7'
 }
 for(let i=0;i<3;i++){
 try{res=await fetch(url,{headers,signal:ctrl.signal,redirect:'manual'})}
 catch(e){throw Error(ctrl.signal.aborted?'timeout':/redirect/i.test(e.message)?'redirect':/dns/i.test(e.message)?'dns':/certificate|tls|ssl/i.test(e.message)?'tls':'network')}
 if(![301,302,303,307,308].includes(res.status))break
 const loc=res.headers.get('Location')
 if(!loc||i===2)throw Error('redirect')
 let next=new URL(loc,url)
 if(next.origin!==origin||next.username||next.password)throw Error('redirect')
 url=next.href
 }
 if(!res.ok)throw Error(res.status===404?'missing':'HTTP-'+res.status)
 if(+res.headers.get('content-length')>4000000)throw Error('format')
 const bytes=await res.arrayBuffer().catch(()=>{throw Error('incomplete')})
 if(bytes.byteLength>4000000)throw Error('format')
 const head=res.headers.get('Content-Type')||''
 if(/iso-8859-1/i.test(head)){
 try{return new TextDecoder('iso-8859-1').decode(bytes)}
 catch{return Array.from(new Uint8Array(bytes),n=>String.fromCharCode(n)).join('')}
 }
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
 catch{return Array.from(new Uint8Array(bytes),n=>String.fromCharCode(n)).join('')}
 }finally{clearTimeout(timer)}
}
async function query(route){
 const [,api,kind,id,part,reg]=route.split('/')
 if(kind==='packs'&&route.split('/').length===6&&Object.hasOwn(substances,id)&&/^(?:[1-9]|1[0-9]|20)$/.test(part)&&/^\d{1,16}$/.test(reg))return fromMedicine(id,part,reg)
 if(api!=='api'||!id||route.split('/').length!==(kind==='art'||kind==='active'?5:4))throw Error('invalid')
 if(kind==='active'&&Object.hasOwn(substances,id)&&/^(?:[1-9]|1[0-9]|20)$/.test(part)){
 const name=substances[id]
 try{
 const result=await byIngredient(name,+part)
 if(part!=='1'||result.list.length||result.registrations?.length||!Object.hasOwn(knownCodes,name))return result
 }catch(e){if(part!=='1'||!['ingredient','presentation','format'].includes(e.message)||!Object.hasOwn(knownCodes,name))throw e}
 const found=await Promise.allSettled(knownCodes[name].map(cn=>getPublic('/api/cima/'+cn)))
 const list=found.filter(r=>r.status==='fulfilled').map(r=>r.value.value).filter(x=>x.market===true&&normLabel(x.active).split(/[^a-z]+/).includes(normLabel(name)))
 if(!list.length)throw Error('presentation')
 const updated=found.filter(r=>r.status==='fulfilled').map(r=>r.value.checkedAt).sort()[0]
 return {name,page:1,list,limited:true,updated}
 }
 if(kind==='cima'&&/^\d{6}$/.test(id))return cima(await requestSource('https://cima.aemps.es/cima/rest/medicamento?cn='+id,'application/json'),id)
 if(kind==='bif'&&/^\d{6}$/.test(id))return finance(id)
 if(kind==='gv'&&Object.hasOwn(pages,id))return basque(await requestSource(pages[id],'text/html'),id)
 if((kind==='boe'||kind==='art')&&Object.hasOwn(acts,id)){
 const name=acts[id].id,base='https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/'+name
 if(kind==='boe')return boe(await requestSource(base+'/metadatos','application/xml'),name)
 if(acts[id].parts.includes(part))return block(await requestSource(base+'/texto/bloque/'+part,'application/xml'),part)
 }
 throw Error('invalid')
}
async function getPublic(route){
 const found=serviceCache.get(route)
 if(found&&Date.now()-found.since<900000)return {...found.data,cached:true}
 if(pending.has(route))return pending.get(route)
 const fetcher=query(route).then(value=>{
 let data={ok:true,value,checkedAt:value.limited?value.updated:new Date().toISOString(),cached:false}
 if(serviceCache.size>=80)serviceCache.delete(serviceCache.keys().next().value)
 serviceCache.set(route,{data,since:Date.now()});return data
 }).finally(()=>pending.delete(route))
 pending.set(route,fetcher);return fetcher
}
const respond=(body,code=200)=>Response.json(body,{status:code,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
export default {async fetch(request){
 const {pathname,search}=new URL(request.url)
 if(!['GET','HEAD'].includes(request.method))return respond({error:'method'},405)
 if(pathname.startsWith('/api/')){
 if(search||pathname.length>100)return respond({error:'invalid'},400)
 try{return respond(await getPublic(pathname))}
 catch(e){
 const error=e instanceof SyntaxError?'format':['incomplete','ingredient','presentation','invalid','missing','format','timeout','network','dns','tls','redirect'].includes(e.message)||/^HTTP-[0-9]{3}$/.test(e.message)?e.message:e instanceof TypeError?'type':e instanceof RangeError?'size':'unavailable'
 return respond({ok:false,error,checkedAt:new Date().toISOString()},error==='invalid'?400:200)
 }
 }
 let item=assets[pathname==='/'?'/index.html':pathname]
 if(!item||!Array.isArray(item))return new Response('404',{status:404})
 const [mime,bytes]=item
 return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),{headers:{'content-type':mime,'Cache-Control':'private, no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}})
}}
