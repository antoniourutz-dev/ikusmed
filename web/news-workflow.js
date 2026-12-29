'use strict'
// P3: source metadata observations and real article versions, never implied clinical/legal validation.
const nwVerified=[
 {id:'it2026',title:['Nuevas situaciones especiales de IT','ABEko egoera berezi berriak'],published:'2026-10-21',period:['Efectos desde 01/12/2026; revisar DT 1.ª','Ondorioak 2026/12/01etik; berrikusi 1. XI'],earlier:['Antes de la modificación, el art. 169.1.a no incluía los dos nuevos supuestos como situaciones especiales diferenciadas.','Aldaketaren aurretik, 169.1.a artikuluak ez zituen bi kasu berriak egoera bereizi gisa jasotzen.'],later:['El RDL 31/2026 incorpora el trastorno menopáusico secundario codificado y determinadas lesiones por violencia de género. Deben comprobarse las condiciones y la transición temporal.','31/2026 ELDak kodetutako bigarren mailako menopausia-nahasmendua eta genero-indarkeriaren ondoriozko lesio jakin batzuk gehitzen ditu. Baldintzak eta denborazko araubidea egiaztatu behar dira.'],impact:['No usar el cómputo ordinario como decisión de un supuesto especial. Confirmar fecha de inicio, acreditación y requisitos en el expediente autorizado.','Ez erabili ohiko zenbaketa egoera berezi baten erabaki gisa. Egiaztatu hasiera-data, egiaztagiriak eta baldintzak baimendutako espedientean.'],cards:['it-especiales'],refs:[['https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724&p=20261003#a169','LGSS · redacción anterior','LGSS · aurreko idazketa'],['https://www.boe.es/buscar/doc.php?id=BOE-A-2026-21872','RDL 31/2026 · art. 1, DT 1.ª, DF 4.ª','31/2026 ELD · 1. art., 1. XI, 4. AX']],article:'it1/a169'},
 {id:'calendar2027',title:['Calendario laboral 2027: 7 de octubre','2027ko lan-egutegia: urriaren 7a'],published:'2026-07-16',period:['Calendario laboral de 2027','2027ko lan-egutegia'],earlier:['El calendario laboral de 2026 incluye el 19 de marzo.','2026ko lan-egutegiak martxoaren 19a jasotzen du.'],later:['El de 2027 incluye el 7 de octubre y no el 19 de marzo entre los festivos comunes de Euskadi. Hay otras diferencias y fiestas locales.','2027koak urriaren 7a jasotzen du, eta ez martxoaren 19a Euskadiko jaiegun erkideen artean. Badira beste alde batzuk eta tokiko jaiegunak.'],impact:['Contrastar el municipio, la administración y el calendario oficial de la sede aplicable; no extrapolar el calendario laboral a todos los procedimientos.','Egiaztatu udalerria, administrazioa eta egoitzako egutegi ofizial aplikagarria; ez aplikatu lan-egutegia prozedura guztiei.'],cards:['ges-fiestas','ges-plazo','ges-reg'],refs:[['https://www.euskadi.eus/bopv2/datos/2025/04/2501782a.shtml','Decreto 82/2025 · art. 1','82/2025 Dekretua · 1. art.'],['https://www.euskadi.eus/bopv2/datos/2026/07/2603215a.shtml','Decreto 90/2026 · arts. 1–2','90/2026 Dekretua · 1–2. art.']],action:'territorial'},
 {id:'copago2026',title:['Copago 2026: convocatoria cerrada','2026ko koordainketa: deialdia itxita'],published:'2026-05-18',period:['Fin de presentación: 10/12/2026','Aurkezteko azken eguna: 2026/12/10'],earlier:['Presentación durante la convocatoria 2026, con requisitos y periodo de gastos específicos.','2026ko deialdian aurkeztea, baldintza eta gastu-aldi zehatzekin.'],later:['La convocatoria 2026 terminó el 10 de diciembre. No se ha incorporado una convocatoria de 2027.','2026ko deialdia abenduaren 10ean amaitu zen. Ez da 2027ko deialdirik txertatu.'],impact:['Orientar sobre solicitudes ya registradas; no presentar el formulario anterior como una nueva convocatoria ni atribuir cobertura posterior.','Erregistratutako eskaerei buruz orientatu; ez aurkeztu aurreko inprimakia deialdi berri gisa, ezta ondorengo estaldurarik esleitu ere.'],cards:['ayu-adherencia','ayu-plazos'],refs:[['https://www.euskadi.eus/bopv2/datos/2026/05/2602068a.shtml','Orden 29/04/2026 · BOPV 91','2026/04/29ko Agindua · EHAA 91'],['https://www.euskadi.eus/informacion/ayudas-para-la-adherencia-al-tratamiento-copago/web01-a2inform/es/','Fuente de la convocatoria · 2026','Deialdiaren iturria · 2026']],action:'go:atencion'}
]
const nwReasons=()=>({first:tr('Primera lectura, sin anterior comparable','Lehen irakurketa, aurreko alderagarririk gabe'),signal:tr('Difieren las señales de lectura','Irakurketaren seinaleak desberdinak dira'),newer:tr('Fecha indicada posterior a referencia editorial','Adierazitako data erreferentzia editorialaren ondorengoa'),legal:tr('Indicador de derogación, agotamiento o anulación','Indargabetze, agortze edo deuseztatze adierazlea'),filename:tr('La lista de nombres no incluye el PDF sellado; comprobar original','Izen-zerrendan ez dago zigilatutako PDFa; egiaztatu jatorrizkoa'),carry:tr('Aviso anterior pendiente de revisión','Aurreko oharra berrikusteko')})
const nwDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(dateVal(s))
const nwWhen=s=>typeof s==='string'&&s.length<=35&&Number.isFinite(Date.parse(s))
const nwFilename=s=>typeof s==='string'&&s.length<=160&&/^[^<>|/\\\x00-\x1f]+\.(?:pdf|docx)$/i.test(s)
const nwFlags=v=>['repealed','expired','annulled'].map(k=>['S','N'].includes(v?.[k])?v[k]:'')
function nwObservation(v,when,cached=false){
 if(!v||!nwDate(v.updated)||!nwWhen(when))return null
 const edition=Array.isArray(v.edition)?[...new Set(v.edition.filter(nwFilename))].slice(0,18).sort():[]
 // Allow known metadata only; never store the raw response or the legal text.
 const [repealed,expired,annulled]=nwFlags(v)
 return {updated:v.updated,edition,repealed,expired,annulled,checkedAt:when,cached:cached===true}
}
function nwPrevious(v){
 if(!v)return null
 const old=nwObservation(v,v.checkedAt,v.cached)
 if(!old)return null
 if(typeof v.signal==='string'&&v.signal.startsWith(v.updated+'|')){
  // The old release stored these flags only in the signature.
  const tail=v.signal.split('|').slice(-3)
  if(tail.every(x=>['','S','N'].includes(x)))['repealed','expired','annulled'].forEach((k,i)=>{if(!old[k])old[k]=tail[i]})
 }
 return old
}
const nwSignal=v=>v?[v.updated,...v.edition,v.repealed,v.expired,v.annulled].join('|'):''
const nwCutoff=k=>k==='gv/wait'?'2026-12-01':cutOff
function nwCompareReading(k,prev,read){
 const previous=nwPrevious(prev),reasons=[]
 if(!previous)reasons.push('first')
 else if(nwSignal(previous)!==nwSignal(read))reasons.push('signal')
 if(read.updated>nwCutoff(k))reasons.push('newer')
 if(nwFlags(read).includes('S'))reasons.push('legal')
 // Page filename listing is bounded; absence is a reason for human review, never proof of a new edition.
 if(k==='gv/med'&&visaState.ok&&read.edition.length&&!read.edition.includes(visaManifest.url.split('/').pop()))reasons.push('filename')
 const newAlert=reasons.some(x=>x!=='first'),changed=!!(prev?.changed||newAlert)
 if(prev?.changed&&!newAlert)reasons.push('carry')
 const different=!previous||nwSignal(previous)!==nwSignal(read)
 const comparison=different?{previous,current:read,reasons}:prev?.comparison||{previous,current:read,reasons}
 return {state:{...read,signal:nwSignal(read),changed,comparison},event:different?{k,when:read.checkedAt,updated:read.updated,changed,previous,current:read,reasons}:null}
}
function nwSafeCompare(v){
 if(!v||!v.current)return null
 const current=nwPrevious(v.current),previous=nwPrevious(v.previous)
 if(!current)return null
 const reasons=Array.isArray(v.reasons)?[...new Set(v.reasons.filter(x=>Object.hasOwn(nwReasons(),x)))]:[]
 return {previous,current,reasons}
}
function nwSanitizeStorage(){
 const allowed=new Set(allControls()),next={}
 for(const k of allowed){
  const v=statusMap?.[k];if(!v||typeof v!=='object')continue
  const p=nwPrevious(v),comparison=nwSafeCompare(v.comparison)
  const failure=v.failure&&typeof v.failure.error==='string'&&/^(?:HTTP|local)-\d{3}$|^[a-z-]{1,25}$/.test(v.failure.error)?{error:v.failure.error}:null
  next[k]={...(p?{...p,signal:nwSignal(p)}:{}),changed:v.changed===true,...(comparison?{comparison}:{}),...(failure?{failure,...(nwWhen(v.failureAt)?{failureAt:v.failureAt}:{})}:{})}
 }
 statusMap=next
 statusLog=(Array.isArray(statusLog)?statusLog:[]).slice(0,200).filter(x=>x&&allowed.has(x.k)&&nwDate(x.updated)&&nwWhen(x.when)).map(x=>{
  const c=nwSafeCompare(x)
  return {k:x.k,when:x.when,updated:x.updated,changed:x.changed===true,...(c||{})}
 })
 storage.set('control',statusMap);storage.set('history',statusLog)
}
const nwCounts=()=>{const ks=allControls();return {total:ks.length,checked:ks.filter(k=>nwPrevious(statusMap[k])).length,changed:ks.filter(k=>statusMap[k]?.changed).length,failed:ks.filter(k=>statusMap[k]?.failure).length,affected:cards.filter(c=>checksFor(c).some(k=>statusMap[k]?.changed)).length,due:cards.filter(c=>today()>calendarLimit(c)).length}}
let nwOptionsCache=null
function nwArticleOptions(){
 if(nwOptionsCache)return nwOptionsCache
 const m=new Map()
 for(const c of cards)for(const [id,,h] of c.refs){
  if(!boeId(id)||!/^#a\d+(?:-\d+)?$/.test(h))continue
  const official=boeId(id)+'/'+h.slice(1)
  if(!m.has(official))m.set(official,{key:id+'/'+h.slice(1),title:(shortSource(id)||src[id].title)+' · '+(id==='lopd'&&h==='#a1-6'?'Art. 14':'Art. '+h.slice(2)),official})
 }
 return nwOptionsCache=[...m.values()].sort((a,b)=>a.title.localeCompare(b.title))
}
function nwArticleKey(k){
 if(typeof k!=='string'||!/^[-a-z0-9]+\/a\d+(?:-\d+)?$/i.test(k))return null
 const [id,part]=k.split('/')
 if(!boeId(id)||!cards.some(c=>c.refs.some(([a,,h])=>a===id&&h==='#'+part)))return null
 return nwArticleOptions().find(x=>x.official===boeId(id)+'/'+part)||null
}
function nwNew(o={}){return {source:allControls().includes(o.newsSource)?o.newsSource:'gv/med',article:nwArticleKey(o.newsArticle)?nwArticleKey(o.newsArticle).key:(nwArticleOptions().find(x=>x.key==='it1/a169')?.key||nwArticleOptions()[0]?.key||''),versions:null,old:'',recent:'',checkedAt:'',cached:false,error:'',pending:false,token:{}}}
let nw=null
function resetNewsWork(o){nw=nwNew(o)}
function nwArticleDate(d){return /^\d{8}$/.test(d)&&nwDate(d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6))?d.slice(6)+'/'+d.slice(4,6)+'/'+d.slice(0,4):''}
function nwCleanVersions(v){
 if(!Array.isArray(v)||!v.length||v.length>6)return null
 const result=[]
 for(const x of v){
  if(!x||!nwArticleDate(x.date)||typeof x.text!=='string'||!x.text.trim()||x.text.length>40000||typeof x.cut!=='boolean'||x.effect&&!nwArticleDate(x.effect))return null
  result.push({date:x.date,effect:x.effect||'',text:x.text,cut:x.cut})
 }
 return result.sort((a,b)=>b.date.localeCompare(a.date))
}
function nwDiff(a,b){
 const left=a.split(/\n+/).map(s=>s.trim()).filter(Boolean),right=b.split(/\n+/).map(s=>s.trim()).filter(Boolean)
 if(left.length*right.length>160000||left.length+right.length>1800)return null
 const n=left.length,m=right.length,d=Array.from({length:n+1},()=>new Uint16Array(m+1))
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=left[i]===right[j]?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1])
 const removed=[],added=[];let i=0,j=0
 while(i<n&&j<m){if(left[i]===right[j]){i++;j++}else if(d[i+1][j]>=d[i][j+1])removed.push(left[i++]);else added.push(right[j++])}
 removed.push(...left.slice(i));added.push(...right.slice(j))
 return {removed,added}
}
function nwArticleImpact(k){const a=nwArticleKey(k);return a?cards.filter(c=>c.refs.some(([id,,h])=>boeId(id)+'/'+(h||'').slice(1)===a.official)):[]}
function nwSummary(){
 const c=nwCounts()
 return '<div class="nw-metrics">'+[[c.changed,tr('Fuentes con posible cambio','Balizko aldaketadun iturriak')],[c.affected,tr('Fichas vinculadas a avisos','Oharrekin lotutako fitxak')],[c.checked+' / '+c.total,tr('Fuentes leídas en este navegador','Nabigatzaile honetan irakurritako iturriak')],[c.due,tr('Fichas con revisión vencida','Berrikuspen-epea amaitutako fitxak')]].map(([v,t],i)=>'<div class="nw-kpi '+(i===0&&c.changed?'alert':'')+'"><strong>'+v+'</strong><span>'+t+'</span></div>').join('')+'</div><p class="meta">'+tr('Avisos y lecturas locales, no confirmación de vigencia. ','Tokiko oharrak eta irakurketak, ez indarraldiaren baieztapena. ')+c.failed+' '+tr('con última comprobación fallida','azken egiaztapenean huts eginda')+'.</p>'
}
function nwVerifiedPanel(){
 return '<section class="box nw-block"><div class="eyebrow">'+tr('CONTRASTES EDITORIALES · 29/12/2026','ALDERATZE EDITORIALAK · 2026/12/29')+'</div><h2>'+tr('Qué ha cambiado','Zer aldatu da')+'</h2><p>'+tr('Tres novedades o periodos de trabajo contrastados en publicaciones oficiales. No son criterios validados por Inspección.','Argitalpen ofizialetan alderatutako hiru berrikuntza edo lan-aldi. Ez dira Ikuskaritzak balioztatutako irizpideak.')+'</p>'+
 '<div class="nw-news">'+nwVerified.map(n=>'<article class="localref nw-news-card"><div class="eyebrow">'+tr('Publicación o periodo','Argitalpena edo aldia')+' · '+esc(n.published)+'</div><h3>'+tr(...n.title)+'</h3><span class="nw-date">'+tr(...n.period)+'</span><div class="nw-compare-grid"><div><b>'+tr('Antes','Lehen')+'</b><p>'+tr(...n.earlier)+'</p></div><div><b>'+tr('Ahora / próximo periodo','Orain / hurrengo aldia')+'</b><p>'+tr(...n.later)+'</p></div></div><h4>'+tr('Impacto operativo a contrastar','Egiaztatu beharreko lan-eragina')+'</h4><p>'+tr(...n.impact)+'</p><div class="nw-affected">'+n.cards.map(k=>'<div>'+quickCard(k)+cardReviewLine(byId[k])+'</div>').join('')+'</div><div class="actions">'+n.refs.map(([u,a,b])=>link(u,tr(a,b)+' ↗','mini')).join('')+(n.article?btn('nw:article-'+n.article,tr('Comparar redacciones BOE','BOEko idazketak alderatu'),'primary'):n.action?btn(n.action,tr('Abrir herramienta','Ireki tresna'),'mini'):'')+'</div><p class="meta">'+tr('Cotejo documental · Validación técnica y lingüística pendiente','Agiriak alderatuta · balioztapen teknikoa eta linguistikoa egiteke')+'</p></article>').join('')+'</div>'+
 '<div class="localref"><h3>'+tr('Edición local de visados','Bisatuen tokiko edizioa')+'</h3><p>'+ (visaState.ok?esc(visaManifest.edition)+' · '+visaManifest.entries+' '+tr('entradas','sarrera')+' · '+visaManifest.groups+' '+tr('grupos','talde'):tr('Integridad local no comprobada','Tokiko osotasuna egiaztatu gabe'))+'</p>'+visaNotice()+ '<p class="meta">'+tr('La edición del PDF está identificada, no se ha reconstruido una comparación con la edición anterior. Una lectura de la página web no verifica la huella del PDF ni el contenido clínico.','PDFaren edizioa identifikatuta dago; ez da aurreko edizioarekiko alderaketa berreraiki. Webgunearen irakurketak ez du PDFaren aztarna edo eduki klinikoa egiaztatzen.')+'</p><div class="actions">'+btn('visa:start',tr('Abrir circuito','Ireki ibilbidea'),'mini')+sourceBtn('far-gv')+'</div></div></section>'
}
function nwBaseline(k){
 const common=tr('Fecha de referencia editorial para alertas: ','Oharretarako erreferentzia editorialaren data: ')+nwCutoff(k)+'. '
 const known={'gv/med':tr('PDF local sellado e identificado en el catálogo, no comparable directamente con la fecha de la página.','Tokiko PDF zigilatua katalogoan identifikatuta, ez zuzenean orriaren datarekin alderagarria.'),'gv/wait':tr('Informes locales hasta 29/11/2026; la fecha de publicación de la página es otra señal.','Tokiko txostenak 2026/11/29ra arte; orriaren argitalpen-data beste seinale bat da.'),'gv/ins':tr('Catálogo ortoprotésico consultado 18/12/2026 y directorio de 09/12/2026; pueden coexistir documentos de distintas ediciones.','Ortoprotesien katalogoa 2026/12/18an kontsultatuta eta 2026/12/09ko direktorioa; hainbat ediziotako agiriak egon daitezke.'),'gv/calendar':tr('Calendarios laborales incorporados; la sede electrónica tiene su propio calendario oficial.','Lan-egutegiak txertatuta; egoitza elektronikoak bere egutegi ofiziala du.'),'gv/aid':tr('Convocatoria de copago 2026 cerrada; una página actualizada no prueba una nueva convocatoria.','2026ko koordainketa-deialdia itxita; eguneratutako orriak ez du deialdi berririk frogatzen.')}
 return common+(known[k]||tr('La fecha indicada por la fuente no es la fecha de efectos de cada artículo.','Iturriak adierazitako data ez da artikulu bakoitzaren ondorio-data.'))
}
function nwSnapshot(label,v){
 if(!v)return '<div class="localref"><h4>'+label+'</h4><p>'+tr('No hay lectura anterior comparable.','Ez dago aurreko irakurketa alderagarririk.')+'</p></div>'
 const names=v.edition||[]
 return '<div class="localref"><h4>'+label+'</h4>'+dataRow(tr('Fecha indicada por la fuente','Iturriak adierazitako data'),v.updated)+dataRow(tr('Leída el','Irakurrita'),stamp(v.checkedAt)+(v.cached?tr(' · caché',' · cachea'):''))+
 (names.length?'<details><summary>'+tr('Nombres documentales detectados','Antzemandako agiri-izenak')+' · '+names.length+'</summary><ul>'+names.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul></details>':'')+
 (v.repealed||v.expired||v.annulled?'<p class="meta">'+tr('Indicadores (derogación / agotamiento / anulación)','Adierazleak (indargabetzea / agortzea / deuseztatzea)')+' · '+[v.repealed,v.expired,v.annulled].map(x=>esc(x||'—')).join(' / ')+'</p>':'')+'</div>'
}
function nwControlPanel(){
 if(!nw||!allControls().includes(nw.source))return ''
 const k=nw.source,v=statusMap[k],read=nwPrevious(v),comp=nwSafeCompare(v?.comparison),affected=cards.filter(c=>checksFor(c).includes(k))
 const last=comp?.current||read,previous=comp?.previous||null
 const label=v?.changed?tr('Posible cambio de fuente · revisión pendiente','Iturriaren balizko aldaketa · berrikuspena egiteke'):read?tr('Lectura registrada, sin aviso nuevo confirmado','Irakurketa erregistratuta, ohar berri baieztaturik gabe'):tr('Fuente no comprobada en este navegador','Iturria nabigatzaile honetan egiaztatu gabe')
 return '<div id="nw-source-detail"><h3>'+esc(controlName(k))+'</h3><p class="meta">'+nwBaseline(k)+'</p><div class="actions">'+sourceBtn(controlRef(k),tr('Abrir fuente oficial','Ireki iturri ofiziala'))+btn('watch:'+k,tr('Comprobar esta fuente','Egiaztatu iturri hau'),'primary')+'</div>'+
 (v?.pending?busy():'')+(v?.failure?info(tr('Última comprobación fallida. No se borra la lectura anterior ni su aviso. ','Azken egiaztapenean huts egin da. Ez da aurreko irakurketa edo oharra ezabatzen. ')+esc(errorText(v.failure)),true):'')+
 '<div class="vw-result '+(v?.changed?'attention':'')+'"><strong>'+label+'</strong>'+(comp?.reasons?.length?'<ul>'+comp.reasons.map(x=>'<li>'+esc(nwReasons()[x]||'—')+'</li>').join('')+'</ul>':'')+(read?'<p class="meta">'+tr('Última lectura correcta','Azken irakurketa zuzena')+' · '+stamp(read.checkedAt)+(read.cached?tr(' · caché',' · cachea'):'')+'</p>':'')+'</div>'+
 (last?'<div class="nw-compare-grid">'+nwSnapshot(tr('Lectura anterior comparable','Aurreko irakurketa alderagarria'),previous)+nwSnapshot(tr('Lectura observada','Behatutako irakurketa'),last)+'</div>':'')+
 '<p class="meta">'+tr('Las señales son fechas, indicadores y nombres de enlaces (lista parcial). Un cambio puede afectar solo a otros artículos o a la página. La ausencia de aviso no acredita vigencia.','Seinaleak datak, adierazleak eta esteken izenak dira (zerrenda partziala). Aldaketak beste artikulu batzuei edo orriari soilik eragin diezaieke. Oharrik ezak ez du indarraldia egiaztatzen.')+'</p>'+
 '<details><summary>'+tr('Fichas vinculadas a esta fuente · no impacto jurídico confirmado','Iturri honi lotutako fitxak · eragin juridikoa baieztatu gabe')+' ('+affected.length+')</summary><div class="nw-affected">'+affected.map(c=>'<div>'+quickCard(c.id)+cardReviewLine(c)+'</div>').join('')+'</div></details>'+
 '<details><summary>'+tr('Historial de esta fuente en este navegador','Iturri honen historia nabigatzaile honetan')+'</summary>'+statusLog.filter(e=>e.k===k).slice(0,20).map(e=>dataRow(stamp(e.when),e.updated+' · '+(e.changed?tr('Revisar','Berrikusi'):tr('Lectura','Irakurketa')))).join('')+'</details><div class="actions">'+btn('go:review',tr('Abrir revisiones editoriales','Ireki berrikuspen editorialak'),'mini')+'</div></div>'
}
function nwControlSection(){return '<section class="box nw-block"><h2>'+tr('Control de fuentes y señales de cambio','Iturrien eta aldaketa-seinaleen kontrola')+'</h2><p>'+tr('Consulta a demanda; solo se conserva información pública de fuentes en este navegador. No se actualizan automáticamente las fichas.','Eskatu ahala kontsultatzen da; iturrien informazio publikoa soilik gordetzen da nabigatzaile honetan. Fitxak ez dira automatikoki eguneratzen.')+'</p><div class="actions">'+btn('nw:batch',tr('Comprobar principales','Egiaztatu nagusiak'),'mini')+'</div><p class="meta" role="status" id="nw-batchout"></p>'+select('nwSource',allControls().map(k=>[k,controlName(k)]),nw.source,tr('Fuente documental','Agiri-iturria'))+nwControlPanel()+'</section>'
}
function nwVersionLabel(v,i){return nwArticleDate(v.date)+' · '+tr('Publicación','Argitalpena')+(v.effect?' · '+tr('Vigencia indicada ','Adierazitako indarraldia ')+nwArticleDate(v.effect):'')+' · #'+(i+1)}
function nwArticleResult(){
 if(nw.pending)return busy()
 if(nw.error)return info(errorText({error:nw.error}),true)
 if(!nw.versions)return '<p class="meta">'+tr('Pulsa consultar para leer hasta seis redacciones disponibles del artículo elegido en la API oficial.','Sakatu kontsultatu hautatutako artikuluaren gehienez sei idazketa API ofizialean irakurtzeko.')+'</p>'
 const labels=nw.versions.map((v,i)=>[String(i),nwVersionLabel(v,i)]),a=nw.versions[Number(nw.old)],b=nw.versions[Number(nw.recent)]
 const choice=nw.versions.length>=2
 let out='<p class="meta">'+tr('Texto consolidado informativo · lectura','Informaziorako testu kontsolidatua · irakurketa')+' '+stamp(nw.checkedAt)+(nw.cached?tr(' · caché',' · cachea'):'')+'</p>'
 if(!choice)return out+info(tr('Solo se recibió una redacción. No hay comparación entre versiones.','Idazketa bakarra jaso da. Ez dago bertsioen arteko alderaketarik.'))+'<details><summary>'+nwVersionLabel(nw.versions[0],0)+'</summary><p class="articleBody" lang="es">'+esc(nw.versions[0].text)+'</p></details>'
 out+='<div class="vw-form">'+select('nwOld',labels,nw.old,tr('Redacción anterior','Aurreko idazketa'))+select('nwRecent',labels,nw.recent,tr('Redacción posterior','Ondorengo idazketa'))+'</div>'
 if(!a||!b||nw.old===nw.recent||a.date>=b.date)return out+info(tr('Selecciona dos redacciones diferentes en orden temporal.','Hautatu bi idazketa desberdin denbora-ordenan.'),true)
 if(a.cut||b.cut)out+=info(tr('Al menos un texto es un extracto parcial. No se puede afirmar que el resto del artículo no haya cambiado. Consulta la publicación oficial.','Gutxienez testu bat laburpen partziala da. Ezin da esan artikuluaren gainerakoa aldatu ez denik. Kontsultatu argitalpen ofiziala.'),true)
 const diff=nwDiff(a.text,b.text)
 if(!diff)out+=info(tr('Los textos son demasiado extensos para resaltar párrafos con seguridad. Se muestran las lecturas, sin un diferencial automático.','Testuak luzeegiak dira paragrafoak segurtasunez nabarmentzeko. Irakurketak erakusten dira, alderaketa automatikorik gabe.'),true)
 else if(!diff.removed.length&&!diff.added.length)out+=info(tr('Sin diferencias en los párrafos recibidos; no acredita que la norma o su aplicación no hayan cambiado.','Jasotako paragrafoetan alderik ez; ez du frogatzen araua edo aplikazioa aldatu ez denik.'))
 else out+='<p class="meta">'+tr('Párrafos sin correspondencia literal entre las dos lecturas. Una reordenación puede aparecer en ambos lados. No es una interpretación jurídica.','Bi irakurketetan bat-etortze literalik gabeko paragrafoak. Berrantolaketa bi aldeetan ager daiteke. Ez da interpretazio juridikoa.')+'</p><div class="nw-compare-grid"><div class="nw-diff removed"><h4>'+tr('Anterior · no emparejados','Aurrekoa · parekatu gabe')+' ('+diff.removed.length+')</h4>'+diff.removed.map(t=>'<p lang="es">'+esc(t)+'</p>').join('')+'</div><div class="nw-diff added"><h4>'+tr('Posterior · no emparejados','Ondorengoa · parekatu gabe')+' ('+diff.added.length+')</h4>'+diff.added.map(t=>'<p lang="es">'+esc(t)+'</p>').join('')+'</div></div>'
 return out+'<details><summary>'+tr('Ver ambos textos recibidos (incluido lo no resaltado)','Ikusi jasotako bi testuak (nabarmendu gabea barne)')+'</summary><div class="nw-compare-grid">'+[a,b].map((v,i)=>'<div><h4>'+nwVersionLabel(v,i)+'</h4><p class="articleBody" lang="es">'+esc(v.text)+'</p></div>').join('')+'</div></details>'
}
function nwArticleSection(){
 const opt=nwArticleKey(nw.article),affected=nwArticleImpact(nw.article)
 return '<section class="box nw-block" id="nw-article-section"><h2>'+tr('Comparador de redacciones del BOE','BOEko idazketen alderatzailea')+'</h2><p>'+tr('Compara documentos del artículo exacto citado en las fichas, en castellano de origen. Se distinguen publicación y fecha de efectos indicada; verifica transitorias y texto oficial.','Fitxetan aipatutako artikulu zehatzeko agiriak alderatu, jatorrizko gaztelaniaz. Argitalpena eta adierazitako ondorio-data bereizi; egiaztatu xedapen iragankorrak eta testu ofiziala.')+'</p>'+select('nwArticle',nwArticleOptions().map(x=>[x.key,x.title]),nw.article,tr('Artículo vinculado a fichas','Fitxei lotutako artikulua'))+
 '<div class="actions">'+btn('nw:load',tr('Consultar versiones BOE','Kontsultatu BOEko bertsioak'),'primary')+(opt?link(ext(opt.key.split('/')[0],'#'+opt.key.split('/')[1]),tr('Abrir original BOE','Ireki BOEko jatorrizkoa')+' ↗','mini'):'')+'</div><div id="nw-article-result" aria-live="polite">'+nwArticleResult()+'</div><details><summary>'+tr('Fichas que citan este artículo exacto','Artikulu zehatz hau aipatzen duten fitxak')+' ('+affected.length+')</summary><div class="nw-affected">'+affected.map(c=>'<div>'+quickCard(c.id)+cardReviewLine(c)+'</div>').join('')+'</div></details></section>'
}
function newsPage(){if(!nw)resetNewsWork();return '<div id="news-workflow"><div class="vw-intro"><div><div class="eyebrow">'+tr('NOVEDADES Y VIGENCIA · P3','BERRIKUNTZAK ETA INDARRALDIA · P3')+'</div><p>'+tr('Publicaciones oficiales contrastadas, señales de fuente y comparación de artículos. Las fichas permanecen pendientes de validación profesional.','Aldaratutako argitalpen ofizialak, iturri-seinaleak eta artikuluen alderaketa. Fitxak profesionalaren balioztatzearen zain daude.')+'</p></div>'+btn('go:review',tr('Revisiones','Berrikuspenak'),'mini')+'</div><div id="nw-summary">'+nwSummary()+'</div>'+nwVerifiedPanel()+nwControlSection()+nwArticleSection()+'</div>'}
function nwRefreshControl(){
 if(page!=='novedades'||!nw)return
 const a=$('#nw-summary'),b=$('#nw-source-detail');if(a)a.innerHTML=nwSummary();if(b)b.outerHTML=nwControlPanel()
}
function nwRefreshArticle(focus=''){if(page!=='novedades')return;const el=$('#nw-article-section');if(el)el.outerHTML=nwArticleSection();if(focus)$(focus)?.focus?.({preventScroll:true})}
async function nwLoadArticle(){
 if(!nwArticleKey(nw.article))return
 const target=nw,token={};nw.token=token;nw.pending=true;nw.error='';nw.versions=null;nw.old='';nw.recent='';nwRefreshArticle()
 const r=await live('art/'+nw.article)
 if(page!=='novedades'||nw!==target||nw.token!==token)return
 nw.pending=false;const v=r?.error?null:nwCleanVersions(r?.value?.versions)
 if(!v||!nwWhen(r.checkedAt)){nw.error=r?.error||'format'}else{nw.versions=v;nw.checkedAt=r.checkedAt;nw.cached=!!r.cached;nw.old=v.length>1?'1':'0';nw.recent='0'}
 nwRefreshArticle()
}
async function newsAction(a){
 if(a==='start')return go('novedades')
 if(a.startsWith('article-')&&nwArticleKey(a.slice(8))){
  go('novedades',{newsArticle:a.slice(8)});$('#nw-article-section')?.scrollIntoView?.({block:'start'});return nwLoadArticle()
 }
 if(page!=='novedades')return
 if(a==='load')return nwLoadArticle()
 if(a==='batch'){
  const el=$('#nw-batchout');if(!el||el.dataset.busy)return;el.dataset.busy='1';el.innerHTML=busy()
  const ks=primaryControls.slice()
  for(let i=0;i<ks.length;i+=3){if(!el.isConnected||page!=='novedades')return;await Promise.all(ks.slice(i,i+3).map(checkRemote))}
  if(el.isConnected){const n=ks.filter(k=>nwPrevious(statusMap[k])&&!statusMap[k]?.failure).length;el.textContent=n+' / '+ks.length+' '+tr('lecturas disponibles, no validación automática.','irakurketa eskuragarri, ez balioztapen automatikoa.');delete el.dataset.busy}
 }
}
function newsChange(el){
 if(page!=='novedades'||!el.id.startsWith('nw'))return false
 const {id,value}=el
 if(id==='nwSource'&&allControls().includes(value)){nw.source=value;nwRefreshControl();return true}
 if(id==='nwArticle'&&nwArticleKey(value)){nw.article=nwArticleKey(value).key;nw.token={};nw.pending=false;nw.versions=null;nw.error='';nwRefreshArticle('#nwArticle');return true}
 if(['nwOld','nwRecent'].includes(id)&&/^\d+$/.test(value)&&nw.versions?.[Number(value)]){nw[id==='nwOld'?'old':'recent']=value;nwRefreshArticle('#'+id);return true}
 return false
}
