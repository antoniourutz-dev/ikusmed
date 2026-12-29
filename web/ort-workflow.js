'use strict'
// P2: public catalog references only; no patient, prescription, clinical or financial record.
const owCode=s=>typeof s==='string'&&(/^[A-Z]{3} ?\d{3}[A-Z]$/.test(s)||/^\d{3,4}(?:[.-]\d{1,4})?$/.test(s))
const owNormalize=s=>String(s||'').trim().toUpperCase().replace(/^([A-Z]{3})\s+(\d{3}[A-Z])$/,'$1 $2')
const owCurrent=s=>/^[A-Z]{3} ?\d{3}[A-Z]$/.test(s)
const owOldTokens=s=>String(s||'').split(' / ').map(t=>t.trim()).filter(Boolean)
function owMatches(q){
 if(!owCode(q))return []
 const key=q.replace(' ','')
 if(owCurrent(q))return products.filter(p=>p.code.replace(' ','')===key).map(p=>({p,kind:'current'}))
 return products.flatMap(p=>{
  const tokens=variants(p).flatMap(r=>owOldTokens(r.old))
  if(tokens.includes(q))return [{p,kind:q.includes('-')?'group':'old'}]
  // Range endpoints are visible only as a historical group. Never infer the interior.
  if(tokens.some(t=>t.includes('-')&&t.split('-').includes(q)))return [{p,kind:'group'}]
  return []
 })
}
const owKinds=()=>({current:tr('Código actual exacto','Egungo kode zehatza'),old:tr('Referencia anterior literal','Aurreko erreferentzia literala'),group:tr('Grupo anterior · equivalencia sin confirmar','Aurreko taldea · baliokidetasuna baieztatu gabe')})
const owTasks=()=>[['',tr('Selecciona el trámite','Hautatu izapidea')],['initial',tr('Primera prescripción','Lehen preskripzioa')],['renew',tr('Renovación','Berritzea')],['repair',tr('Reparación o recambio','Konponketa edo ordezkoa')],['payment',tr('Abono directo o reintegro','Zuzeneko ordainketa edo itzulketa')]]
const owScopes=()=>[['',tr('Sin confirmar','Baieztatu gabe')],['euskadi',tr('Prestación en Euskadi','Euskadiko prestazioa')],['other',tr('Otro ámbito o régimen','Beste esparru edo araubide bat')]]
const owStage=()=>[['',tr('Sin confirmar','Baieztatu gabe')],['before',tr('Antes de dispensar','Eman aurretik')],['after',tr('Ya dispensado','Dagoeneko emanda')]]
const owVisa=()=>[['',tr('Sin confirmar','Baieztatu gabe')],['checked',tr('Visado previo comprobado en expediente','Aurretiko bisatua espedientean egiaztatuta')],['pending',tr('Pendiente o no consta','Egiteke edo jasota ez')]]
const owChecks=[
 ['identity','Código y descripción exactos','Kodea eta deskribapen zehatza','Contrasta la prescripción y la fila original; no deduzcas equivalencias de nombres o códigos antiguos.','Alderatu preskripzioa eta jatorrizko errenkada; ez ondorioztatu baliokidetasunik izenetatik edo kode zaharretatik.','ort1'],
 ['source','Edición, fila y oferta','Edizioa, errenkada eta eskaintza','Contrasta la aplicación actual en Euskadi, el tipo, la Oferta y las condiciones transitorias.','Egiaztatu Euskadiko egungo aplikazioa, mota, Eskaintza eta baldintza iragankorrak.','ort6'],
 ['prescription','Prescripción e indicación','Preskripzioa eta indikazioa','Revisa en el expediente oficial el especialista, el modelo y las condiciones de prescripción.','Berrikusi espediente ofizialean espezialista, eredua eta preskripzio-baldintzak.','ort2'],
 ['financing','Importe, aportación y exenciones','Zenbatekoa, ekarpena eta salbuespenak','Contrasta bases fiscales, aportación, coste real y exenciones. No sumes las referencias de distintas tablas.','Alderatu zerga-oinarriak, ekarpena, benetako kostua eta salbuespenak. Ez batu taula desberdinetako erreferentziak.','ort9'],
 ['documents','Circuito y documentación','Ibilbidea eta agiriak','Comprueba visado cuando proceda, documentación del trámite, justificantes y unidad competente.','Egiaztatu bisatua hala badagokio, izapideko agiriak, frogagiriak eta unitate eskuduna.','ort5']
]
const owMarks=()=>[['pending',tr('Pendiente','Egiteke')],['checked',tr('Cotejado documentalmente','Agiriak alderatuta')],['issue',tr('Incidencia o falta un dato','Gorabehera edo datua falta da')],['unknown',tr('No puedo confirmarlo','Ezin dut baieztatu')]]
function owNew(o={}){
 const q=owNormalize(o.ortCode)
 return {query:owCode(q)?q:'',submitted:owCode(q)?q:'',product:'',variant:null,task:'',scope:'',stage:'',visa:'',marks:{}}
}
let ow=owNew()
function resetOrtWork(o){ow=owNew(o)}
const owProduct=(s=ow)=>owMatches(s.submitted).find(x=>x.p.code===s.product)?.p||null
const owVariant=(s=ow)=>{const p=owProduct(s);return p&&Number.isInteger(s.variant)?variants(p)[s.variant]||null:null}
const owRowConflict=(p,r)=>!!(r&&p&&(checkRow(r,p)||!r.visa||r.amounts?.length&&p.max!=null&&Math.abs(p.max-r.amounts[0])>.01))
const owTaxConflict=p=>p?.source==='ort1'&&Number.isFinite(p.max)&&Number.isFinite(p.net)&&Math.abs(p.max/1.1-p.net)>.025
function owRowsDiffer(p){
 if(!p)return false
 return new Set(variants(p).map(r=>JSON.stringify([r.amounts||null,r.visa||'',r.renew||'',r.sp||false,r.check||false]))).size>1
}
const owCurrentEdition=()=>today()<=calendarLimit(byId['ort-ec'])&&!['gv/ins','boe/ort1','boe/ort8','boe/ort9'].some(k=>statusMap[k]?.changed)
function owAssess(s=ow){
 const p=owProduct(s),r=owVariant(s),issues=[]
 const add=(id,a,b)=>issues.push({id,text:tr(a,b)})
 if(!p)add('product','Falta seleccionar y confirmar un tipo actual.','Egungo mota hautatu eta baieztatu behar da.')
 if(p&&r&&!owCurrent(s.submitted)&&!owOldTokens(r.old).includes(s.submitted)&&!owOldTokens(r.old).some(x=>x.includes('-')&&x.split('-').includes(s.submitted)))add('reference','La fila elegida no contiene la referencia anterior introducida; contrastar correspondencia.','Hautatutako errenkadan ez dago sartutako aurreko erreferentziarik; egiaztatu bat-etortzea.')
 if(p&&!r)add('variant','No hay fila vasca seleccionada o identificada. No infieras cobertura.','Ez dago Euskadiko errenkada hautatuta edo identifikatuta. Ez ondorioztatu estaldurarik.')
 if(!owCurrentEdition())add('edition','Revisión editorial vencida o posible cambio de fuente. Contrasta la edición original.','Berrikuspen editoriala amaituta edo balizko iturri-aldaketa. Egiaztatu jatorrizko edizioa.')
 if(p&&r&&owRowConflict(p,r))add('conflict','Fila con dato discordante o visado sin precisar; requiere cotejo específico.','Datu desadostua edo zehaztu gabeko bisatua duen errenkada; berariaz alderatu behar da.')
 if(owTaxConflict(p))add('tax','Las cifras publicadas con y sin impuestos no concuerdan al aplicar el 10 %. Contrasta el original.','Zergekin eta zergarik gabe argitaratutako zenbatekoak ez datoz bat % 10 aplikatuta. Egiaztatu jatorrizkoa.')
 if(p&&owRowsDiffer(p))add('variants','Las variantes o tablas discrepan. No combines importes ni plazos; confirmar la fila aplicable.','Aldaerak edo taulak ez datoz bat. Ez batu zenbatekoak edo epeak; baieztatu aplikatu beharreko errenkada.')
 if(r&&(!r.amounts?.length||r.sp))add('amount','No consta un importe fijo utilizable en la fila.','Ez dago erabil daitekeen zenbateko finkorik errenkadan.')
 if(r&&r.visa==='SI'&&s.visa!=='checked')add('visa','La fila indica visado; falta confirmar autorización previa en el expediente.','Errenkadak bisatua adierazten du; aurretiko baimena egiaztatzea falta da.')
 if(s.task==='renew'&&r&&(!r.renew||r.renew==='age'||!/^\d+ meses$/.test(r.renew)))add('renew','El plazo vasco no es único o no consta. No derives la renovación de la vida media SNS.','Euskadiko epea ez da bakarra edo ez dago jasota. Ez ondorioztatu berritzea OSNren batez besteko iraupenetik.')
 if(!s.task)add('task','Falta identificar el trámite.','Izapidea identifikatzea falta da.')
 if(s.scope!=='euskadi')add('scope','No se ha confirmado el ámbito de Euskadi.','Euskadiko esparrua ez dago baieztatuta.')
 if(!s.stage)add('stage','Falta confirmar si ya se ha dispensado.','Dagoeneko eman den baieztatzea falta da.')
 if(p&&p.source!=='ort1')add('repair','Código local de reparación; no se le atribuye un IMF SNS ni un derecho automático.','Tokiko konponketa-kodea; ez zaio OSNren IMF edo eskubide automatikorik esleitzen.')
 const pending=owChecks.filter(([k])=>s.marks[k]!=='checked')
 if(pending.length)add('marks',pending.length+' comprobaciones pendientes o con incidencias.',pending.length+' egiaztapen egiteko edo gorabeherekin.')
 return {issues,marked:owChecks.length-pending.length,complete:!issues.length}
}
function owSourceLinks(p,r){
 return '<div class="actions noprint">'+(p&&p.source==='ort1'?sourceBtn('ort1','BOE · Anexo VI','#anvi:~:text='+encodeURIComponent(p.code)):sourceBtn('ort1','BOE · Anexo VI','#anvi'))+
 (r?r.pages.map(n=>sourceBtn(r.doc,pdfName(r.doc)+' · PDF '+n,'#page='+n)).join(''):sourceBtn('ort4',tr('Documentos de Euskadi','Euskadiko agiriak')))+sourceBtn('ort2','Decreto 9/1997')+sourceBtn('ort5',tr('Trámite 060860','060860 izapidea'))+sourceBtn('ort7',tr('Oferta · acuerdo transitorio','Eskaintza · akordio iragankorra'))+'</div>'
}
function owSearch(){
 const matches=owMatches(ow.submitted)
 return '<section class="box vw-block"><h2>'+tr('1. Identificar y comparar códigos','1. Kodeak identifikatu eta alderatzea')+'</h2><p>'+tr('Introduce solo un código público actual o una referencia anterior literal. Para buscar por producto, usa el catálogo. Las referencias históricas pueden corresponder a varios tipos.','Sartu soilik egungo kode publiko bat edo aurreko erreferentzia literala. Produktuagatik bilatzeko erabili katalogoa. Erreferentzia historikoak hainbat motari dagozkieke.')+'</p>'+
 '<form id="owForm" class="vw-cn-form"><label class="field"><span>'+tr('Código público','Kode publikoa')+'</span><input id="owCode" autocomplete="off" spellcheck="false" maxlength="32" value="'+esc(ow.query)+'" placeholder="SRM 040A / 709"></label><button class="primary">'+tr('Contrastar códigos','Kodeak alderatu')+'</button></form><p id="owMessage" role="status" class="meta"></p>'+
 '<div class="actions">'+btn('cat:ort',tr('Abrir catálogo por producto','Ireki katalogoa produktuagatik'),'mini')+'</div>'+
 (ow.submitted?'<p class="meta">'+esc(ow.submitted)+' · '+matches.length+' '+tr('referencias encontradas','erreferentzia aurkitu dira')+'</p>'+
 (matches.length?'<div class="ow-results">'+matches.map(({p,kind})=>'<button class="ow-match '+(ow.product===p.code?'selected':'')+'" data-a="ow:pick-'+p.code.replace(' ','')+'" aria-pressed="'+(ow.product===p.code)+'"><span><small>'+owKinds()[kind]+'</small><b>'+esc(p.code)+'</b> '+esc(pname(p))+'<small>'+esc(tr(...p.family))+' · '+tr('Anterior: ','Aurrekoa: ')+esc([...new Set(variants(p).map(r=>r.old).filter(Boolean))].join(' / ')||'—')+'</small></span><strong>'+esc(ceiling(p))+'</strong></button>').join('')+'</div>'+info(tr('Los importes de esta lista son referencias SNS, no importes a pagar. Selecciona de forma explícita el tipo que corresponda a la descripción.','Zerrendako zenbatekoak OSNren erreferentziak dira, ez ordaindu beharrekoak. Hautatu deskribapenari dagokion mota esplizituki.')):info(tr('Sin coincidencia literal. No equivale a exclusión. No se asignan referencias por rango o similitud; abre el catálogo o contrasta la fuente.','Bat-etortze literalik ez. Ez du baztertzea esan nahi. Ez dira erreferentziak tarte edo antzekotasunagatik esleitzen; ireki katalogoa edo egiaztatu iturria.'),true)):'')+'</section>'
}
function owComparison(p){
 const rr=variants(p),r=owVariant()
 return '<section class="box vw-block"><h2 id="owCompareHeading" tabindex="-1">'+tr('2. Elegir la fila y contrastar importes','2. Errenkada hautatu eta zenbatekoak alderatzea')+'</h2><p><b>'+esc(p.code)+'</b> · '+esc(pname(p))+'</p>'+
 (p.source==='ort1'?'<div class="localref"><h3>'+tr('SNS · Catálogo común','OSN · Katalogo erkidea')+'</h3><div class="metrics">'+[[tr('IMF con impuestos','IMF zergekin'),p.max],[tr('IMF sin impuestos','IMF zergarik gabe'),p.net],[tr('Aportación de referencia','Erreferentziazko ekarpena'),p.share]].map(([k,v])=>'<div><span>'+k+'</span><b>'+esc(v==null?'—':cur(v))+'</b></div>').join('')+'</div>'+dataRow(tr('Vida media SNS','OSNren batez besteko iraupena'),life(p))+'<p class="meta">'+esc(p.section)+' · '+esc(p.make)+'</p></div>':info(tr('Código local de reparación, no tipo SNS.','Tokiko konponketa-kodea, ez OSN mota.')))+
 (rr.length?select('owVariant',[['',tr('Selecciona una fila de Euskadi','Hautatu Euskadiko errenkada')],...rr.map((v,i)=>[String(i),pdfName(v.doc)+' · PDF '+v.pages.join(', ')+' · '+(v.old||'—')+(v.level?' · '+levelName(v.level):'')+' · '+(v.amounts?.length?cur(v.amounts[2]):v.sp?'S/P':'—')])],ow.variant===null?'':String(ow.variant),tr('Fila documental de Euskadi','Euskadiko agiri-errenkada'))+
 (owRowsDiffer(p)?info(tr('Hay referencias distintas entre filas. Compara los originales; no se suman ni se seleccionan automáticamente.','Errenkaden artean erreferentzia desberdinak daude. Alderatu jatorrizkoak; ez dira batzen edo automatikoki hautatzen.'),true):'')+
 '<div class="ow-variants">'+rr.map((v,i)=>'<div class="'+(ow.variant===i?'ow-chosen':'')+'">'+variantPanel(v,p)+'</div>').join('')+'</div>':info(tr('Sin fila vasca identificada en las tablas locales. No significa que esté excluido.','Tokiko tauletan ez dago Euskadiko errenkadarik identifikatuta. Ez du baztertuta dagoenik esan nahi.'),true))+
 '<p class="meta">'+tr('Consulta local · 18/12/2026. El IMF SNS, el máximo público vasco, la aportación y la vida media son referencias distintas. No calculan un reintegro ni una renovación.','Tokiko kontsulta · 2026/12/18. OSNren IMF, Euskadiko gehieneko publikoa, ekarpena eta batez besteko iraupena erreferentzia desberdinak dira. Ez dute itzulketa edo berritzea kalkulatzen.')+'</p>'+owSourceLinks(p,r)+'<div class="actions">'+btn('product:'+p.code,tr('Abrir ficha completa','Ireki fitxa osoa'),'mini')+(p.months?btn('life:'+p.code,tr('Consultar vida media SNS (orientativa)','Kontsultatu OSNren batez besteko iraupena (orientagarria)'),'mini'):'')+'</div></section>'
}
function owDocs(p){
 const r=owVariant(),assessment=owAssess(),t=ow.task
 return '<section class="box vw-block"><h2>'+tr('3. Documentación y procedimiento','3. Agiriak eta prozedura')+'</h2><div class="vw-form">'+select('owScope',owScopes(),ow.scope,tr('Ámbito','Esparrua'))+select('owTask',owTasks(),t,tr('Trámite','Izapidea'))+select('owStage',owStage(),ow.stage,tr('Dispensación','Ematea'))+(r?.visa==='SI'?select('owVisa',owVisa(),ow.visa,tr('Visado previo en expediente','Espedienteko aurretiko bisatua')):'')+'</div>'+
 (r?.visa==='SI'?info(tr('La fila indica especial control/visado. Contrasta el informe específico del especialista, la prescripción y el presupuesto o proforma de un establecimiento conveniado antes de dispensar. Si ya se dispensó, consulta el expediente y la unidad; no se concluye la financiación.','Errenkadak kontrol berezia/bisatua adierazten du. Egiaztatu espezialistaren txosten espezifikoa, preskripzioa eta hitzartutako establezimenduaren aurrekontua edo proforma eman aurretik. Dagoeneko eman bada, kontsultatu espedientea eta unitatea; ez ondorioztatu finantzaketa.'),true)+quickCard('ort-ec'):info(tr('La ausencia de una marca o una fila con NO no sustituye el contraste del catálogo aplicable, la elaboración y la indicación.','Markarik ezak edo EZ duen errenkadak ez du katalogo aplikagarriaren, prestaketaren eta indikazioaren egiaztapena ordezten.')))+
 (t==='renew'?info(tr('Revisa nueva prescripción y justificación de la necesidad, entrega anterior, crecimiento y desgaste excepcional. Cumplir una vida media no reconoce el derecho a renovar.','Berrikusi preskripzio berria eta beharraren justifikazioa, aurreko ematea, hazkundea eta ohiz kanpoko higadura. Batez besteko iraupena betetzeak ez du berritzeko eskubidea aitortzen.'))+quickCard('ort-renovar'):'')+
 (t==='payment'||ow.stage==='after'?'<div class="actions">'+quickCard('ort-reintegro')+quickCard('ort-directo')+quickCard('ort-aportacion')+'</div>':'')+
 '<div class="vw-checks">'+owChecks.map(([k,a,b,es,basque,src])=>'<section class="vw-check"><div><h3>'+tr(a,b)+'</h3><p>'+tr(es,basque)+'</p>'+sourceBtn(src,tr('Abrir fuente','Ireki iturria'))+'</div>'+select('owCheck-'+k,owMarks(),ow.marks[k]||'pending',tr(a,b))+'</section>').join('')+'</div>'+
 '<div class="vw-result '+(assessment.complete?'reviewed':'attention')+'"><div class="vw-result-head"><h3>'+tr('Estado de contraste','Egiaztapenaren egoera')+'</h3><b>'+assessment.marked+' / '+owChecks.length+'</b></div><strong>'+ (assessment.complete?tr('Cotejo documental marcado · requiere revisión profesional','Agirien alderatzea markatuta · profesionalak berrikusi behar du'):tr('Comprobación incompleta o con incidencias','Egiaztapen osatu gabea edo gorabeherekin'))+'</strong>'+ (assessment.issues.length?'<ul>'+assessment.issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul>':'')+
 '<p>'+tr('IkusMed no prescribe, visa, autoriza, deniega ni reconoce financiación o renovación. Consulta el expediente oficial y la unidad competente.','IkusMedek ez du preskribatzen, bisatzen, baimentzen, ukatzen edo finantzaketa nahiz berritzea aitortzen. Kontsultatu espediente ofiziala eta unitate eskuduna.')+'</p><div class="actions noprint">'+btn('print',tr('Imprimir comprobaciones genéricas','Inprimatu egiaztapen orokorrak'),'primary')+btn('contact:ortoprotesis',tr('Contactos de ortoprótesis','Ortoprotesien kontaktuak'),'mini')+btn('storetown:',tr('Establecimientos conveniados','Hitzartutako establezimenduak'),'mini')+'</div></div></section>'
}
function owPrint(){
 const p=owProduct(),r=owVariant(),result=owAssess(),marks=Object.fromEntries(owMarks())
 return '<article class="vw-print printonly"><h2>'+tr('Lista documental genérica de ortoprótesis','Ortoprotesien agiri-zerrenda orokorra')+'</h2><p>'+tr('Piloto pendiente de validación profesional. Sin datos identificables; no es una autorización o valoración económica.','Profesionalak balioztatu beharreko proba. Identifikatzeko daturik gabe; ez da baimen edo balorazio ekonomikorik.')+'</p><p>'+esc(p?.code||'—')+' · '+esc(r?pdfName(r.doc)+' · PDF '+r.pages.join(', '):'—')+' · '+tr('Edición local consultada 18/12/2026','Tokiko edizioaren kontsulta 2026/12/18')+'</p><p>'+esc(Object.fromEntries(owTasks())[ow.task]||'—')+' · '+esc(Object.fromEntries(owScopes())[ow.scope]||'—')+' · '+esc(Object.fromEntries(owStage())[ow.stage]||'—')+'</p><ol>'+owChecks.map(([k,a,b])=>'<li>'+tr(a,b)+' — '+esc(marks[ow.marks[k]||'pending'])+'</li>').join('')+'</ol><h3>'+tr('Incidencias','Gorabeherak')+'</h3><ul>'+result.issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul><p>'+esc(ext('ort1','#anvi'))+'<br>'+esc(r?ext(r.doc,'#page='+r.pages[0]):ext('ort4'))+'<br>'+esc(ext('ort5'))+'</p></article>'
}
function ortWorkPage(){
 const p=owProduct()
 return '<div id="ort-workflow"><div class="vw-screen noprint"><div class="vw-intro"><div><div class="eyebrow">'+tr('CIRCUITO DOCUMENTAL · PILOTO','AGIRIEN IBILBIDEA · PROBA')+'</div><p>'+tr('Equivalencias, variantes, fuentes y documentación. Pendiente de validación profesional; no se guarda un expediente.','Baliokidetasunak, aldaerak, iturriak eta agiriak. Profesionalak balioztatu behar du; ez da espedienterik gordetzen.')+'</p></div>'+btn('ow:reset',tr('Reiniciar','Berrabiarazi'),'mini')+'</div>'+owSearch()+(p?owComparison(p)+owDocs(p):'')+'</div>'+owPrint()+'</div>'
}
function owRefresh(focus=''){
 if(page!=='ortocircuito')return
 const target=$('#ort-workflow');if(target)target.outerHTML=ortWorkPage()
 if(focus)$(focus)?.focus?.({preventScroll:true})
}
function owLookup(value){
 const q=owNormalize(value);resetOrtWork(owCode(q)?{ortCode:q}:{})
 owRefresh('#owCode')
 if(!owCode(q)){const m=$('#owMessage');if(m)m.textContent=tr('Entrada descartada. Usa únicamente un código público actual o anterior.','Sarrera baztertuta. Erabili soilik egungo edo aurreko kode publiko bat.')}
}
function owInput(value){
 if(ow.submitted&&value!==ow.query){resetOrtWork();const el=$('#ort-workflow');if(el){owRefresh('#owCode');const input=$('#owCode');if(input)input.value=value}}
}
function ortWorkAction(a){
 if(a==='start')return go('ortocircuito')
 if(/^code-[A-Z]{3}\d{3}[A-Z]$/.test(a))return go('ortocircuito',{ortCode:a.slice(5)})
 if(page!=='ortocircuito')return
 if(a==='reset'){resetOrtWork();return owRefresh('#owCode')}
 if(/^pick-[A-Z]{3}\d{3}[A-Z]$/.test(a)){
  const match=owMatches(ow.submitted).find(x=>x.p.code.replace(' ','')===a.slice(5))
  if(!match)return
  ow.product=match.p.code;ow.variant=null;ow.task='';ow.scope='';ow.stage='';ow.visa='';ow.marks={};owRefresh('#owCompareHeading');$('#owCompareHeading')?.scrollIntoView?.({block:'start'})
 }
}
function ortWorkChange(el){
 if(page!=='ortocircuito'||!el.id.startsWith('ow'))return false
 const {id,value}=el
 if(id==='owVariant'){const p=owProduct();ow.variant=/^\d+$/.test(value)&&p&&variants(p)[+value]?+value:null;ow.visa='';ow.marks={}}
 else if(['owScope','owTask','owStage','owVisa'].includes(id)){const key=id.slice(2).toLowerCase(),options=({scope:owScopes,task:owTasks,stage:owStage,visa:owVisa})[key]();if(options.some(([v])=>v===value))ow[key]=value;ow.marks={}}
 else if(id.startsWith('owCheck-')){const k=id.slice(8);if(owChecks.some(x=>x[0]===k)&&owMarks().some(([v])=>v===value))ow.marks[k]=value}
 else return false
 owRefresh('#'+id);return true
}
