import fs from 'node:fs'
import path from 'node:path'
let assets={},acts={},cards=[],all=[],substances={}
function scan(dir){
 for(let f of fs.readdirSync(dir,{withFileTypes:true})){
 let name=path.join(dir,f.name)
 if(f.isDirectory()){scan(name);continue}
 let type={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.css':'text/css; charset=utf-8','.ttf':'font/ttf'}[path.extname(name)]
 if(!type)throw Error(name)
 let bytes=fs.readFileSync(name)
 assets[name.slice(3)]=[type,bytes.toString('base64')]
 if(name.endsWith('.json')){
 const data=JSON.parse(bytes);all.push(...(data.sources||[]));cards.push(...(data.cards||[]))
 }
 }
}
scan('web')
const catalog=JSON.parse(fs.readFileSync('web/data/far.json')).index
for(let [i,x] of catalog.entries())if(x.source==='far-list'&&/^[A-Z]{5,}$/.test(x.term)&&!['UROMUNE','UROVACCINE','URITAI','NEOVACCINE'].includes(x.term))substances[i]=x.term
const knownCodes=Object.create(null)
for(let d of JSON.parse(fs.readFileSync('web/data/presentaciones.json'))){
 const name=d.active.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 if(!Object.values(substances).includes(name))continue
 if(!/^\d{6}$/.test(d.cn))throw Error('CN')
 ;(knownCodes[name]??=[]).push(d.cn)
}
console.log('Principios del índice local con contraste en CIMA:',new Set(Object.values(substances)).size)
for(let s of all){
 const id=s.url.match(/www\.boe\.es\/buscar\/act\.php\?id=(BOE-A-\d+-\d+)/)?.[1]
 if(id)acts[s.id]={id,parts:[...new Set(cards.flatMap(c=>c.refs).filter(([k,t,h])=>k===s.id&&/^#a\d+(?:-\d+)?$/.test(h)).map(r=>r[2].slice(1)))]}
}
console.log('Referencias BOE:',new Set(Object.values(acts).map(x=>x.id)).size,'disposiciones,',new Set(Object.values(acts).flatMap(x=>x.parts.map(v=>x.id+v))).size,'artículos')
const service=fs.readFileSync('worker/service.mjs','utf8')+'\nconst knownCodes='+JSON.stringify(knownCodes)+';\nconst substances='+JSON.stringify(substances)+';\nconst acts='+JSON.stringify(acts)+';\n'
fs.writeFileSync('dist/server/index.mjs',service+'const assets={};\n')
fs.writeFileSync('dist/server/test.mjs',service+'const assets='+JSON.stringify(assets)+';\n')
