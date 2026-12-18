import fs from 'node:fs'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const sources=fs.readdirSync('web/data').flatMap(f=>JSON.parse(fs.readFileSync('web/data/'+f)).sources||[])
const keys=['seg1','qx','dx','cen1','cen7','cen9','cen10','va-decreto','ayu5','ort2','ayu1','via1','via2','pro-an1','pro-an2']
async function extract(id){
 const url=sources.find(s=>s.id===id).url
 const res=await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})
 if(!res.ok)throw Error('HTTP '+res.status)
 const data=new Uint8Array(await res.arrayBuffer())
 if(data.length>10000000)throw Error('size')
 const pdf=await getDocument({data,verbosity:0,isEvalSupported:false,useSystemFonts:true}).promise
 const pages=[]
 for(let n=1;n<=pdf.numPages;n++){
  const p=await pdf.getPage(n), lines=[]
  for(const item of (await p.getTextContent()).items){
   if(!item.str?.trim())continue
   const x=item.transform[4],y=item.transform[5]
   const row=lines.find(r=>Math.abs(r.y-y)<2)
   if(row)row.items.push({x,t:item.str})
   else lines.push({y,items:[{x,t:item.str}]})
  }
  pages.push(lines.sort((a,b)=>b.y-a.y).map(l=>l.items.sort((a,b)=>a.x-b.x).map(i=>i.t).join(' ').replace(/\s+/g,' ').trim()))
 }
 await pdf.destroy()
 console.log('DOC',id,pages.length,pages.flat().filter(l=>/artículo \d+|artikulua/i.test(l)).slice(0,2),pages[1]?.slice(0,5),pages[1]?.slice(-3))
 return pages
}
const queue=[...keys]
await Promise.all(Array.from({length:4},async()=>{while(queue.length){
 const id=queue.shift()
 try{await extract(id)}catch(e){console.log('FAIL',id,e.message)}
}}))
