'use strict'
// Keep the index and conditions as an atomic dated edition.
let visaState={ok:false,issues:['not-loaded']}
const visaAvailable=x=>x?.source!=='far-list'||visaState.ok
const visaEditionDate=()=>visaManifest.edition.split('-').reverse().join('/')
const visaReviewEnd=()=>{
 const [y,m]=visaManifest.edition.split('-').map(Number)
 return new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)
}
const visaStatusContent=()=>{
 const official=link(ext('far-gv'),tr('Consultar publicación oficial de Euskadi','Euskadiko argitalpen ofiziala kontsultatu')+' ↗','mini')
 if(!visaState.ok)return info(tr('Catálogo de visados temporalmente no disponible: no se ha podido verificar la edición completa. No interpretes la falta de resultados como una ausencia de visado.','Bisatuen katalogoa aldi baterako ez dago erabilgarri: edizio osoa ezin izan da egiaztatu. Ez interpretatu emaitzarik eza bisaturik ez balego bezala.'),true)+'<div class="actions">'+official+'</div>'
 const expired=today()>visaReviewEnd(),changed=!!statusMap['gv/med']?.changed
 const stale=changed?tr('Posible cambio de la fuente; consulta la edición publicada antes de utilizar el dato.','Iturria aldatu ahal izan da; datua erabili aurretik egiaztatu argitaratutako edizioa.'):expired?tr('Revisión editorial vencida; confirma si existe una edición posterior.','Argitalpen-berrikuspenaren epea amaituta dago; egiaztatu ondorengo ediziorik dagoen.'):tr('Edición documental identificada; confirma vigencia y presentación en la fuente aplicable.','Dokumentuaren edizioa identifikatuta; egiaztatu indarraldia eta aurkezpena dagokion iturrian.')
 return '<section class="visa-release" aria-label="'+tr('Control editorial de visados','Bisatuen argitalpen-kontrola')+'"><strong>'+tr('Integridad documental comprobada','Dokumentuaren osotasuna egiaztatuta')+' · '+visaEditionDate()+'</strong><p class="visa-pending">'+tr('Cotejo técnico-clínico y lingüístico: pendiente','Berrikuspen tekniko-klinikoa eta hizkuntzakoa: egiteke')+'</p><p>'+esc(stale)+'</p><details class="visa-release-detail"><summary>'+tr('Fuente, revisión y alcance','Iturria, berrikuspena eta esparrua')+'</summary><div class="visa-release-meta"><span>'+tr('Huella del PDF oficial comprobada','PDF ofizialaren aztarna egiaztatuta')+' · '+visaManifest.sourceChecked.split('-').reverse().join('/')+'</span><span>'+visaManifest.entries+' '+tr('entradas','sarrera')+' · '+visaManifest.groups+' '+tr('grupos','talde')+'</span><span>'+tr('Responsable: sin asignar','Arduraduna: esleitu gabe')+'</span><span>'+tr('Próxima revisión editorial: ','Hurrengo argitalpen-berrikuspena: ')+visaReviewEnd().split('-').reverse().join('/')+'</span></div></details><div class="actions">'+official+'</div></section>'
}
const visaNotice=()=>'<div data-visa-status>'+visaStatusContent()+'</div>'
// This function never leaves criteria from a prior edition attached after a failed check.
async function attachVisas(file,far){
 visaState={ok:false,issues:['not-loaded']}
 const key=x=>JSON.stringify([x.term,x.page])
 const raw=Array.isArray(far?.index)?far.index:[]
 const originals=new Map(raw.filter(x=>x?.source==='far-list').map(x=>[key(x),x]))
 for(const x of index){
  if(x.source!=='far-list')continue
  delete x.groups;delete x.criteria
  const source=originals.get(key(x))
  if(source){x.atc=source.atc;x.search=norm([source.term,source.atc,source.pack,source.company,...(source.brands||[])].join(' '))}
 }
 if(typeof visaCheck!=='function'||typeof visaManifest==='undefined'){visaState={ok:false,issues:['missing-integrity-module']};return visaState}
 const result=await visaCheck(visaManifest,far,file)
 if(!result.ok){visaState=result;return result}
 const entries=new Map(file.entries.map(x=>[visaKey(x),x]))
 const targets=index.filter(x=>x.source==='far-list')
 if(targets.length!==entries.size||new Set(targets.map(visaKey)).size!==entries.size||targets.some(x=>!entries.has(visaKey(x)))){
  visaState={ok:false,issues:['runtime-index']};return visaState
 }
 // No mutation until the entire release has passed source, coverage and hash checks.
 for(const x of targets){
  const match=entries.get(visaKey(x))
  x.groups=match.groups
  x.atc=x.atc||match.groups[0].code
  x.search+=' '+norm(x.groups.flatMap(g=>[g.code,...g.names,...g.packs]).join(' '))
  x.criteria=norm(x.groups.flatMap(g=>g.notes).join(' '))
 }
 visaState=result
 return result
}
const visaDoc=s=>/informe|recetas? de continuaci[oó]n|todas las recetas|prescripci[oó]n (?:inicial|por)|diagn[oó]stico por|especialista autorizado/i.test(s)
const visaLimit=s=>/\b(?:excepto|salvo|exclusivamente|[uú]nicamente|solo|s[oó]lo|no se|no financiado\w*|no en|m[aá]xim[oa]|mayor(?:es)? de|menor(?:es)? de|restringid[oa]|visado de inspecci[oó]n en caso|contraindicaci[oó]n|limitad[oa])\b|[≥≤<>]/i.test(s)
const visaPages=g=>g.p+(g.p===g.end?'':'–'+g.end)
const visaTitle=g=>g.packs[0].replace(/^\*+\s*/,'').replace(/\s+/g,' ')
function visaPackLines(g){
 const packs=[]
 const delimited=g.packs.every(p=>/^CN /.test(p))||g.p>=105||g.packs[0].startsWith('*')
 for(const l of g.packs){
  const first=/^\*|^CN /.test(l)
  if(!packs.length||first||!delimited)packs.push(l)
  else packs[packs.length-1]+=' '+l
 }
 return packs.map(p=>'<li>'+esc(p)+'</li>').join('')
}
function visaParagraph(s){
 const doc=visaDoc(s),limit=visaLimit(s)
 const badge=doc?tr('Informe y prescripción','Txostena eta preskripzioa'):limit?tr('Condición específica','Baldintza berezia'):''
 return '<div class="vpara '+(doc?'vdoc':limit?'vlimit':'')+'">'+(badge?'<strong>'+badge+'</strong>':'')+'<p lang="es">'+esc(s)+'</p></div>'
}
function visaSection(g,i,x){
 const isMultiple=x.groups.length>1
 const group=tr('Grupo ','Taldea ')+(i+1)
 const original=link(ext('far-list','#page='+g.p),tr('Original · página PDF ','Jatorrizkoa · PDF or. ')+visaPages(g)+' ↗','mini')
 const flag=g.names.filter(n=>/^(DH|CPD|CPD-E|FR|CP)$/.test(n)).join(' · ')
 const related=g.shared?info(tr('La página '+g.p+' reúne URITAI, UROMUNE y UROVACCINE en una columna común de indicaciones. Verifica el código nacional y la presentación.',''+g.p+'. orrialdean URITAI, UROMUNE eta UROVACCINE indikazioen zutabe berean ageri dira. Egiaztatu kode nazionala eta aurkezpena.'),true):''
 const collector=x.term==='COLECTOR DE ORINA FEMENINO'&&g.code==='23B05'
 const paper=visaManifest.edition==='2026-12-01'&&x.term==='AUTOVACUNAS BACTERIANAS / VACUNAS ANTIALÉRGICAS'&&g.p===108?'<p class="meta">'+tr('Formato papel · página PDF 108 (folio impreso 100).','Paperezko formatua · PDF 108. orria (inprimatutako 100. orria).')+'</p>':''
 const notes=g.notes.length?g.notes.map(visaParagraph).join(''):collector?info(tr('La fila del colector no especifica una indicación. No extrapoles la de las bolsas de orina. Confirma la condición con Inspección.','Kolektorearen lerroan ez da indikaziorik zehazten. Ez aplikatu gernu-poltsena. Egiaztatu baldintza Ikuskaritzarekin.'),true):info(tr('Esta fila no especifica una indicación. No extrapoles las indicaciones de otros grupos. Confirma la condición con Inspección.','Lerro honetan ez da indikaziorik zehazten. Ez aplikatu beste taldeetako indikazioak. Egiaztatu baldintza Ikuskaritzarekin.'),true)
 const missing=g.notes.length&&!g.notes.some(visaDoc)?info(tr('No se identifica un informe específico en este bloque. Confirma la documentación exigible antes de resolver.','Atal honetan ez da berariazko txostenik identifikatu. Egiaztatu eskatutako dokumentazioa ebazpena eman aurretik.')):''
 return '<article class="vgroup"><div class="vhead"><small>'+(isMultiple?group+' · ':'')+tr('Página PDF ','PDF or. ')+visaPages(g)+(flag?' · '+esc(flag):'')+'</small><h3 lang="es">'+esc(visaTitle(g))+'</h3></div>'+
 '<details class="vpacks" '+(g.packs.length<6?'open':'')+'><summary>'+tr('Presentaciones del listado','Zerrendako aurkezpenak')+'</summary><ul lang="es">'+visaPackLines(g)+'</ul></details>'+paper+related+notes+missing+originals(original)+'</article>'
}
function visaDetails(x){
 if(!visaState.ok||!x.groups)return visaNotice()
 const siblings=index.filter(y=>y!==x&&y.source===x.source&&y.term===x.term)
 const conflict=x.term==='SEMAGLUTIDA'&&visaManifest.edition==='2026-12-01'?info(esc(txt(byId['far-ozempic']).a),true):''
 const query=tr('Indicaciones, límites y documentación','Indikazioak, mugak eta dokumentazioa')
 return heading(query)+
 '<p class="meta">'+tr('Texto extraído en castellano, pendiente de cotejo. Los rótulos son orientativos. Lee el grupo completo y confirma la presentación, la indicación y la vigencia.','Gaztelaniaz erauzitako testua, egiaztatu gabe. Etiketak orientagarriak dira. Irakurri talde osoa eta egiaztatu aurkezpena, indikazioa eta indarraldia.')+'</p>'+
 conflict+(siblings.length?heading(tr('Otras entradas del mismo nombre','Izen bereko beste sarrera batzuk'))+siblings.map(ixLink).join(''):'')+
 (x.groups.length>1?info(tr('Esta entrada tiene varios grupos de presentaciones. Comprueba las condiciones de cada grupo por separado.','Sarrera honek hainbat aurkezpen talde ditu. Egiaztatu talde bakoitzaren baldintzak bereizita.')):'')+
 x.groups.map((g,i)=>visaSection(g,i,x)).join('')+
 '<div class="actions">'+quickCard('far-reservas',tr('Siglas del visado','Bisatuaren siglak'))+quickCard('far-informe',tr('Documentación general','Dokumentazio orokorra'))+'</div>'
}
