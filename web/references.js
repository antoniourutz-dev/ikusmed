'use strict'
// Keep the reader separate from the current card so closing it preserves scroll and inputs.
const isDocument=id=>/\.pdf(?:[?#]|$)/i.test(src[id].url)
const cleanTitle=t=>t.replace(/\s*· PDF$/i,'').replace(/PDF p(p?)\./g,'p$1.')
const storeSources={ort3:'Gipuzkoa',storesA:'Araba',storesB:'Bizkaia',storesAll:''}
const forms=['rei4','va-first','va-edit','va-update','va-copy']
function referenceLink(id,hash,html,cl){
 if(!isDocument(id))return link(ext(id,hash),html,cl)
 const pageNo=/^#page=(\d+)$/.exec(hash)?.[1]||''
 return btn('read:'+id+'~'+pageNo,html+'<span class="readHint">'+tr('Ver en IkusMed','Ikusi IkusMeden')+' ›</span>',cl+' documentLink')
}
function relatedGuides(id){
 const url=src[id].url
 return cards.filter(c=>c.refs.some(([key])=>src[key].url===url))
}
function documentBody(id,pageNo=''){
 const s=src[id],hash=pageNo?'#page='+pageNo:''
 const guides=relatedGuides(id).sort((a,b)=>Number(b.id===active)-Number(a.id===active))
 const table=({adaptEU:'adapt',adaptAlt:'adapt'})[id]||id
 const form=forms.includes(id)
 let body='',entries=''
 if(Object.hasOwn(storeSources,id)){
  const region=storeSources[id]
  const count=stores.filter(x=>!region||x.region===region).length
  body=btn('storelist:'+region,icon('search',18)+(region||'Euskadi')+' · '+count+tr(' establecimientos',' establezimendu'),'primary')
 }else if(Object.hasOwn(pdfGroups,table)||id==='baremo'){
  const group=id==='baremo'?'':table
  body=btn('shelf:'+group,icon('search',18)+(group?pdfName(group):tr('Consultar el catálogo actual','Kontsultatu egungo katalogoa')),'primary')
  if(pageNo&&id===table)entries=products.filter(p=>p.local.some(r=>r.doc===table&&r.pages.includes(+pageNo))).map(productLine).join('')
 }else if(['far-list','pro-list'].includes(id)){
  const dest=id.split('-')[0]
  body=btn('cat:'+dest,icon('search',18)+tr('Buscar en el catálogo','Bilatu katalogoan'),'primary')+(dest==='far'&&!visaState.ok?visaNotice():'')
  if(pageNo)entries=index.filter(x=>visaAvailable(x)&&x.source===id&&x.page===+pageNo).map(ixLink).join('')
 }else if(['ley16','ley40'].includes(id)){
  const law=s.url.match(/BOE-A-\d+-\d+/)[0]
  body=link('https://www.boe.es/buscar/act.php?id='+law,tr('Leer en la web del BOE','Irakurri BOEren webgunean')+' ↗','primary')
 }
 if(entries)body+=heading(tr('Entradas de la página ','Orrialdeko sarrerak · ')+pageNo)+'<div class="box">'+entries+'</div>'
 body+=textIndex(id)
 if(guides.length){
  body+=heading(tr('Consultas relacionadas','Lotutako kontsultak')+' · '+guides.length)
  body+=guides.map((c,i)=>{
   const v=txt(c),sections=c.refs.filter(([k])=>src[k].url===s.url).map(r=>r[1])
   return '<details class="guideRef" '+(!i?'open':'')+'><summary>'+esc(v.q)+'</summary><small>'+esc(sections.join(' · '))+'</small><p>'+esc(v.a)+'</p><ol>'+v.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>'+info(esc(v.warn),true)+'</details>'
  }).join('')
 }
 const original=link(ext(id,hash),icon('file',16)+(form?tr('Abrir impreso oficial','Ireki inprimaki ofiziala'):tr('Abrir original','Ireki jatorrizkoa'))+' · PDF ↗','mini')
 return '<div class="dialogbar"><span>'+icon('book',19)+tr('Consulta documental','Dokumentu kontsulta')+'</span>'+ib('endread','x',tr('Cerrar','Itxi'),22)+'</div><article><small>'+esc(s.org)+(pageNo?tr(' · Página ',' · Orrialdea ')+pageNo:'')+'</small><h1 id="docTitle">'+esc(cleanTitle(s.title))+'</h1><p class="meta">'+tr('Selección de IkusMed pendiente de validación. Comprueba la vigencia en la fuente oficial.','IkusMeden hautaketa balioztatu gabe dago. Egiaztatu indarraldia iturri ofizialean.')+'</p>'+body+(form?'<div class="actions">'+original+'</div>':originals(original))+'</article>'
}
function readDocument(key){
 const [id,p]=key.split('~'),d=$('#reader')
 if(!Object.hasOwn(src,id)||!isDocument(id)||!/^\d*$/.test(p))return
 d.innerHTML=documentBody(id,p)
 if(!d.open)d.showModal()
 d.scrollTop=0
}
