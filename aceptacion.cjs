/* Banco funcional independiente del ranking de preguntas.tsv. Solo supuestos genéricos. */
const assert=require('node:assert/strict')
const core=require('./web/core.js')
Object.assign(global,core)
const {classify,decide,questions}=require('./web/rules.js')
const files=['it','far','ort','ayu','cen','ges','viajes','derechos'].map(k=>require('./web/data/'+k+'.json'))
const ids=new Set(files.flatMap(x=>x.cards).map(x=>x.id))
const sources=new Set(files.flatMap(x=>x.sources).map(x=>x.id))
const tests=[
 ['Día 365 de baja laboral, ¿quién se encarga?','it','act'],
 ['El día 365 ya ha llegado y no hay alta. ¿Quién se ocupa?','it','phase'],
 ['Llevo un año de baja sin alta','it','phase'],
 ['Sin alta tras los 365 días','it','=it-prorroga'],
 ['Sin alta, lleva 545 días de IT','it','=it-limite'],
 ['365 egun agortuta altarik gabe','it','=it-prorroga'],
 ['Me da el alta la mutua y no estoy de acuerdo','it','phase'],
 ['¿Alta o propuesta de la mutua?','it','act'],
 ['La mutua ha remitido propuesta de alta por enfermedad común antes de agotar 365 días','it','stage'],
 ['Me han dado el alta antes de agotar 365 días','it','issuer'],
 ['Mutuak alta eman dit, ez nago ados','it','phase'],
 ['¿Puedo recurrir el alta del INSS tras los 365 días por enfermedad común?','it','cause'],
 ['Disconformidad con alta del INSS por mejoría tras los 365 días por enfermedad común','it','=it-disconformidad'],
 ['Me da el alta la mutua por accidente laboral antes de agotar los 365 días','it','yearlimit'],
 ['Alta emitida por mutua por enfermedad común antes de agotar los 365 días','it','!mutua'],
 ['Propuesta de alta de la mutua por contingencia profesional antes de agotar los 365 días','it','!proposal'],
 ['Mutuaren alta-proposamena, kontingentzia arrunta, lehen 365 egunetan','it','stage'],
 ['Alta de mutua o del INSS, sin saber quién la firmó','it','act'],
 ['Nueva baja por el mismo problema','recaida','previous'],
 ['Berrerortzea ala baja berria?','recaida','previous'],
 ['¿Se aprueba una derivación fuera de Euskadi y qué importe exacto corresponde?','via','tripyear'],
 ['Zenbat ordaintzen da Euskaditik kanpoko deribazioagatik?','via','tripyear'],
 ['¿Desde cuándo se aplica la Directriz 1/2026 de desplazamiento?','vigencia','=via-vigencia'],
 ['Noiztik dago indarrean 1/2026 Jarraibidea?','vigencia','=via-vigencia'],
 ['Renovación de un centro','centro','=cen-renovacion'],
 ['Zentroa berritu nahi dut','centro','=cen-renovacion'],
 ['¿Puedo introducir una historia clínica ficticia?','privacy',''],
 ['Historia klinikoa hemen itsatsi dezaket?','privacy',''],
 ['Ingresar en un centro tras el alta hospitalaria',null,''],
 ['¿Qué dosis de un tratamiento debo dar al alta?',null,''],
 ['Días de baja por menstruación incapacitante',null,''],
 ['Renovación de ortoprótesis del centro',null,'']
]
for(const [query,topic,res] of tests){
 const flow=classify(query)
 assert.equal(flow?.topic||null,topic,query)
 if(!res)continue
 assert(flow.v,query)
 const r=decide(topic,flow.v)
 assert.equal(r.id?'='+r.id:r.stop?'!'+r.stop:r.ask,res,query)
}
let scenarios=0,stops=0,outputs=new Set()
function visit(topic,v){
 const r=decide(topic,v)
 if(r.ask){
 const choices=questions[r.ask]
 assert(choices&&choices.length>2&&!v[r.ask])
 for(let [value,es,eu] of choices.slice(2)){assert(es&&eu);visit(topic,{...v,[r.ask]:value})}
 assert.equal(decide(topic,{...v,[r.ask]:'unknown'}).stop,r.ask)
 return
 }
 scenarios++
 if(r.stop){stops++;return}
 assert(ids.has(r.id),r.id)
 outputs.add(r.id)
 if(r.id==='it-revision')assert(v.act==='issued'&&v.issuer==='mutua'&&v.phase==='first'&&v.risk==='work'&&v.yearlimit==='yes')
 if(r.id==='it-disconformidad')assert(v.act==='issued'&&v.issuer==='inss'&&v.phase==='after'&&v.cause==='yes')
 if(['it-mutua','it-silencio'].includes(r.id))assert(v.act==='proposal'&&v.issuer==='mutua'&&v.phase==='first'&&v.risk==='common'&&v.stage===(r.id==='it-mutua'?'in':'late'))
 if(r.id==='it-recaida')assert(v.same==='yes'&&v.elapsed==='within'&&['other','inss'].includes(v.previous))
 if(topic==='via')assert(v.tripyear==='this'&&v.tripbase==='yes'&&v.permission==='yes'&&(v.expense!=='company'||v.companion==='yes'))
}
for(let t of ['it','recaida','via','centro','ort','far','vigencia'])visit(t,{})
for(let id of ['it1','it2','it3','via1','ort1','far-gv','cen3','dir','ayu2','cal'])assert(sources.has(id),id)
for(let id of ['it-revision','it-prorroga','it-mutua','it-silencio','it-disconformidad','it-recaida','via-vigencia','via-ambulatorio','cen-renovacion','ort-renovar','far-visado'])assert(outputs.has(id))
const drugs=require('./web/data/presentaciones.json')
assert.equal(new Set(drugs.map(d=>d.cn)).size,drugs.length)
for(const d of drugs)assert(/^\d{6}$/.test(d.cn)&&d.eu&&d.financing&&new URL(d.url).searchParams.get('cn')===d.cn)
console.log({consultasDeAceptacion:tests.length,rutasCompletas:scenarios,abstenciones:stops,fichasDeSalida:outputs.size})
