'use strict'
// Runtime and build use the same release checks. Integrity is not clinical approval.
const visaKey=x=>JSON.stringify([x.term,x.page])
function visaAudit(manifest,far,criteria){
 const issues=[]
 const validText=v=>typeof v==='string'&&v.trim().length>0
 const digest=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
 if(!manifest||manifest.source!=='far-list'||!/^\d{4}-\d{2}-\d{2}$/.test(manifest.edition||'')||
    !/^\d{4}-\d{2}-\d{2}$/.test(manifest.sourceChecked||'')||!digest(manifest.pdfSha256)||!digest(manifest.indexSha256)||!digest(manifest.criteriaSha256)||
    !Number.isInteger(manifest.pages)||manifest.pages<1||!Number.isInteger(manifest.entries)||manifest.entries<1||
    !Number.isInteger(manifest.groups)||manifest.groups<manifest.entries||!manifest.url?.startsWith('https://www.euskadi.eus/'))
  return {ok:false,issues:['manifest']}
 const source=Array.isArray(far?.sources)?far.sources.find(s=>s?.id===manifest.source):null
 if(source?.url!==manifest.url||source?.title!==manifest.title)issues.push('source')
 if(criteria?.source!==manifest.source||criteria?.edition!==manifest.edition||criteria?.digest!==manifest.pdfSha256)issues.push('edition')
 const idx=Array.isArray(far?.index)?far.index.filter(x=>x?.source===manifest.source):[]
 const entries=Array.isArray(criteria?.entries)?criteria.entries:[]
 if(idx.length!==manifest.entries||entries.length!==manifest.entries)issues.push('count')
 const keys=new Set(),matches=new Map()
 const validIndex=x=>x&&validText(x.term)&&Number.isInteger(x.page)&&x.page>0&&x.page<=manifest.pages
 for(const x of idx){
  if(!validIndex(x)){issues.push('index-schema');continue}
  const k=visaKey(x)
  if(keys.has(k))issues.push('duplicate-index')
  keys.add(k)
 }
 let groups=0
 for(const x of entries){
  if(!validIndex(x)){issues.push('criteria-schema');continue}
  const k=visaKey(x)
  if(!keys.has(k))issues.push('orphan')
  if(matches.has(k))issues.push('duplicate-criteria')
  matches.set(k,x)
  if(!Array.isArray(x.groups)||!x.groups.length){issues.push('empty-groups');continue}
  for(const g of x.groups){
   groups++
   if(!g||!Number.isInteger(g.p)||!Number.isInteger(g.end)||g.p<1||g.end<g.p||g.end>manifest.pages||
      typeof g.code!=='string'||!Array.isArray(g.names)||!g.names.every(validText)||
      !Array.isArray(g.packs)||!g.packs.length||!g.packs.every(validText)||
      !Array.isArray(g.notes)||!g.notes.every(validText))issues.push('group-schema')
  }
 }
 if([...keys].some(k=>!matches.has(k)))issues.push('missing')
 if(groups!==manifest.groups)issues.push('group-count')
 const unique=[...new Set(issues)]
 return {ok:unique.length===0,issues:unique,index:idx.length,groups}
}
async function visaHash(value){
 const bytes=new TextEncoder().encode(JSON.stringify(value))
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
}
async function visaCheck(manifest,far,criteria){
 const result=visaAudit(manifest,far,criteria)
 if(!result.ok)return result
 try{
  const idx=far.index.filter(x=>x.source===manifest.source)
  const [a,b]=await Promise.all([visaHash(idx),visaHash(criteria)])
  if(a!==manifest.indexSha256||b!==manifest.criteriaSha256)return {...result,ok:false,issues:['hash']}
  return result
 }catch{return {...result,ok:false,issues:['hash-unavailable']}}
}
if(typeof module!=='undefined')module.exports={visaAudit,visaCheck,visaKey}
