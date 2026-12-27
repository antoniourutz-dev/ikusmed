const assert=require('node:assert/strict')
const files=['it','far','ort','ayu','cen','ges','viajes','derechos'].map(k=>require('./web/data/'+k+'.json'))
const cards=files.flatMap(x=>x.cards),sources=files.flatMap(x=>x.sources)
const {prepare,rank,sensitive,deadline,dateVal,keyDate,addMonths}=require('./web/core.js')
const src=Object.fromEntries(sources.map(x=>[x.id,x]))
assert.equal(sources.length,Object.keys(src).length)
assert.equal(cards.length,new Set(cards.map(x=>x.id)).size)
for(const s of sources)assert.equal(new URL(s.url).protocol,'https:')
for(let c of cards){
 assert(c.refs.length&&c.refs.every(([id,text,h])=>src[id]&&text&&(!h||h.startsWith('#'))),c.id)
 for(const v of [c,c.eu])assert(v.q&&v.a&&v.steps.length&&v.warn,c.id)
 assert(c.steps.length===c.eu.steps.length,c.id)
 prepare(c,src)
}
for(const c of cards)for(const v of [c,c.eu])assert.equal(rank(cards,v.q)[0]?.id,c.id)
const ix=files[1].index
assert(ix.every(v=>Number.isInteger(v.page)&&v.page>0&&src[v.source]))
assert.equal(ix.find(v=>v.term.startsWith('SEMAGLUTIDA')).page,15)
assert.equal(ix.find(v=>v.term.startsWith('503425')).page,14)
assert.equal(files[2].products.find(p=>p.code==='SRM 040A').max,258.15)
assert.equal(files[2].products.length,new Set(files[2].products.map(p=>p.code)).size)
assert.equal(keyDate(addMonths(dateVal('2024-02-29'),12)),'2025-02-28')
assert.equal(keyDate(deadline(dateVal('2026-03-31'),3,'gv')),'2026-04-08')
assert.equal(keyDate(deadline(dateVal('2026-12-24'),1,'custom',['2026-12-25'])),'2026-12-28')
for(const [start,count,end] of [
 ['2026-12-30',3,'2027-01-05'],['2026-12-31',3,'2027-01-07'],
 ['2027-03-24',1,'2027-03-30'],['2027-04-27',1,'2027-04-29'],
 ['2027-08-04',1,'2027-08-06'],['2027-10-06',1,'2027-10-08'],
 ['2027-12-03',2,'2027-12-09']
])assert.equal(keyDate(deadline(dateVal(start),count,'gv')),end)
assert.equal(deadline(dateVal('2027-12-31'),1,'gv'),null)
assert.equal(keyDate(deadline(dateVal('2026-12-30'),3,'days')),'2027-01-02')
assert.equal(keyDate(deadline(dateVal('2026-01-01'),364,'days')),'2026-12-31')
assert.equal(dateVal('2026-02-29'),NaN)
for(let q of ['DNI 00000000T','correo@example.invalid','Paciente: ejemplo','TIS 999999999','600 00 00 00','01/02/1990'])assert(sensitive(q))
for(let q of ['¿Qué tiempo hace en Irun?', '¿Qué tratamiento farmacológico debo pautar para una migraña?','Cuánto bitcoin compro','Copago 2027','convocatoria adherencia 2024','dosis de insulina','planetas del sistema solar','zzzxxyy'])assert(!rank(cards,q).length,q)
const bank=require('fs').readFileSync('preguntas.tsv','utf8').trim().split('\n')
let good=0,top3=0
for(let test of bank){const [id,q]=test.split('|'),r=rank(cards,q).map(c=>c.id)
if(r[0]===id)good++
else console.log(id,q,'->',r.slice(0,3).join(' '))
if(r.slice(0,3).includes(id))top3++}
console.log({fichas:cards.length,fuentes:new Set(sources.map(x=>x.url)).size,indice:ix.length,preguntas:bank.length,primera:good,primeras3:top3})
assert.equal(good,bank.length)
console.log('Comprobaciones locales superadas. Este banco de desarrollo no constituye validación clínica o jurídica.')
