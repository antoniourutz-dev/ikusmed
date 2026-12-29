'use strict'
// A catalog entry has a stable public code or an index reference. Free-text searches never enter the URL.
let catalogItem='',visibility='',nutriGroup=''
const docChoices=()=>[['',tr('Todos','Guztiak')],...Object.keys(pdfGroups).map(k=>[k,pdfName(k)]),['sns','SNS']]
const inDoc=(p,k)=>!k||(k==='sns'?p.source==='ort1':p.local.some(r=>r.doc===k))
const variants=(p,k='')=>p.local.filter(r=>!k||r.doc===k).flatMap(r=>(r.variants||[r]).map(v=>({...v,doc:r.doc})))
const visaText=v=>v==='SI'?tr('Sí','Bai'):v==='NO'?tr('No','Ez'):tr('Sin precisar','Zehaztu gabe')
const levelName=n=>[null,tr('Actividad básica','Oinarrizko jarduera'),tr('Actividad media','Ertain mailako jarduera'),tr('Actividad alta','Jarduera handia')][n]
const renewalText=r=>r.renew==='age'?tr('Hasta 20 años · 24 meses. Desde 21 años · 36 meses','20 urte arte · 24 hilabete. 21 urtetik aurrera · 36 hilabete'):r.renew?eu?r.renew.toLowerCase().replace(/hasta (\d+) años/g,'$1 urtera arte').replace(/desde (\d+) años/g,' · $1 urtetik aurrera').replaceAll('meses','hilabete').replace('único','bakarra'):r.renew:r.doc==='linf'?tr('Plazo ambiguo','Epe anbiguoa'):tr('Sin precisar','Zehaztu gabe')
const checkRow=(r,p)=>r.check||r.visa==='NO'&&p.make==='MED'
const originals=html=>'<details class="original"><summary>'+tr('Trazabilidad y documentos originales','Trazabilitatea eta jatorrizko agiriak')+'</summary><div class="actions">'+html+'</div></details>'
const shelf=()=>'<div class="cat-shelf">'+docChoices().filter(([k])=>k!=='sns').map(([k,t])=>btn('shelf:'+k,'<strong>'+esc(t)+'</strong><span>'+products.filter(p=>inDoc(p,k)).length+tr(' códigos',' kode')+'</span>',page==='catalog'&&tab==='ort'&&kind===k?'chosen':'','aria-pressed="'+(page==='catalog'&&tab==='ort'&&kind===k)+'"')).join('')+'</div>'
const familyFilters=()=>select('family',[['',tr('Todas las familias','Familia guztiak')],...[...new Map(products.map(v=>v.family))].map(([es,e])=>[es,tr(es,e)]).sort((a,b)=>a[1].localeCompare(b[1]))],productFamily)+select('visaFilter',[['',tr('Visado vasco','Euskadiko bisatua')],['SI',tr('Con visado','Bisatuarekin')],['NO',tr('Sin visado según tabla','Taulan bisaturik ez')],['?',tr('Por confirmar','Egiaztatzeko')]],visibility)
function catalogHeader(){
 const ort=tab==='ort'
 const prompt=ort?tr('Código actual, anterior o producto','Oraingo kodea, aurrekoa edo produktua'):tab==='pro'?tr('Código, producto o empresa','Kodea, produktua edo enpresa'):tr('Fármaco, marca, ATC o requisito','Botika, marka, ATC edo baldintza')
 const filters=ort?familyFilters():tab==='pro'?select('nutri',[['',tr('Todos los grupos','Talde guztiak')],...[...new Set(index.map(x=>x.group).filter(Boolean))].sort().map(g=>[g,g])],nutriGroup):''
 return (ort?'<div class="actions noprint">'+btn('ow:start',tr('Circuito de ortoprótesis: comparar códigos y documentación','Ortoprotesien ibilbidea: kodeak eta agiriak alderatu'),'primary')+'</div>'+shelf():'')+(tab==='far'?'<div class="actions noprint">'+btn('visa:start',tr('Comprobar visado por presentación','Egiaztatu bisatua aurkezpenaren arabera'),'mini')+'</div>':'')+'<div class="controls cat-filters">'+input('filter',prompt,filter)+filters+'</div>'
}
function restoreCatalog(o){
 catalogItem=o.entry||'';visibility=o.visa||'';nutriGroup=o.nutri||''
 if(page==='catalog'&&tab==='ort'&&Object.hasOwn(pdfGroups,o.entry)){kind=o.entry;catalogItem=''}
}
function openEntry(entry,dest){
 if(page==='catalog'&&!catalogItem)catalogMemory={tab,kind,family:productFamily,filter,limit,visa:visibility,nutri:nutriGroup,offset:window.scrollY}
 else if(page!=='catalog')catalogMemory=null
 go('catalog',{tab:dest,entry,kind:dest==='ort'&&page==='catalog'?kind:''})
}
function catalogAction(a,b){
 if(a==='shelf')return go('catalog',{tab:'ort',kind:b})
 if(a==='product')return openEntry(b.replace(' ',''),'ort')
 if(a==='ix'){
  const x=index[+b]
  if(!x||!visaAvailable(x))return
  const key=x.source==='far-list'?'ref-'+visaManifest.indexSha256.slice(0,12)+'-'+index.filter(v=>v.source==='far-list').indexOf(x):'ref-'+b
  return openEntry(key,x.source==='far-list'?'far':'pro')
 }
 if(a==='life')return go('calc',{tab:'ort',product:b})
 if(a==='backcatalog'){
  const opt=catalogMemory?.tab===tab?catalogMemory:{tab,kind}
  go('catalog',opt)
  if(opt.offset)scrollTo(0,opt.offset)
 }
}
const goBack=()=>btn('backcatalog',tr('← Volver al catálogo','← Itzuli katalogora'),'mini')
function catalogEntry(){
 const v=products.find(p=>p.codePart===norm(catalogItem))
 if(tab==='far'&&!visaState.ok)return goBack()+visaNotice()
 let x=null
 if(tab==='far'){
  const sealed=catalogItem.match(/^ref-([a-f0-9]{12})-(\d+)$/)
  const legacy=catalogItem.match(/^ref-(\d+)$/)
  const refs=index.filter(v=>v.source==='far-list')
  if(sealed&&sealed[1]===visaManifest.indexSha256.slice(0,12))x=refs[+sealed[2]]
  else if(legacy&&visaManifest.indexSha256==='ff6de615309441316a5d10f77d12e5a31ccc67865979817961490d76dc5ead4a')x=refs[+legacy[1]]
  else if(sealed||legacy)return goBack()+info(tr('Este enlace pertenece a otra edición del catálogo. Vuelve a buscar el medicamento en la edición actual.','Esteka hau katalogoaren beste edizio batekoa da. Bilatu berriro sendagaia egungo edizioan.'),true)
 }else if(/^ref-\d+$/.test(catalogItem))x=index[+catalogItem.slice(4)]
 if(tab==='ort'&&v)return productDetail(v,NaN)
 if(x&&x.source===tab+'-list')return itemDetails(x)
 return goBack()+noResult()
}
function docGuide(k){
 const common=tr('La renovación exige una nueva prescripción y justificación clínica. En crecimiento puede valorarse un plazo menor.','Berritzeko preskripzio berria eta justifikazio klinikoa behar dira. Hazkundean epe laburragoa azter daiteke.')
 if(k==='mi'||k==='ms')return common+' '+tr('Prescripción por Rehabilitación. Los productos a medida requieren visado previo. Se excluyen elementos deportivos y no se añaden recambios a una prótesis completa.','Errehabilitazioak aginduta. Neurrirako produktuek aurretiko bisatua behar dute. Kirolerako osagaiak kanpo geratzen dira eta ordezkoak ez zaizkio protesi osoari gehitzen.')
 if(k==='linf')return common+' '+tr('Linfedemas, quemaduras y queloides. Verifica la especialidad indicada. Para tejido plano prescrito a medida la hoja contempla un incremento del 15 % sobre el tejido circular. Las columnas de renovación no permiten asignar un plazo único con seguridad.','Linfedemak, erredurak eta keloideak. Egiaztatu espezialitatea. Neurriko ehun lauari % 15eko igoera dagokio ehun zirkularrarekiko. Berritze epea ezin da ziurtasunez zehaztu.')
 return common+' '+tr('El importe máximo de financiación (IMF) es una referencia. Confirma la indicación, la oferta y las exenciones antes de resolver.','Gehieneko finantzaketa zenbatekoa (IMF) erreferentzia da. Egiaztatu indikazioa, eskaintza eta salbuespenak ebatzi aurretik.')
}
function resultHead(n){
 const reset=filter||productFamily||visibility||nutriGroup
 return heading(n+' '+(tab==='ort'?tr(n===1?'código':'códigos','kode'):tr(n===1?'entrada':'entradas','sarrera')),reset?btn(tab==='ort'?'shelf:'+kind:'cat:'+tab,tr('Limpiar filtros','Garbitu iragazkiak'),'textbtn'):'')
}
const emptyCatalog=()=>info(tr('Sin coincidencias en esta selección. Revisa los filtros. La ausencia de una entrada no determina la cobertura.','Ez dago emaitzarik hautaketa honetan. Egiaztatu iragazkiak. Emaitzarik ezak ez du estaldura zehazten.'))
function ortCatalog(){
 if(sensitive(filter))return block()
 const q=norm(filter).replace(/^codigo (antiguo )?/,'')
 const words=q.split(' ').filter(w=>!['de','del','la','y','para','las','el','con','los'].includes(w)).map(w=>({'sillas':'silla','audifonos':'audifono','andadores':'andador','muletas':'muleta','medias':'media','guantes':'guante'}[w]||w))
 const eligible=p=>!visibility||variants(p,kind).some(r=>(checkRow(r,p)||!r.visa?'?':r.visa)===visibility)||visibility==='?'&&!variants(p,kind).length
 let list=products.filter(v=>inDoc(v,kind)&&(!productFamily||v.family[0]===productFamily)&&eligible(v)&&(!q||ortMatch(v,q,words)))
 if(q)list=exactFirst(list,ortExact,q)
 return resultHead(list.length)+(list.length?'<div class="box code-table"><div class="code-head"><b>'+tr('Tipo y código anterior','Mota eta aurreko kodea')+'</b><b>'+tr('Visado','Bisatua')+'</b><b>'+tr('Máx. público vasco','Euskal gehienekoa')+'</b><b>IMF · SNS</b></div>'+list.slice(0,limit).map(v=>codeRow(v,kind)).join('')+'</div>'+more(list.length):emptyCatalog())+
 '<p class="meta">'+tr('Edición de consulta · 18/12/2026. 833 tipos SNS y 7 códigos de reparación. Las cantidades corresponden a tablas diferentes. Abre la ficha para comprobar cada variante.','Kontsulta · 2026/12/18. 833 OSN mota eta 7 konponketa kode. Zenbatekoak taula desberdinetakoak dira. Ireki fitxa aldaerak ikusteko.')+'</p>'+
 '<div class="actions">'+quickCard('ort-catalogo',tr('Cómo leer los importes','Zenbatekoak ulertu'))+btn('storetown:',tr('Establecimientos','Establezimenduak'),'mini')+btn('contact:ortoprotesis',icon('tel',16)+tr('Contactos','Kontaktuak'),'mini')+'</div>'+heading(tr('Criterios de revisión','Egiaztapen irizpideak'))+info(docGuide(kind))+rows(['ort-linf','ort-miembros','ort-ec','ort-renovar','ort-convenio'].map(id=>byId[id]))+controlLine('gv/ins')+originals(['adapt','linf','mi','ms','adaptEU','ort1'].map(k=>sourceBtn(k)).join(''))
}
function codeRow(v,k){
 const rr=variants(v,k),vv=[...new Set(rr.map(r=>checkRow(r,v)?'':r.visa))]
 const old=[...new Set(rr.map(r=>r.old).filter(Boolean))].join(' / ')
 const check=rr.some(r=>checkRow(r,v))
 const amount=check?tr('Revisar','Egiaztatu'):rr.length>1?tr('Ver variantes','Aldaerak'):rr[0]?.amounts?.length?cur(rr[0].amounts[2]):rr[0]?.sp?'S/P':'—'
 return btn('product:'+v.code,'<span><b>'+v.code+'</b> '+esc(pname(v))+'<small>'+esc(tr(...v.family))+(old?' · '+tr('Ant. ','Aurr. ')+esc(old):'')+(filter&&ortExact(v,filter)?' · '+(v.codePart===norm(filter).replace(/^codigo (antiguo )?/,'').replaceAll(' ','')?tr('Código actual exacto','Egungo kode zehatza'):tr('Referencia anterior · sin equivalencia confirmada','Aurreko erreferentzia · baliokidetasuna baieztatu gabe')):'')+'</small></span><span><em>'+tr('Visado','Bisatua')+' </em>'+(!rr.length?'—':vv.length===1?visaText(vv[0]):tr('Variable','Aldakorra'))+'</span><span><em>'+tr('Máx. público','Gehienekoa')+' </em>'+amount+'</span><span><em>SNS </em>'+(v.source==='ort1'?ceiling(v):'—')+'</span>','code-row')
}
function variantNotes(r){
 if(r.doc==='adapt')return notePanel(r)
 const labels={
  13:tr('Admite suplementos. Comprueba los componentes autorizables y el control especial.','Gehigarriak onartzen dira. Egiaztatu osagaiak eta kontrol berezia.'),
  14:tr('Protocolo específico. Se descuenta el IMF de la pieza equivalente incluida en la prótesis completa.','Protokolo espezifikoa. Protesi osoan sartutako pieza baliokidearen IMF kendu behar da.'),
  17:tr('Solo Cirugía Vascular.','Kirurgia Baskularra soilik.'),
  18:tr('Solo Grandes Quemados o Cirugía Plástica.','Erredura Handiak edo Kirurgia Plastikoa soilik.'),
  19:tr('Rehabilitación con informe específico.','Errehabilitazioa txosten espezifikoarekin.')
 }
 const notes=r.notes?.split(/, */).filter(Boolean)||[]
 return (r.noExtra?info(tr('Esta configuración no admite suplementos.','Konfigurazio honek ez du gehigarririk onartzen.')):'')+(notes.length?info(notes.map(n=>'<b>'+esc(n)+' · </b>'+(labels[n]||tr('Sin explicación en las observaciones de esta hoja. Confirmar con Inspección.','Fitxa honetan azalpenik ez. Egiaztatu Ikuskaritzarekin.'))).join('<br>')):'')
}
function variantPanel(r,v){
 const unknown=tr('Sin precisar','Zehaztu gabe')
 const values=r.amounts||[]
 return '<section class="localref"><h3>'+esc([r.level?levelName(r.level):null,r.notes==='14'?tr('Suplemento','Gehigarria'):null,r.old?tr('Código anterior ','Aurreko kodea ')+r.old:null].filter(Boolean).join(' · ')||v.code)+'</h3>'+
 '<div class="metrics">'+[tr('IMF vasco','Euskadiko IMF'),tr('Aportación','Ekarpena'),tr('Máximo público','Gehieneko publikoa')].map((t,i)=>'<div><span>'+t+'</span><b>'+(values.length?cur(values[i]):r.sp&&i!==1?'S/P':r.check?tr('Revisar','Egiaztatu'):'—')+'</b></div>').join('')+'</div>'+
 dataRow(tr('Visado en la tabla','Taulako bisatua'),visaText(r.visa))+
 dataRow(tr('Renovación','Berritzea'),renewalText(r))+
 (r.sp?info(tr('La tabla indica S/P. No hay un importe fijo utilizable en esta fila.','Taulan S/P ageri da. Ez dago zenbateko finkorik.')):'')+
 (checkRow(r,v)?info(tr('La fila presenta una discrepancia. Confirma el dato con Inspección antes de utilizarlo.','Lerroan desadostasuna dago. Egiaztatu Ikuskaritzarekin erabili aurretik.'),true):'')+
 variantNotes(r)+'<small>'+pdfName(r.doc)+' · '+tr('pág. ','or. ')+r.pages.join(', ')+'</small></section>'
}
function productDetail(v,start){
 const pending=tr('Sin dato en el subgrupo','Azpitaldeko daturik gabe')
 const rr=variants(v)
 const conflict=rr.length>1||rr.some(r=>r.amounts?.length&&v.max!=null&&v.max!==r.amounts[0])
 const original=v.local.map(r=>r.pages.map(p=>sourceBtn(r.doc,pdfName(r.doc)+' · '+p,'#page='+p)).join('')+(r.doc==='adapt'?sourceBtn('adaptAlt','Irekia · '+r.pages[0],'#page='+r.pages[0]):'')).join('')
 return '<article class="ortDetail box pad"><div class="actions noprint">'+goBack()+btn('ow:code-'+v.code.replace(' ',''),tr('Comprobar tipo y trámite','Egiaztatu mota eta izapidea'),'primary')+(page==='catalog'&&v.months?btn('life:'+v.code,icon('calc',17)+tr('Calcular vida media','Kalkulatu batez besteko iraupena'),'mini'):'')+btn('contact:ortoprotesis',icon('tel',16)+tr('Contactar','Kontaktua'),'mini')+btn('print',icon('print',16)+tr('Imprimir','Inprimatu'),'mini')+'</div><h2>'+esc(v.code)+' · '+esc(pname(v))+'</h2><p class="meta">'+esc(tr(...v.family))+' · '+tr('Consulta documental · 18/12/2026','Dokumentu kontsulta · 2026/12/18')+'</p>'+
 (conflict?info(tr('Las referencias varían. Contrasta el código anterior y la configuración antes de elegir una fila. Los importes no se suman.','Erreferentziak aldatzen dira. Egiaztatu aurreko kodea eta konfigurazioa. Ez batu zenbatekoak.'),true):'')+
 (v.local.length?v.local.map(r=>heading('Euskadi · '+pdfName(r.doc))+info(docGuide(r.doc))+'<div class="variants">'+variants(v,r.doc).map(x=>variantPanel(x,v)).join('')+'</div>').join(''):info(tr('Sin equivalencia vasca identificada en las cuatro tablas. Consulta a la unidad de ortoprótesis.','Lau tauletan ez dugu baliokidetzarik aurkitu. Galdetu ortoprotesi unitateari.')))+
 (v.source==='ort1'?heading(tr('SNS · Catálogo común','OSN · Katalogo erkidea'))+(v.max!=null&&Math.abs(v.max/1.1-v.net)>.025?info(tr('Las cifras fiscales publicadas no concuerdan al aplicar el 10 %. Contrasta el BOE.','Zenbatekoak ez datoz bat % 10 aplikatzean. Egiaztatu BOEn.'),true):'')+'<div class="results">'+dataRow(tr('Referencia','Erreferentzia'),v.section)+dataRow(tr('Elaboración','Prestaketa'),v.make)+dataRow(tr('IMF con impuestos','IMF zergekin'),v.max==null?tr('SP · Sin IMF fijado','SP · IMF finkaturik gabe'):cur(v.max))+dataRow(tr('IMF sin impuestos','IMF zergarik gabe'),v.net==null?'SP':cur(v.net))+dataRow(tr('Aportación de referencia','Erreferentziazko ekarpena'),v.share==null?pending:cur(v.share))+dataRow(tr('Vida media','Batez besteko iraupena'),life(v))+(v.months&&Number.isFinite(start)?dataRow(tr('Fin orientativo de vida media','Iraupenaren gutxi gorabeherako amaiera'),fmt(addMonths(start,v.months))):'')+'</div>':'')+
 info(tr('La vida media del SNS y el plazo vasco son datos distintos. Esta consulta no acredita el derecho a financiación.','OSNren batez besteko iraupena eta Euskadiko epea datu desberdinak dira. Kontsulta honek ez du finantzaketa eskubidea egiaztatzen.'))+
 '<div class="actions">'+quickCard('ort-ec')+quickCard('ort-renovar')+'</div>'+originals(original+sourceBtn('ort1','BOE · Anexo VI','#anvi:~:text='+encodeURIComponent(v.code)))+'</article>'
}
function indexedRow(x){
 const meta=x.cn?[tr('Dietético · Euskadi','Dietetikoa · Euskadi'),x.company,x.group]:[tr('Visados · Euskadi','Bisatuak · Euskadi'),x.atc,...(x.brands||[]),tr('p. ','or. ')+x.page,x.groups?.length>1?x.groups.length+tr(' grupos',' talde'):'']
 return btn('ix:'+index.indexOf(x),icon(x.cn?'pro':'far',19)+'<span>'+esc(x.cn?x.cn+' · '+x.pack:x.term)+'<small>'+esc(meta.filter(Boolean).join(' · ')||src[x.source].title)+'</small></span><b>›</b>','indexrow')
}
function catalogExact(x,q){
 const n=norm(q).replace(/^(?:cn|kn|atc|codigo nacional|kode nazionala) /,'')
 if(!n)return false
 if(x.cn&&x.cn===n)return true
 if([x.term,x.atc,...(x.brands||[])].some(v=>typeof v==='string'&&norm(v)===n))return true
 if(/^\d{6}$/.test(n)&&x.source==='far-list'){const code=new RegExp('(?:^|\\s)CN[\\s:.]*'+n+'(?:$|\\D)','i');return (x.groups||[]).some(g=>g.packs.some(p=>code.test(p)))}
 return false
}
function ortExact(x,q){
 const raw=String(q||'').trim().replace(/^(?:c[oó]digo(?: antiguo)?|kode(?: zaharra)?)\s+/i,'')
 const code=owNormalize(raw)
 if(!owCode(code))return false
 if(owCurrent(code))return x.codePart===norm(code).replaceAll(' ','')
 return variants(x).some(r=>owOldTokens(r.old).includes(code))
}

