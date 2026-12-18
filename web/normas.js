'use strict'
let volumes=[],passages=[]
const legalName=(m,n)=>({art:tr('Art. '+n,n+'. art.'),base:tr('Base '+n,n+'. oinarria'),via:tr('Instrucción '+n,n+'. jarraibidea'),pro:tr('Diagnóstico','Diagnostikoa')})[m]
function indexTexts(data){
 volumes=data
 passages=data.flatMap(v=>v.docs.map(d=>{
  const title=src[v.id].title
  const head=norm(title+' '+legalName(v.mode,d.n)+' '+(v.mode==='art'?'artículo '+d.n+' '+d.n+' artikulua':''))
  return {...d,id:v.id,mode:v.mode,title,head,body:norm(d.text)}
 }))
}
const searchWords=q=>norm(q).split(' ').filter(k=>k&&!['el','la','de','del','en','los','las','un','una','y','para','por','se','eta'].includes(k))
function findTexts(q,volume='',scope=''){
 const words=searchWords(q)
 if(!words.length||sensitive(q))return []
 const article=norm(q).match(/(?:^| )(?:articulo|art|base) (\d+)( bis)?(?: |$)/)
 const hits=[]
 for(const t of passages){
  if(volume&&volume!==t.id||scope&&!sources.find(s=>s.url===src[t.id].url)?.areas.includes(scope))continue
  if(article&&(t.n!==article[1]+(article[2]?'.bis':'')||t.mode!==(article[0].includes('base')?'base':'art')))continue
  const whole=t.head+' '+t.body
  if(!words.every(w=>whole.includes(w)))continue
  let score=words.reduce((sum,w)=>sum+(t.head.includes(w)?5:t.body.slice(0,100).includes(w)?3:1),0)
  if(whole.includes(norm(q)))score+=6
  hits.push({t,score})
 }
 return hits.sort((a,b)=>b.score-a.score).map(h=>h.t)
}
function markedText(s,q){
 const words=searchWords(q).filter(w=>w.length>=3)
 return s.split(/([\p{L}\p{N}]+)/u).map((w,i)=>i%2&&words.some(k=>norm(w).includes(k))?'<mark>'+esc(w)+'</mark>':esc(w)).join('')
}
function sectionRow(t,q=''){
 const words=searchWords(q).filter(w=>w.length>2&&!t.head.includes(w))
 const pos=words.length?t.text.search(new RegExp('[^ ]*'+words[0].replace(/[aeiou]/g,c=>'['+c+'áéíóú'['aeiou'.indexOf(c)]+']'),'i')):0
 const start=Math.max(0,pos-55)
 let snippet=t.text.slice(start,start+180)
 if(start)snippet='… '+snippet.replace(/^\S+\s/,'')
 if(t.text.length>start+180)snippet+='…'
 return btn('passage:'+t.id+'~'+t.n,'<small>'+esc(t.title)+'</small><strong>'+legalName(t.mode,t.n)+' · '+tr('p. ','or. ')+t.p+'</strong><span lang="'+(t.id==='via2'?'eu':'es')+'">'+markedText(snippet,q)+'</span>','lawrow')
}
function textMatches(q){
 if(norm(q).length<4||sensitive(q)||outside(q)||missingYear(q))return ''
 const hits=findTexts(q,'',area)
 if(!hits.length)return ''
 return heading(label('normas')+' · '+hits.length,btn('textsearch',tr('Ver resultados','Ikusi emaitzak'),'textbtn'))+'<div class="box">'+hits.slice(0,3).map(t=>sectionRow(t,q)).join('')+'</div>'
}
function textPage(){
 const opts=[['',tr('Todos los documentos','Dokumentu guztiak')],...volumes.map(v=>[v.id,src[v.id].title])]
 return '<div class="controls lawsearch">'+input('filter',tr('Buscar palabras, norma o artículo','Bilatu hitzak, araua edo artikulua'),filter)+select('kind',opts,kind)+'</div>'+protect()+'<div id="out">'+textResults()+'</div>'
}
function textResults(){
 if(sensitive(filter))return block()
 if(!volumes.length)return info(tr('No se pudo cargar la selección. Recarga la página.','Ezin izan da hautaketa kargatu. Kargatu berriro orria.'),true)
 if(!filter.trim()&&!kind)return '<p class="meta">'+tr('Selección de textos de Euskadi · 18/12/2026. Abre un documento o busca en su contenido.','Euskadiko testuen hautaketa · 2026/12/18. Ireki dokumentu bat edo bilatu edukian.')+'</p><div class="box">'+volumes.map(v=>btn('volume:'+v.id,'<small>'+esc(src[v.id].org)+' · '+(v.id==='via2'?'EU':'ES')+'</small><strong>'+esc(src[v.id].title)+'</strong><span>'+v.docs.length+tr(v.docs.length===1?' apartado disponible':' apartados disponibles',' atal eskuragarri')+' ›</span>','lawrow')).join('')+'</div>'
 const hits=filter.trim()?findTexts(filter,kind):passages.filter(t=>t.id===kind)
 return heading(hits.length+tr(hits.length===1?' resultado':' resultados',' emaitza'),btn('volume:',tr('Limpiar','Garbitu'),'textbtn'))+(hits.length?'<div class="box">'+hits.slice(0,limit).map(t=>sectionRow(t,filter)).join('')+'</div>'+more(hits.length):info(tr('Sin coincidencias en la selección. Prueba con menos palabras.','Ez dago emaitzarik hautaketan. Saiatu hitz gutxiagorekin.')))
}
function textIndex(id){
 const v=volumes.find(v=>src[v.id].url===src[id].url)
 if(!v)return ''
 return '<details class="guideRef"><summary>'+tr('Leer por apartados','Irakurri atalka')+' · '+v.docs.length+'</summary><div class="actions">'+v.docs.map(d=>btn('passage:'+v.id+'~'+d.n,legalName(v.mode,d.n),'mini')).join('')+'</div></details>'
}
function openPassage(key){
 const i=passages.findIndex(x=>x.id+'~'+x.n===key)
 if(i<0)return
 const t=passages[i],d=$('#reader'),q=page==='normas'?filter:term
 const next=(x,s)=>x?.id===t.id?btn('passage:'+x.id+'~'+x.n,s,'mini'):''
 const warning=tr('Extracción automática del documento citado. Puede contener errores de lectura. Comprueba la vigencia, las modificaciones y el original antes de aplicar el texto.','Aipatutako dokumentutik automatikoki ateratako testua. Irakurketa-akatsak egon daitezke. Egiaztatu indarraldia, aldaketak eta jatorrizkoa testua aplikatu aurretik.')
 const caveat=t.id==='ayu1'?tr('Convocatoria de 2026 cerrada. ','2026ko deialdia itxita. '):t.id==='ort2'?tr('Texto de 1997 sin consolidar. ','1997ko testu bateratu gabea. '):''
 d.innerHTML='<div class="dialogbar"><span>'+legalName(t.mode,t.n)+' · '+tr('Página ','Orrialdea ')+t.p+'</span>'+ib('endread','x',tr('Cerrar','Itxi'),22)+'</div><article><small>'+esc(src[t.id].org)+' · '+(t.id==='via2'?'EU':'ES')+' · 18/12/2026</small><h1 id="docTitle">'+esc(t.title)+'</h1>'+info(caveat+warning,true)+'<div class="actions">'+next(passages[i-1],tr('← Anterior','← Aurrekoa'))+btn('read:'+t.id+'~',tr('Índice y fichas','Aurkibidea eta fitxak'),'mini')+next(passages[i+1],tr('Siguiente →','Hurrengoa →'))+'</div><div class="lawtext" lang="'+(t.id==='via2'?'eu':'es')+'">'+t.text.split('\n').map(l=>'<p>'+markedText(l,q)+'</p>').join('')+'</div>'+originals(link(ext(t.id,'#page='+t.p),tr('Original · página ','Jatorrizkoa · orrialdea ')+t.p+' ↗','mini'))+'</article>'
 if(page==='normas')history.replaceState(null,'','#normas/'+t.id+'/'+t.n)
 if(!d.open)d.showModal()
 d.scrollTop=0
 d.querySelector('button').focus({preventScroll:true})
}

$('#reader').addEventListener('close',()=>{
 if(page==='normas'&&!$('#reader').open)history.replaceState(null,'','#normas'+(kind?'/'+kind:''))
})
