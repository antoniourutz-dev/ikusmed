import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const sources=fs.readdirSync('web/data').flatMap(f=>JSON.parse(fs.readFileSync('web/data/'+f)).sources||[])
const keys=['seg1','qx','dx','cen1','cen7','cen9','cen10','va-decreto','ayu5','ort2','ayu1','via1','via2','pro-an1','pro-an2']
async function extract(id){
 const url=sources.find(s=>s.id===id).url
 const res=await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})
 if(!res.ok)throw Error('HTTP '+res.status)
 const data=new Uint8Array(await res.arrayBuffer())
 if(data.length>30000000)throw Error('size')
 const pdf=await getDocument({data,verbosity:0,isEvalSupported:false,useSystemFonts:true}).promise
 const pages=[]
 const digest=createHash('sha256').update(data).digest('hex')
 const dual=['qx','seg1','ort2'].includes(id)
 const total=pdf.numPages
 if(!Number.isInteger(total)||total<1||total>200)throw Error('pages '+total)
 for(let n=1;n<=pdf.numPages;n++){
  let p
  try{p=await pdf.getPage(n)}catch(e){console.log('CUT',id,n);break}
  const lines=[]
  for(const item of (await p.getTextContent()).items){
   if(!item.str?.trim())continue
   const x=item.transform[4],y=item.transform[5]
   if(dual&&x<p.view[2]/2-3)continue
   const row=lines.find(r=>Math.abs(r.y-y)<2)
   if(row)row.items.push({x,t:item.str})
   else lines.push({y,items:[{x,t:item.str}]})
  }
  pages.push(lines.sort((a,b)=>b.y-a.y).map(l=>[Math.round(l.y),...l.items.sort((a,b)=>a.x-b.x).flatMap(i=>[Math.round(i.x),i.t.trim()])]))
 }
 await pdf.destroy()
 console.log('Visados',digest,total)
 for(let i=0;i<pages.length;i+=25) fs.writeFileSync('web/vis'+i+'.json',JSON.stringify(pages.slice(i,i+25)))
}
await extract('far-list')
