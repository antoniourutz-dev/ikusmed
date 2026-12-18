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
 if(data.length>10000000)throw Error('size')
 const pdf=await getDocument({data,verbosity:0,isEvalSupported:false,useSystemFonts:true}).promise
 const pages=[]
 const digest=createHash('sha256').update(data).digest('hex')
 const dual=['qx','seg1','ort2'].includes(id)
 const total=pdf.numPages
 if(!Number.isInteger(total)||total<1||total>100)throw Error('pages '+total)
 for(let n=1;n<=pdf.numPages;n++){
  let p
  try{p=await pdf.getPage(n)}catch(e){throw Error(n+'/'+total+' '+e.message)}
  const lines=[]
  for(const item of (await p.getTextContent()).items){
   if(!item.str?.trim())continue
   const x=item.transform[4],y=item.transform[5]
   if(dual&&x<p.view[2]/2-3)continue
   const row=lines.find(r=>Math.abs(r.y-y)<2)
   if(row)row.items.push({x,t:item.str})
   else lines.push({y,items:[{x,t:item.str}]})
  }
  pages.push(lines.sort((a,b)=>b.y-a.y).map(l=>l.items.sort((a,b)=>a.x-b.x).map(i=>i.t).join(' ').replace(/\s+/g,' ').trim()))
 }
 await pdf.destroy()
 const sections=[]
 const pageMode=/^pro-|^via/.test(id)
 let section
 for(const [i,lines] of pages.entries()){
  if(pageMode){
   if(id.startsWith('pro-')&&i===0)continue
   if(id.startsWith('via')&&[0,2,3].includes(i))continue
   section={n:i+1,p:i+1,lines:[]}
   sections.push(section)
  }
  for(const line of lines){
   if(/^(?:BOLET[IÍ]N OFICIAL|BOPV |EHAA |N\.º|N.º|\d{4}\/\d+ \(|\d+$|DEPARTAMENTO DE SALUD|DISPOSICIONES GENERALES|CAP[IÍ]TULO |Euskal Herriko Agintaritzaren)/i.test(line))continue
   if(!pageMode){
    const m=/^Art[ií]culo\s+(\d+)\s*[.º–-]/i.exec(line)
    if(m){
     section={n:+m[1],p:i+1,lines:[]}
     sections.push(section)
    }else if(/^(DISPOSICI[ÓO]N|ANEXO\b|Dado en|En Vitoria-Gasteiz)/.test(line))section=null
   }
   if(section) section.lines.push(line)
  }
 }
 const docs=sections.map(({n,p,lines})=>({n,p,text:lines.join('\n').replace(/([a-záéíóúñ])-\n([a-záéíóúñ])/g,'$1$2').replace(/\n(?!\d+[.)]|[a-z]\)|[A-Z]\.\d|[–•])/g,' ').trim()}))
 console.log('RESULT',id,total,docs.map(x=>x.n).join(','),docs[0]?.text.slice(0,105),docs.at(-1)?.text.slice(-65))
 if(!docs.length||docs.some((x,i)=>!pageMode&&x.n!==i+1||x.text.length<25))throw Error('incomplete')
 return {id,digest,pageMode,docs}
}
const queue=[...keys],library=[]
await Promise.all(Array.from({length:3},async()=>{while(queue.length){
 const id=queue.shift()
 try{library.push(await extract(id))}catch(e){console.log('FAIL',id,e.message)}
}}))
fs.writeFileSync('web/normas.json',JSON.stringify(library.sort((a,b)=>a.id.localeCompare(b.id))))
