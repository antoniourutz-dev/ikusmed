import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const sources=fs.readdirSync('web/data').flatMap(f=>JSON.parse(fs.readFileSync('web/data/'+f)).sources||[])
const keys=['seg1','qx','dx','cen1','cen7','cen9','cen10','va-decreto','ayu5','ort2','ayu1','via1','via2','pro-an1','pro-an2','far-list']
async function extract(id){
 const url=sources.find(s=>s.id===id).url
 const res=await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})
 if(!res.ok)throw Error('HTTP '+res.status)
 const data=new Uint8Array(await res.arrayBuffer())
 if(data.length>30000000)throw Error('size')
 if(!Buffer.from(data.slice(0,5)).equals(Buffer.from('%PDF-')))throw Error('format')
 return createHash('sha256').update(data).digest('hex')
}
const hashes={}
for(const id of keys)hashes[id]=await extract(id)
fs.writeFileSync('web/hashes.json',JSON.stringify(hashes))