function exactFirst(items,fn,q){
 return items.map((x,i)=>({x,i,exact:fn(x,q)})).sort((a,b)=>Number(b.exact)-Number(a.exact)||a.i-b.i).map(v=>v.x)
}
function ortResultRows(items,query,max=3){
 const list=items.slice(0,max),exact=list.filter(x=>ortExact(x,query)),related=list.filter(x=>!ortExact(x,query))
 const group=(title,rows)=>rows.length?'<div class="match-label">'+title+'</div><div class="box">'+rows.map(prodrow).join('')+'</div>':''
 return group(tr('Código exacto o referencia anterior','Kode zehatza edo aurreko erreferentzia'),exact)+group(tr('Coincidencias relacionadas','Lotutako emaitzak'),related)
}
function catalogRows(items,query,max=limit){
 const list=items.slice(0,max)
 if(!query.trim())return '<div class="box">'+list.map(indexedRow).join('')+'</div>'
 const exact=list.filter(x=>catalogExact(x,query)),related=list.filter(x=>!catalogExact(x,query))
 const group=(title,rows)=>rows.length?'<div class="match-label">'+title+'</div><div class="box">'+rows.map(indexedRow).join('')+'</div>':''
 return group(tr('Coincidencia exacta de búsqueda','Bilaketaren bat-etortze zehatza'),exact)+group(tr('Coincidencias relacionadas','Lotutako emaitzak'),related)
}
function indexedCatalog(){
 const words=norm(filter).split(' ').filter(t=>t&&!['de','del','la','para','visado','codigo'].includes(t))
 if(sensitive(filter))return block()
 if(tab==='far'&&!visaState.ok)return visaNotice()
 let rows=index.filter(x=>x.source===tab+'-list'&&(!nutriGroup||x.group===nutriGroup)&&(catalogExact(x,filter)||words.every(w=>x.search.includes(w)||x.criteria?.includes(w))))
 if(words.length)rows=exactFirst(rows,catalogExact,filter)
 return (tab==='far'?visaNotice():'')+resultHead(rows.length)+(tab==='far'?'<p class="meta">'+tr('Busca por marca, presentación, ATC, especialidad o requisito.','Bilatu marka, aurkezpena, ATC, espezialitatea edo baldintza.')+'</p>':'')+(rows.length?catalogRows(rows,filter,limit)+more(rows.length):emptyCatalog())+
 info(tr('Listado de Euskadi de '+(tab==='far'?visaEditionDate():'01/12/2026')+'. Abre la ficha para comprobar los datos y las condiciones disponibles. La financiación requiere valorar cada caso.','Euskadiko '+(tab==='far'?visaManifest.edition.replaceAll('-','/'):'2026/12/01')+'eko zerrenda. Ireki fitxa datuak eta eskuragarri dauden baldintzak ikusteko. Finantzaketa kasuan kasu baloratu behar da.'))+controlLine('gv/med')+originals(sourceBtn(tab+'-list')+sourceBtn('far-gv'))
}
function itemDetails(x){
 if(!visaAvailable(x))return goBack()+visaNotice()
 const diet=!!x.cn,activeId=activeOptions().find(([id,n])=>n===x.term)?.[0]
 const matches=diet?[]:meds.filter(m=>norm(m.active)===norm(x.term))
 const key=({SEMAGLUTIDA:'far-ozempic',APIXABAN:'far-eliquis',DONEPEZILO:'far-donepezilo','LAGRIMAS ARTIFICIALES':'far-lagrimas',LISDEXANFETAMINA:'far-tdah'})[x.term]
 const cardsForEntry=diet?['pro-dieta','pro-enteral','pro-metabolico','pro-espesante']:[...(key?[key]:[]),'far-visado','far-informe','far-financiacion']
 const meta=diet?[[tr('Código nacional','Kode nazionala'),x.cn],[tr('Grupo','Taldea'),x.group],[tr('Presentación','Aurkezpena'),x.pack],[tr('Empresa','Enpresa'),x.company]]:[['ATC',x.atc],[tr('Marcas identificadas','Identifikatutako markak'),x.brands?.join(' · ')]]
 return '<section class="box pad ortDetail"><div class="actions noprint">'+goBack()+btn('print',icon('print',16)+tr('Imprimir','Inprimatu'),'mini')+'</div><h2>'+esc(diet?x.term.split(' · ')[1]:x.term)+'</h2>'+(diet?'':visaNotice()+'<div class="actions noprint">'+btn('visa:entry-'+index.indexOf(x),tr('Comprobar esta presentación','Egiaztatu aurkezpen hau'),'primary')+'</div>')+'<p class="meta">'+esc(src[x.source].title)+' · '+tr('pág. ','or. ')+x.page+'</p><div class="results">'+meta.filter(([,v])=>v).map(pair=>dataRow(...pair)).join('')+'</div>'+
 info(diet?tr('Confirma que el envase y el código coinciden con la prescripción. Comprueba indicación, vía de administración e informe antes del visado.','Egiaztatu ontzia eta kodea preskripzioarekin bat datozela. Begiratu indikazioa, administrazio bidea eta txostena bisatu aurretik.'):tr('Figura en el índice vasco de visado. La inclusión del principio activo no acredita la financiación de todas sus presentaciones ni indicaciones.','Euskadiko bisatu aurkibidean dago. Printzipio aktiboa agertzeak ez du aurkezpen eta indikazio guztien finantzaketa bermatzen.'))+
 (diet?'':visaDetails(x))+
 (matches.length?heading(tr('Presentaciones con ficha local','Tokiko fitxadun aurkezpenak'))+matches.map(m=>'<section class="localref"><h3>'+esc(m.name)+'</h3><p>'+esc(eu?m.eu:m.financing)+'</p>'+btn('drug:'+m.cn,'CN '+m.cn+' · CIMA / BIFIMED','mini')+'</section>').join(''):'')+
 (!diet?'<div class="actions">'+(activeId!=null?btn('selectactive:'+activeId,tr('Buscar presentaciones en CIMA','Bilatu aurkezpenak CIMAn'),'primary'):'')+jump('live','live',tr('Contrastar código nacional','Egiaztatu kode nazionala'))+'</div>':'')+
 heading(tr('Guías de Inspección','Ikuskaritza gidak'))+rows(cardsForEntry.map(id=>byId[id]),true)+originals(sourceBtn(x.source,src[x.source].title,'#page='+x.page)+sourceBtn('far-gv'))+'</section>'
}
