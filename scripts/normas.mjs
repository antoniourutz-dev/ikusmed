import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs'
const sources=fs.readdirSync('web/data').flatMap(f=>JSON.parse(fs.readFileSync('web/data/'+f)).sources||[])
const keys=['seg1','qx','dx','cen1','cen7','cen9','cen10','va-decreto','ayu5','ort2','ayu1','via1','via2','pro-an1','pro-an2','far-list']
async function extract(id){
 const url=sources.find(s=>s.id===id).url
 const res=await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})
 if(!res.ok)throw Error('HTTP '+res.status)
 const data=new Uint8Array(await res.arrayBuffer())
 if(data.length>30000000)throw Error('size')
 if(!Buffer.from(data.slice(0,5)).equals(Buffer.from('%PDF-')))throw Error('format')
 const pdf=await getDocument({data,verbosity:0,isEvalSupported:false,useSystemFonts:true}).promise
 const output=[]
 for(let n=9;n<=pdf.numPages;n++){
  let p=await pdf.getPage(n), lines=[]
  for(const item of (await p.getTextContent()).items){
   if(!item.str?.trim())continue
   const x=item.transform[4],y=item.transform[5]
   const row=lines.find(r=>Math.abs(r.y-y)<2)
   const part={x,t:item.str,w:item.width}
   if(row)row.items.push(part)
   else lines.push({y,items:[part]})
  }
  const ops=await p.getOperatorList()
  const bars=[]
  ops.fnArray.forEach((f,i)=>{
   if(f===OPS.constructPath&&ops.argsArray[i][2]){
    const [x,y,x1,y1]=ops.argsArray[i][2]
    if(x1-x>55&&y1-y<4)bars.push([x,y,x1].map(Math.round))
   }
  })
  const rows=lines.sort((a,b)=>b.y-a.y).map(l=>{
   const cells=[Math.round(l.y)]
   let prev=-1
   for(const i of l.items.sort((a,b)=>a.x-b.x)){
    if(prev<0||i.x-prev>0.95)cells.push(Math.round(i.x),i.t.trim())
    else cells[cells.length-1]+=i.t
    prev=i.x+i.w
   }
   return cells
  })
  output.push({rows,bars})
 }
 for(let i=0;i<100;i+=50)fs.writeFileSync('web/rows'+i+'.json',JSON.stringify(output.slice(i,i+50)))
}
await extract('far-list')
