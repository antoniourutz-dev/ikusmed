'use strict'
// P2: a documentary review circuit, never an authorization, denial or treatment recommendation.
// Only a public CN and fixed-choice marks live in memory. No case text, persistence or submission.
const vwChecks=[
 ['identity','Identidad y presentación','Identitatea eta aurkezpena','CN, dosis, envase y forma farmacéutica contrastados en CIMA.','KN, dosia, ontzia eta forma farmazeutikoa CIMAn alderatuta.','cima'],
 ['authorized','Uso autorizado','Baimendutako erabilera','Consultar indicación y condiciones de uso en la ficha técnica de la presentación.','Aurkezpenaren fitxa teknikoan indikazioa eta erabilera-baldintzak kontsultatu.','cima'],
 ['funding','Financiación por indicación','Indikazioaren finantzaketa','Contrastar la resolución, restricciones y fecha aplicables en BIFIMED; no solo el estado general.','Alderatu aplikatu beharreko ebazpena, mugak eta data BIFIMEDen; ez soilik egoera orokorra.','bif'],
 ['edition','Edición y grupo de Euskadi','Euskadiko edizioa eta taldea','Confirmar en el PDF oficial que el grupo y la presentación elegidos corresponden al CN.','Egiaztatu PDF ofizialean hautatutako taldea eta aurkezpena KNari dagozkiola.','gv'],
 ['document','Informe y documentación','Txostena eta agiriak','Comprobar el informe si se exige, quién lo emite y la documentación de inicio o continuación.','Egiaztatu txostena eskatzen den, nork egiten duen eta hasierako edo jarraipeneko dokumentazioa.','gv'],
 ['conditions','Límites, renovación y excepciones','Mugak, berritzea eta salbuespenak','Revisar las condiciones concretas del grupo y qué plazos o excepciones constan en origen.','Berrikusi taldeko baldintza zehatzak eta iturrian jasotako epeak edo salbuespenak.','gv'],
 ['competence','Circuito y unidad competente','Ibilbidea eta unitate eskuduna','Confirmar el cauce de revisión con la unidad competente de Inspección o Farmacia si procede.','Egiaztatu berrikuspen-bidea dagokion Ikuskaritza edo Farmazia unitatearekin, hala badagokio.','rd']
]
const vwMarkValues=['pending','checked','issue','unknown']
const vwMarkLabels=()=>[['pending',tr('Pendiente','Egiteke')],['checked',tr('Cotejado sin discrepancia documental','Agiriak alderatuta, desadostasunik gabe')],['issue',tr('Discrepancia o falta documentación','Desadostasuna edo dokumentazioa falta da')],['unknown',tr('No puedo confirmarlo','Ezin dut baieztatu')]]
const vwStepLabels=()=>tr(['Presentación','Fuentes','Grupo de visado','Documentación'],['Aurkezpena','Iturriak','Bisatu-taldea','Agiriak'])
const vwScopeLabels=()=>[['',tr('Selecciona el ámbito','Hautatu esparrua')],['office',tr('Dispensación en oficina de farmacia','Farmazia-bulegoan ematea')],['other',tr('Farmacia hospitalaria u otro circuito especial','Ospitaleko farmazia edo beste ibilbide berezi bat')],['unknown',tr('No consta','Ez dago jasota')]]
const vwStageLabels=()=>[['',tr('Selecciona el momento','Hautatu unea')],['initial',tr('Inicio','Hasiera')],['continuation',tr('Continuación o renovación','Jarraipena edo berritzea')],['unknown',tr('No consta','Ez dago jasota')]]
const vwCN=c=>typeof c==='string'&&/^\d{6}$/.test(c)
function vwIndex(i){
 return Number.isInteger(i)&&i>=0&&index[i]?.source==='far-list'&&visaAvailable(index[i])&&Array.isArray(index[i].groups)?index[i]:null
}
function vwNew(o={}){
 const code=vwCN(o.visaCode)?o.visaCode:''
 const hint=Number.isInteger(o.visaEntry)&&vwIndex(o.visaEntry)?o.visaEntry:null
 return {step:1,code,hint,checkedCode:'',pending:false,sources:{cima:null,bif:null},entry:null,group:null,scope:'',stage:'',marks:{}}
}
let vw=vwNew()
function resetVisaWork(o){vw=vwNew(o)}
const vwLocalCurrent=(asOf=today())=>visaState.ok&&asOf<=visaReviewEnd()&&!statusMap['gv/med']?.changed
function vwGroup(s=vw){
 const entry=vwIndex(s.entry)
 return entry&&Number.isInteger(s.group)&&entry.groups[s.group]?{entry,g:entry.groups[s.group]}:null
}
function vwAccept(r,code){
 if(!r||r.error||!r.value||r.value.cn!==code||typeof r.value.name!=='string'||!r.value.name.trim()||!Number.isFinite(Date.parse(r.checkedAt)))
  return {error:r?.error||'format'}
 return {value:r.value,checkedAt:r.checkedAt,cached:!!r.cached}
}
function vwSourceGood(s,k){return !!s.sources[k]?.value&&s.sources[k].value.cn===s.checkedCode&&Number.isFinite(Date.parse(s.sources[k].checkedAt))}
function vwCimaLink(s=vw){
 const url=s.sources.cima?.value?.url
 return typeof url==='string'&&/^https:\/\/(?:cima\.aemps\.es|www\.ema\.europa\.eu|ema\.europa\.eu)\//i.test(url)?url:ext('far-cima')
}
function vwBifLink(s=vw){return vwCN(s.checkedCode||s.code)?makeBif(s.checkedCode||s.code):ext('far-bif')}
function vwGroupCodes(g){
 return [...new Set(g.packs.flatMap(p=>[...p.matchAll(/\bCN\s*[:.]?\s*(\d{6})\b/gi)].map(m=>m[1])))]
}
function vwCandidateIndices(s=vw){
 if(!visaState.ok)return []
 const active=s.sources.cima?.value?.active
 const byActive=active?new Set(bySubstance(active)):new Set()
 return index.map((x,i)=>({x,i})).filter(({x,i})=>x.source==='far-list'&&(i===s.hint||byActive.has(x)||catalogExact(x,s.checkedCode))).map(({i})=>i)
}
function vwAssess(s=vw){
 const codes=[],add=(id,es,basque)=>codes.push({id,text:tr(es,basque)})
 if(!vwCN(s.checkedCode))add('cn','Falta un código nacional contrastado.','Kontrastatutako kode nazionala falta da.')
 if(s.pending)add('loading','La consulta de fuentes está en curso.','Iturrien kontsulta martxan dago.')
 for(const [k,name] of [['cima','CIMA'],['bif','BIFIMED']])if(!vwSourceGood(s,k))add(k,name+': lectura automática no disponible o sin correspondencia exacta. Contrastarla directamente.',''+name+': irakurketa automatikoa ez dago erabilgarri edo ez dator zehazki bat. Egiaztatu zuzenean.')
 const b=s.sources.bif?.value
 if(b&&bifEditionRelation(b.edition)!=='same')codes.push({id:'bif-edition',text:bifEditionMessage(b.edition)})
 const c=s.sources.cima?.value
 if(c&&(c.suspended||c.revoked))add('product-status','CIMA indica suspensión o revocación: revisar estado en origen.','CIMAk etendura edo ezeztapena adierazten du: egiaztatu jatorrian.')
 if(c?.market===false)add('market','CIMA indica que no se comercializa: revisar la presentación y la situación en origen.','CIMAk ez dela merkaturatzen adierazten du: egiaztatu aurkezpena eta egoera jatorrian.')
 if(!vwLocalCurrent())add('edition-state','Edición vasca no comprobada o pendiente de revisión/posible cambio.','Euskadiko edizioa egiaztatu gabe, berrikusteko edo balizko aldaketarekin.')
 const selected=vwGroup(s)
 if(!selected)add('group','Falta seleccionar y contrastar el grupo del listado vasco.','Euskadiko zerrendako taldea hautatu eta alderatzea falta da.')
 else{
  const explicit=vwGroupCodes(selected.g)
  if(explicit.length&&!explicit.includes(s.checkedCode))add('group-code','Los CN explícitos del grupo no incluyen el código consultado. Contrastar el original.','Taldeko KN esplizituetan ez dago kontsultatutakoa. Egiaztatu jatorrizkoa.')
  const activeMatches=c?.active?bySubstance(c.active):[]
  if(activeMatches.length&&!activeMatches.includes(selected.entry)&&!explicit.includes(s.checkedCode))add('active-mismatch','La selección no coincide con los principios activos identificados; contrastar el original.','Hautaketa ez dator bat identifikatutako printzipio aktiboekin; egiaztatu jatorrizkoa.')
  if(!selected.g.notes.length)add('group-notes','El extracto de este grupo no contiene indicación. No extrapolar de otras filas.','Talde honen laburpenean ez dago indikaziorik. Ez aplikatu beste errenkadetakoa.')
 }
 if(s.checkedCode==='723346')add('known-conflict','Hay una discrepancia documental señalada en la ficha local de esta presentación; requiere contraste específico con Farmacia.','Aurkezpen honetako tokiko fitxan dokumentu-desadostasuna adierazita dago; Farmaziarekin berariaz alderatu behar da.')
 if(s.scope!=='office')add('scope','El circuito ordinario de oficina de farmacia no está confirmado. No extrapolar a circuitos especiales.','Farmazia-bulegoko ohiko ibilbidea ez dago baieztatuta. Ez aplikatu ibilbide bereziei.')
 if(!['initial','continuation'].includes(s.stage))add('stage','Falta confirmar inicio o continuación.','Hasiera edo jarraipena baieztatzea falta da.')
 const pending=vwChecks.filter(([k])=>s.marks[k]!=='checked')
 if(pending.length)add('marks',pending.length+' '+(pending.length===1?'comprobación documental sin cerrar.':'comprobaciones documentales sin cerrar.'),pending.length+' agiri-egiaztapen osatu gabe.')
 return {complete:codes.length===0,issues:codes,pending,marked:vwChecks.length-pending.length}
}
function vwCheckLink(k){
 if(k==='cima')return vwCimaLink()
 if(k==='bif')return vwBifLink()
 if(k==='gv'){const s=vwGroup();return s?ext('far-list','#page='+s.g.p):ext('far-gv')}
 return ext('far-rd','#a2')
}
function vwCheckRows(keys){
 return '<div class="vw-checks">'+vwChecks.filter(r=>keys.includes(r[0])).map(([k,es,basque,help,helpEU,ref])=>{
  const choices=vwMarkLabels(),current=vw.marks[k]||'pending'
  const title=tr(es,basque)
  return '<section class="vw-check"><div><h3>'+title+'</h3><p>'+tr(help,helpEU)+'</p>'+link(vwCheckLink(ref),tr('Abrir fuente','Ireki iturria')+' ↗','textbtn')+'</div>'+
  select('vwCheck-'+k,choices,current,title)+'</section>'
 }).join('')+'</div>'
}
function vwSteps(){
 return '<div id="vwSteps" class="vw-steps noprint" aria-label="'+tr('Pasos del circuito','Ibilbideko urratsak')+'">'+vwStepLabels().map((t,i)=>{
  const n=i+1,disabled=n>1&&!vwCN(vw.checkedCode)||vw.pending&&n>2
  return btn('visa:step-'+n,'<span>'+n+'</span><b>'+t+'</b>','vw-step-tab'+(n===vw.step?' current':''),(n===vw.step?'aria-current="step" ':'')+(disabled?'disabled':''))
 }).join('')+'</div>'
}
function vwNavigation(next){
 return '<div class="vw-navigation noprint">'+(vw.step>1?btn('visa:step-'+(vw.step-1),tr('← Anterior','← Aurrekoa'),'mini'):'')+
 (next?btn('visa:step-'+next,tr('Siguiente →','Hurrengoa →'),'primary',vw.pending?'disabled':''):'')+'</div>'
}
function vwPresentation(){
 const hint=vwIndex(vw.hint)
 return '<section class="box vw-block"><h2 id="vwHeading" tabindex="-1">'+tr('Identificar la presentación','Aurkezpena identifikatzea')+'</h2><p>'+tr('Introduce únicamente el código público de seis cifras de la presentación. No introduzcas DNI, TIS, informes ni datos clínicos.','Sartu aurkezpenaren sei zifrako kode publikoa soilik. Ez sartu NANik, OTIrik, txostenik edo datu klinikorik.')+'</p>'+
 (hint?info(tr('Referencia de catálogo seleccionada: ','Hautatutako katalogo-erreferentzia: ')+esc(hint.term)+' · PDF '+hint.page+'. '+tr('Todavía no se ha confirmado una presentación.','Oraindik ez da aurkezpenik baieztatu.')):'')+
 '<form id="vwForm" class="vw-cn-form noprint" novalidate><label class="field"><span>'+tr('Código nacional (CN)','Kode nazionala (KN)')+'</span><input id="vwCode" type="text" inputmode="numeric" maxlength="32" autocomplete="off" spellcheck="false" aria-describedby="vwInputMessage" value="'+esc(vw.code)+'" placeholder="694840"></label><button class="primary">'+tr('Contrastar CIMA y BIFIMED','Alderatu CIMA eta BIFIMED')+'</button></form><p id="vwInputMessage" role="status" class="meta"></p>'+
 '<div class="actions noprint">'+link(ext('far-cima'),tr('Buscar el CN en CIMA','Bilatu KNa CIMAn')+' ↗','mini')+btn('cat:far',tr('Buscar por principio activo en el catálogo','Bilatu printzipio aktiboa katalogoan'),'mini')+'</div>'+
 '<p class="meta">'+tr('El circuito está limitado a medicamentos. Para dietéticos o situaciones especiales consulta el apartado correspondiente.','Ibilbidea sendagaietara mugatzen da. Dietetikoetarako edo egoera berezietarako kontsultatu dagokion atala.')+'</p></section>'
}
function vwSourceCard(k){
 const r=vw.sources[k],isCima=k==='cima',name=isCima?'AEMPS · CIMA':'Ministerio de Sanidad · BIFIMED'
 const href=isCima?vwCimaLink():vwBifLink()
 let body=vw.pending?busy():info(tr('Lectura no disponible. No equivale a exclusión o denegación.','Irakurketa ez dago erabilgarri. Ez du baztertzea edo ukatzea esan nahi.'),true)
 if(r?.value){
  const v=r.value
  const rows=isCima?[[tr('Registro','Erregistroa'),v.registro],[tr('Principio activo','Printzipio aktiboa'),v.active],[tr('Comercialización','Merkaturatzea'),presentBool(v.market)]]:[[tr('Nomenclátor','Izendegia'),v.edition],[tr('Estado','Egoera'),v.nomenclature],[tr('Financiación general','Finantzaketa orokorra'),v.status],[tr('Restricciones','Murrizketak'),v.restricted]]
  body=checkedAt(r)+'<h3 lang="es">'+esc(v.name)+'</h3><div class="results">'+rows.map(([t,d])=>dataRow(t,d||tr('Sin dato','Daturik ez'))).join('')+'</div>'
  if(isCima&&(v.revoked||v.suspended))body+=info(tr('Suspensión o revocación indicada por CIMA. Verifica el estado en la fuente.','CIMAk etendura edo ezeztapena adierazi du. Egiaztatu egoera iturrian.'),true)
  if(!isCima){
   body+=bifEditionNotice(v.edition)+info(tr('La financiación general no acredita una indicación concreta. Consulta la resolución completa.','Finantzaketa orokorrak ez du indikazio zehatzik egiaztatzen. Kontsultatu ebazpen osoa.'))
   if(Array.isArray(v.indications)&&v.indications.length)body+='<details><summary>'+tr('Resoluciones leídas (extracto)','Irakurritako ebazpenak (laburpena)')+'</summary><div lang="es">'+v.indications.map(row=>'<p>'+esc(row?.[0])+'</p><b>'+esc(row?.[1])+'</b><p>'+esc(row?.[2])+'</p>').join('<hr>')+'</div></details>'
   else body+='<p class="meta">'+tr('La lectura automática no muestra resoluciones específicas. No inferir cobertura por este motivo.','Irakurketa automatikoan ez dago ebazpen zehatzik. Ez ondorioztatu estaldurarik horregatik.')+'</p>'
  }
 }else if(r?.error)body+='<p class="meta">'+esc(errorText(r))+'</p>'
 return '<section class="box vw-source"><div class="vw-source-head"><b>'+name+'</b><small>CN '+esc(vw.checkedCode)+'</small></div>'+body+
 '<div class="actions">'+link(href,isCima?tr('Ficha técnica en CIMA','Fitxa teknikoa CIMAn')+' ↗':tr('Resolución completa en BIFIMED','Ebazpen osoa BIFIMEDen')+' ↗','mini')+'</div></section>'
}
function vwSources(){
 return '<section class="vw-block"><h2 id="vwHeading" tabindex="-1">'+tr('Contrastar las dos fuentes por separado','Bi iturriak bereiz alderatzea')+'</h2><p>'+tr('La lectura identifica documentos públicos. La indicación autorizada y la indicación financiada requieren cotejo profesional separado.','Irakurketak agiri publikoak identifikatzen ditu. Baimendutako indikazioa eta finantzatutakoa bereiz alderatu behar ditu profesionalak.')+'</p>'+
 '<div class="vw-source-grid">'+vwSourceCard('cima')+vwSourceCard('bif')+'</div>'+
 (vw.checkedCode==='723346'?info(tr('Referencia de discrepancia documental en IkusMed para este CN; consulta ambas fuentes y no concluyas automáticamente.','IkusMedek KN honetarako dokumentu-desadostasunaren erreferentzia du; kontsultatu bi iturriak eta ez atera ondorio automatikorik.'),true)+quickCard('far-ozempic',tr('Ver discrepancia documentada','Ikusi dokumentatutako desadostasuna')):'')+
 '<div class="box vw-block">'+vwCheckRows(['identity','authorized','funding'])+'</div>'+vwNavigation(3)+'</section>'
}
function vwEntryOptions(){
 const candidates=new Set(vwCandidateIndices())
 const rows=index.map((x,i)=>({x,i})).filter(({x})=>x.source==='far-list')
 const opt=({x,i})=>'<option value="'+i+'" '+(vw.entry===i?'selected':'')+'>'+esc(x.term+' · PDF '+x.page)+'</option>'
 return '<label class="select"><span>'+tr('Entrada del índice','Aurkibideko sarrera')+'</span><select id="vwEntry" aria-label="'+tr('Entrada del índice','Aurkibideko sarrera')+'"><option value="">'+tr('Selecciona una entrada','Hautatu sarrera')+'</option>'+
 (candidates.size?'<optgroup label="'+tr('Coincidencias orientativas · no confirmadas','Orientaziozko emaitzak · baieztatu gabe')+'">'+rows.filter(x=>candidates.has(x.i)).map(opt).join('')+'</optgroup>':'')+
 '<optgroup label="'+tr('Resto del listado','Zerrendako besteak')+'">'+rows.filter(x=>!candidates.has(x.i)).map(opt).join('')+'</optgroup></select></label>'
}
function vwGroups(){
 const x=vwIndex(vw.entry),selected=vwGroup()
 let detail=''
 if(x)detail=select('vwGroup',[['',tr('Selecciona un grupo de presentaciones','Hautatu aurkezpen-taldea')],...x.groups.map((g,i)=>[String(i),tr('Grupo ','Taldea ')+(i+1)+' · PDF '+visaPages(g)+' · '+visaTitle(g)])],vw.group==null?'':String(vw.group),tr('Grupo de presentaciones','Aurkezpen-taldea'))
 if(selected){
  const exact=vwGroupCodes(selected.g)
  detail+=info(exact.includes(vw.checkedCode)?tr('El CN figura explícitamente en este grupo. Aun así, contrasta la presentación y las condiciones completas.','KNa talde honetan esplizituki ageri da. Hala ere, egiaztatu aurkezpena eta baldintza guztiak.'):exact.length?tr('Los CN explícitos del grupo no incluyen el CN consultado. No utilices la coincidencia como confirmación.','Taldeko KN esplizituetan ez dago kontsultatutakoa. Ez erabili bat-etortzea baieztapen gisa.'):tr('No hay CN explícito en el extracto de este grupo. Confirma la dosis, el envase y la presentación en la fuente original.','Talde honen laburpenean ez dago KN espliziturik. Egiaztatu dosia, ontzia eta aurkezpena jatorrizko iturrian.'),!exact.includes(vw.checkedCode))+
   '<div class="vw-group">'+visaSection(selected.g,vw.group,selected.entry)+'</div>'
 }
 return '<section class="box vw-block"><h2 id="vwHeading" tabindex="-1">'+tr('Localizar el grupo en el listado vasco','Taldea Euskadiko zerrendan bilatzea')+'</h2><p>'+tr('Un principio activo o nombre comercial puede tener varios grupos. Selecciona solo el que hayas contrastado; no se selecciona automáticamente.','Printzipio aktibo edo izen komertzial batek hainbat talde izan ditzake. Hautatu soilik egiaztatutakoa; ez da automatikoki hautatzen.')+'</p>'+visaNotice()+
 (visaState.ok?vwEntryOptions()+detail:info(tr('El catálogo local está indisponible. Abre el listado oficial; no se inferirá el grupo.','Tokiko katalogoa ez dago erabilgarri. Ireki zerrenda ofiziala; ez da talderik ondorioztatuko.'),true))+
 vwCheckRows(['edition'])+vwNavigation(4)+'</section>'
}
function vwSummary(){
 const result=vwAssess(),selected=vwGroup()
 return '<section class="vw-result '+(result.complete?'reviewed':'attention')+'" aria-live="polite"><div class="vw-result-head"><h3>'+tr('Estado de la comprobación','Egiaztapenaren egoera')+'</h3><b>'+result.marked+' / '+vwChecks.length+' '+tr('marcas de cotejo','alderatze-markak')+'</b></div>'+
 '<strong>'+ (result.complete?tr('Cotejo documental marcado · requiere revisión profesional','Agirien alderatzea markatuta · profesionalak berrikusi behar du'):tr('Comprobación incompleta o con incidencias','Egiaztapen osatu gabea edo gorabeherekin'))+'</strong>'+
 (result.issues.length?'<ul>'+result.issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul>':'')+
 '<p>'+tr('Estas marcas no acreditan el cumplimiento de los requisitos de un caso. IkusMed no autoriza, deniega ni tramita el visado. La Administración sanitaria competente revisa y decide según su procedimiento.','Marka hauek ez dute kasu baten baldintzak betetzen direnik egiaztatzen. IkusMedek ez du bisaturik baimentzen, ukatzen edo izapidetzen. Administrazio sanitario eskudunak bere prozeduraren arabera berrikusten eta erabakitzen du.')+'</p>'+
 '<div class="actions noprint">'+btn('print',tr('Imprimir comprobaciones genéricas','Inprimatu egiaztapen orokorrak'),'primary')+sourceBtn('far-rd','RD 618/2007 · art. 2.3–4','#a2')+btn('go:dir',tr('Consultar directorio de Inspección','Kontsultatu Ikuskaritzako direktorioa'),'mini')+'</div></section>'
}
function vwDocuments(){
 return '<section class="box vw-block"><h2 id="vwHeading" tabindex="-1">'+tr('Documentación, alcance y excepciones','Agiriak, esparrua eta salbuespenak')+'</h2><p>'+tr('El visado contrasta las condiciones de uso autorizadas y la financiación según el procedimiento sanitario competente. No determina automáticamente la duración ni la renovación.','Bisatuak baimendutako erabilera-baldintzak eta finantzaketa alderatzen ditu prozedura sanitario eskudunaren arabera. Ez ditu iraupena edo berritzea automatikoki zehazten.')+'</p>'+
 '<div class="vw-form">'+select('vwScope',vwScopeLabels(),vw.scope,tr('Ámbito de dispensación','Ematearen esparrua'))+select('vwStage',vwStageLabels(),vw.stage,tr('Momento del procedimiento','Prozeduraren unea'))+'</div>'+
 (vw.scope&&vw.scope!=='office'?info(tr('El circuito de oficina de farmacia no cubre automáticamente otros supuestos. Contrasta el artículo 2.4 y la vía específica.','Farmazia-bulegoko ibilbideak ez ditu beste kasuak automatikoki estaltzen. Egiaztatu 2.4 artikulua eta bide zehatza.'),true)+'<div class="actions">'+sourceBtn('far-rd','RD 618/2007 · art. 2.4','#a2')+btn('go:far',tr('Consultar Farmacia','Kontsultatu Farmazia'),'mini')+'</div>':'')+
 '<p class="meta">'+tr('No hay un plazo único deducible del CN. Comprueba en la fuente si existen hitos de inicio, continuación o renovación. La fecha orientativa de recogida de e-Rezeta no es un plazo legal de resolución.','Ezin da KNtik epe bakarra ondorioztatu. Egiaztatu iturrian hasierako, jarraipeneko edo berritzeko mugarririk dagoen. e-Rezetan sendagaia jasotzeko orientazio-data ez da legezko ebazpen-epea.')+'</p>'+
 vwCheckRows(['document','conditions','competence'])+vwSummary()+vwNavigation(0)+'</section>'
}
function vwPrintSheet(){
 const result=vwAssess(),group=vwGroup(),labels=Object.fromEntries(vwMarkLabels())
 const links=[['CIMA',vwCimaLink()],['BIFIMED',vwBifLink()],['Gobierno Vasco',group?ext('far-list','#page='+group.g.p):ext('far-gv')],['BOE · RD 618/2007',ext('far-rd','#a2')]]
 return '<article class="vw-print printonly"><h2>'+tr('Lista documental genérica de visado','Bisatuaren agiri-zerrenda orokorra')+'</h2><p>'+tr('Piloto pendiente de validación profesional. Sin datos identificables. No es autorización, denegación ni documento de expediente.','Profesionalak balioztatu beharreko proba. Identifikatzeko daturik gabe. Ez da baimena, ukapena edo espediente-agiria.')+'</p>'+
 '<p>CN '+esc(vw.checkedCode||'—')+(group?' · '+esc(group.entry.term)+' · PDF '+visaPages(group.g):'')+'</p>'+
 '<p>'+tr('Edición local','Tokiko edizioa')+' · '+esc(visaState.ok?visaManifest.edition:'—')+'</p>'+
 '<p>'+tr('Nomenclátor indicado por BIFIMED','BIFIMEDek adierazitako izendegia')+' · '+esc(vw.sources.bif?.value?.edition||'—')+'</p>'+
 '<p>'+tr('Ámbito','Esparrua')+' · '+esc(Object.fromEntries(vwScopeLabels())[vw.scope]||'—')+' · '+tr('Momento','Unea')+' · '+esc(Object.fromEntries(vwStageLabels())[vw.stage]||'—')+'</p>'+
 '<p>'+['cima','bif'].map(k=>k.toUpperCase()+': '+(vwSourceGood(vw,k)?esc(stamp(vw.sources[k].checkedAt)):tr('lectura no disponible','irakurketa ez dago erabilgarri'))).join(' · ')+'</p>'+
 '<ol>'+vwChecks.map(([k,a,b])=>'<li>'+tr(a,b)+' — '+esc(labels[vw.marks[k]||'pending'])+'</li>').join('')+'</ol>'+
 '<h3>'+tr('Pendientes e incidencias','Egiteke daudenak eta gorabeherak')+'</h3>'+ (result.issues.length?'<ul>'+result.issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul>':'<p>'+tr('Cotejo marcado; revisión profesional pendiente.','Alderatzea markatuta; profesionalaren berrikuspena egiteke.')+'</p>')+
 '<h3>'+tr('Fuentes oficiales','Iturri ofizialak')+'</h3><ul>'+links.map(([name,url])=>'<li>'+esc(name)+' · '+esc(url)+'</li>').join('')+'</ul></article>'
}
function visaWorkPage(){
 return '<div id="visa-workflow"><div class="vw-screen noprint"><div class="vw-intro"><div><div class="eyebrow">'+tr('CIRCUITO DOCUMENTAL · PILOTO','AGIRIEN IBILBIDEA · PROBA')+'</div><p>'+tr('Una presentación, tres fuentes y una lista de comprobación. Piloto pendiente de validación profesional; no decide visados ni guarda expedientes.','Aurkezpen bat, hiru iturri eta egiaztapen-zerrenda bat. Profesionalak balioztatu beharreko proba; ez du bisaturik erabakitzen edo espedienterik gordetzen.')+'</p></div>'+btn('visa:reset',tr('Reiniciar','Berrabiarazi'),'mini')+'</div>'+
 (vwCN(vw.checkedCode)?'<div class="vw-current-cn">CN '+esc(vw.checkedCode)+' · '+esc(vw.sources.cima?.value?.name||tr('Identidad sin confirmar','Identitatea baieztatu gabe'))+'</div>':'')+
 vwSteps()+(vw.step===2?vwSources():vw.step===3?vwGroups():vw.step===4?vwDocuments():vwPresentation())+'</div>'+vwPrintSheet()+'</div>'
}
function visaWorkRefresh(focus=''){
 if(page!=='visado')return
 const target=$('#visa-workflow')
 if(target)target.outerHTML=visaWorkPage()
 if(focus)$(focus)?.focus?.({preventScroll:true})
}
async function visaWorkLookup(value){
 const code=typeof value==='string'?value.trim():''
 if(!vwCN(code)){
  resetVisaWork()
  visaWorkRefresh('#vwCode')
  const msg=$('#vwInputMessage')
  if(msg)msg.textContent=tr('Introduce exactamente seis cifras de un código nacional público. Se ha descartado la entrada.','Sartu zehazki kode nazional publiko baten sei zifrak. Sarrera baztertu da.')
  return
 }
 const snapshot=vwNew({visaCode:code,visaEntry:vw.hint})
 snapshot.checkedCode=code;snapshot.step=2;snapshot.pending=true;vw=snapshot
 visaWorkRefresh('#vwHeading')
 const [cima,bif]=await Promise.all(['cima','bif'].map(k=>live(k+'/'+code)))
 if(vw!==snapshot||page!=='visado')return
 snapshot.sources={cima:vwAccept(cima,code),bif:vwAccept(bif,code)};snapshot.pending=false
 visaWorkRefresh('#vwHeading')
}
function visaWorkInput(value){
 if(vw.code&&value!==vw.code){
  resetVisaWork({visaEntry:vw.hint})
  const steps=$('#vwSteps'),msg=$('#vwInputMessage')
  if(steps)steps.outerHTML=vwSteps()
  if(msg)msg.textContent=tr('Cambio de código: se han descartado las comprobaciones anteriores.','Kode-aldaketa: aurreko egiaztapenak baztertu dira.')
 }
}
function vwClearMark(...keys){for(const k of keys)delete vw.marks[k]}
function visaWorkChange(el){
 if(page!=='visado'||!el.id.startsWith('vw'))return false
 const {id,value}=el
 if(id==='vwEntry'){
  vw.entry=/^\d+$/.test(value)&&vwIndex(+value)?+value:null;vw.group=null;vw.stage='';vwClearMark('edition','document','conditions','competence')
 }else if(id==='vwGroup'){
  const x=vwIndex(vw.entry);vw.group=/^\d+$/.test(value)&&x?.groups[+value]?+value:null;vw.stage='';vwClearMark('edition','document','conditions','competence')
 }else if(id==='vwScope'){
  vw.scope=vwScopeLabels().some(([v])=>v===value)?value:'';vwClearMark('document','conditions','competence')
 }else if(id==='vwStage'){
  vw.stage=vwStageLabels().some(([v])=>v===value)?value:'';vwClearMark('document','conditions','competence')
 }else if(id.startsWith('vwCheck-')){
  const key=id.slice(8)
  if(vwChecks.some(r=>r[0]===key)&&vwMarkValues.includes(value))vw.marks[key]=value
 }else return false
 visaWorkRefresh('#'+id);return true
}
function visaWorkAction(b){
 if(b==='start')return go('visado')
 if(/^entry-\d+$/.test(b))return go('visado',{visaEntry:+b.slice(6)})
 if(/^cn-\d{6}$/.test(b))return go('visado',{visaCode:b.slice(3)})
 if(page!=='visado')return
 if(b==='reset'){resetVisaWork();return visaWorkRefresh('#vwCode')}
 if(/^step-[1-4]$/.test(b)){
  const step=+b.slice(5)
  if(step>1&&!vwCN(vw.checkedCode)||vw.pending&&step>2)return
  vw.step=step;visaWorkRefresh(step===1?'#vwCode':'#vwHeading')
 }
}
