'use strict'
// P2: documentary routing aid. No record, patient information, clinical decision or submission.
const dwModes=()=>[['',tr('Selecciona el ámbito de atención','Hautatu arretaren esparrua')],['public',tr('Centro público de Euskadi o SNS fuera de Euskadi','Euskadiko zentro publikoa edo Euskaditik kanpoko OSN')],['concert',tr('Centro o prestación concertada','Itunpeko zentroa edo prestazioa')],['private',tr('Centro privado excepcional','Salbuespenezko zentro pribatua')],['eu',tr('Asistencia programada en otro país UE/EEE','EB/EEEko beste herrialde batean programatutako arreta')],['travel',tr('Desplazamiento no sanitario por derivación','Deribazioagatiko garraio ez-sanitarioa')],['transport',tr('Transporte sanitario','Garraio sanitarioa')]]
const dwTerritories=()=>[['',tr('Sin confirmar','Baieztatu gabe')],['gip','Gipuzkoa'],['ara','Araba / Álava'],['biz','Bizkaia'],['other',tr('Otro territorio','Beste lurralde bat')]]
const dwOsis=()=>[['',tr('OSI sin confirmar','ESIa baieztatu gabe')],['donostia','Donostialdea'],['bidasoa','Bidasoa'],['tolosa','Tolosaldea'],['goierri','Goierri-Alto Urola'],['debabarrena','Debabarrena / Bajo Deba'],['debagoiena','Debagoiena / Alto Deba'],['other',tr('Otra organización','Beste erakunde bat')]]
const dwStages=()=>[['',tr('Sin confirmar','Baieztatu gabe')],['before',tr('Antes de recibir asistencia','Arreta jaso aurretik')],['continuation',tr('Continuación de una prestación','Prestazio baten jarraipena')],['after',tr('Ya recibió asistencia o realizó el gasto','Arreta jaso edo gastua egin du')]]
const dwReferral=()=>[['',tr('No consta','Ez dago jasota')],['documented',tr('Derivación facultativa documentada','Fakultatiboaren deribazioa agiri bidez jasota')],['self',tr('Petición propia / sin derivación confirmada','Norberaren eskaera / deribazioa baieztatu gabe')]]
const dwMarks=()=>[['pending',tr('Pendiente','Egiteke')],['checked',tr('Cotejado documentalmente','Agiriak alderatuta')],['issue',tr('Incidencia o falta un dato','Gorabehera edo datua falta da')],['unknown',tr('No se puede confirmar','Ezin da baieztatu')]]
const dwChecks=[
 ['origin','Origen, territorio y destino','Jatorria, lurraldea eta helmuga','Confirmar origen facultativo, adscripción, tipo de centro y destino real en la documentación oficial.','Egiaztatu fakultatiboaren jatorria, atxikipena, zentro mota eta benetako helmuga agiri ofizialetan.','rei1'],
 ['scope','Prestación y protocolo aplicable','Prestazioa eta protokolo aplikagarria','Confirmar contrato, técnica, indicación, exclusiones y versión aplicable sin introducir aquí información clínica.','Egiaztatu kontratua, teknika, indikazioa, salbuespenak eta bertsio aplikagarria hemen informazio klinikorik sartu gabe.','rei6'],
 ['authorization','Competencia y autorización','Eskumena eta baimena','Contrastar unidad que autoriza, orden de asistencia, visado o excepción documentada; no confundir centro autorizado con centro concertado.','Egiaztatu unitate baimentzailea, arreta-agindua, bisatua edo agiri bidezko salbuespena; ez nahasi zentro baimendua eta itunpeko zentroa.','rei2'],
 ['papers','Documentación y registro','Agiriak eta erregistroa','Comprobar el formulario y los justificantes que correspondan al trámite en la sede o expediente autorizado.','Egiaztatu izapideko inprimakia eta frogagiriak egoitza elektronikoan edo baimendutako espedientean.','rei4'],
 ['continuity','Continuidad y seguimiento','Jarraipena eta segimendua','Revisar límites, autorización de continuidad, fecha de resolución y justificantes según el procedimiento; no reiniciar límites automáticamente.','Berrikusi mugak, jarraipen-baimena, ebazpen-data eta frogagiriak prozeduraren arabera; ez berrabiarazi mugak automatikoki.','rei3']
]
function dwNew(o={}){
 const hint=concertEntries.some(x=>x.id===o.derivEntry)?o.derivEntry:''
 return {mode:hint?'concert':'',territory:'',osi:'',stage:'',referral:'',entry:'',hint,marks:{}}
}
let dw=dwNew()
function resetDerivWork(o){dw=dwNew(o)}
const dwEntry=(s=dw)=>s.mode==='concert'&&s.territory==='gip'?concertEntries.find(e=>e.id===s.entry)||null:null
const dwSourceCurrent=()=>today()<=calendarLimit(byId['rei-autorizacion'])&&!['gv/ins','boe/ort1','boe/rei6','boe/rei7'].some(k=>statusMap[k]?.changed)
function dwAssess(s=dw){
 const issues=[],add=(id,a,b)=>issues.push({id,text:tr(a,b)}),e=dwEntry(s)
 if(!s.mode)add('mode','Falta identificar la modalidad de atención.','Arreta-modalitatea identifikatzea falta da.')
 if(!s.stage)add('stage','Falta determinar el momento de la solicitud.','Eskaeraren unea zehaztea falta da.')
 if(!s.territory||s.territory==='other')add('territory','Falta confirmar la Delegación Territorial o administración competente.','Lurralde Ordezkaritza edo administrazio eskuduna baieztatzea falta da.')
 if(s.stage!=='after'&&s.referral!=='documented')add('referral','No consta una derivación facultativa documentada; contraste necesario.','Ez dago fakultatiboaren deribazioa agiri bidez jasota; egiaztatu behar da.')
 if(s.mode==='concert'){
  if(s.territory!=='gip')add('locality','El índice documental de conciertos corresponde a Gipuzkoa; no se aplica a otros territorios.','Itunen agiri-aurkibidea Gipuzkoari dagokio; ez da beste lurraldeetan aplikatzen.')
  if(s.territory==='gip'&&(!s.osi||s.osi==='other'))add('osi','Falta confirmar la OSI o la organización de origen.','ESIa edo jatorrizko erakundea baieztatzea falta da.')
  if(!e)add('entry','Falta una prestación identificada y un protocolo confirmado.','Prestazioa identifikatzea eta protokoloa baieztatzea falta da.')
  if(e?.group)add('historical','La guía de abril de 2023 es histórica: no confirma contratos, destino ni exención de visado actuales.','2023ko apirileko gida historikoa da: ez ditu egungo kontratuak, helmuga edo bisatu-salbuespena baieztatzen.')
  if(e&&!e.group)add('validation','La instrucción de logopedia de 2025 está pendiente de validación y confirmación de vigencia; no se dispone de un enlace público confirmado al original.','2025eko logopediaren jarraibidea balioztatu eta indarraldia baieztatzeko dago; jatorrizkorako esteka publiko baieztaturik ez dago.')
  add('protocol','Confirmar el protocolo y la autorización actuales de esta técnica con la unidad competente.','Egiaztatu teknika honen egungo protokoloa eta baimena unitate eskudunarekin.')
 }
 if(!dwSourceCurrent())add('edition','Posible modificación o revisión vencida de la fuente general. Contrastar la sede y normativa.','Iturri orokorraren balizko aldaketa edo berrikuspen-epea amaituta. Egiaztatu egoitza eta araudia.')
 if(s.mode==='travel'&&s.referral==='self')add('travel','La Directriz 1/2026 excluye la derivación a petición propia; no se presume derecho a ayudas.','1/2026 Jarraibideak norberaren eskariz egindako deribazioa baztertzen du; ez da laguntzetarako eskubiderik ondorioztatzen.')
 if(s.stage==='after')add('after','La atención ya recibida no se convierte automáticamente en una autorización previa o reintegro.','Jasotako arreta ez da automatikoki aurretiko baimen edo itzulketa bihurtzen.')
 const pending=dwChecks.filter(([k])=>s.marks[k]!=='checked')
 if(pending.length)add('marks',pending.length+' comprobaciones pendientes o con incidencias.',pending.length+' egiaztapen egiteko edo gorabeherekin.')
 return {issues,marked:dwChecks.length-pending.length,complete:!issues.length}
}
function dwOsiRows(e,s=dw){
 const keys={donostia:/donostialdea/,bidasoa:/bidasoa/,tolosa:/tolosaldea|tolosa/,goierri:/goierri|alto urola/,debabarrena:/bajo deba|debabarrena/,debagoiena:/alto deba|debagoiena/}
 const re=keys[s.osi]
 return e?.group&&re?e.rows.filter(row=>re.test(norm(row.join(' ')))):[]
}
function dwRoute(s=dw){
 const a=(title,body,cards,refs)=>({title,body,cards,refs})
 if(!s.mode||!s.stage)return a(tr('Identificar primero la vía','Lehenik bidea identifikatu'),tr('Selecciona modalidad y momento. No se asigna automáticamente un centro ni existe una autorización por marcar datos.','Hautatu modalitatea eta unea. Ez da automatikoki zentrorik esleitzen eta datuak markatzeak ez du baimenik ematen.'),[],['rei1'])
 if(s.mode==='travel')return a(tr('Ayudas de desplazamiento no sanitario','Garraio ez-sanitariorako laguntzak'),tr('Es un procedimiento distinto de autorizar la asistencia, sujeto a derivación previa y requisitos de la Directriz 1/2026. Contrasta la autorización, fecha de solicitud y justificantes; no presupongas cobertura del acompañante.','Arreta baimentzeko prozeduraz bestelakoa da; aurretiko deribazioa eta 1/2026 Jarraibidearen baldintzak bete behar dira. Egiaztatu baimena, eskaera-data eta frogagiriak; ez aurresuposatu laguntzailearen estaldura.'),['via-vigencia','via-derivacion','via-justificantes','rei-acompanante'],['rei5','rei3'])
 if(s.mode==='transport')return a(tr('Transporte sanitario','Garraio sanitarioa'),tr('Contrasta indicación por el facultativo responsable y el circuito de transporte de la organización competente. Diferencia transporte sanitario de ayudas por desplazamiento ordinario.','Egiaztatu fakultatibo arduradunaren indikazioa eta erakunde eskudunaren garraio-ibilbidea. Bereizi garraio sanitarioa eta ohiko joan-etorrietarako laguntzak.'),['rei-transporte','rei-dialisis'],['rei1','rei6'])
 if(s.mode==='eu')return a(tr('Asistencia programada transfronteriza','Mugaz gaindiko arreta programatua'),tr('La TSE no es la autorización para viajar a recibir tratamiento. Revisa la vía aplicable y si la técnica requiere autorización previa; el reintegro transfronterizo tiene procedimiento propio.','OETa ez da tratamendua jasotzera bidaiatzeko baimena. Berrikusi aplikatu beharreko bidea eta teknikak aurretiko baimena behar duen; mugaz gaindiko itzulketak bere prozedura du.'),['rei-europa','rei-frontera','rei-reembolso-ue'],['rei7','rei8'])
 if(s.stage==='after')return a(tr('Revisar la vía de reintegro','Itzulketa-bidea berrikusi'),tr('Si ya hubo asistencia o gasto, identifica el supuesto admitido en el procedimiento 060860, documentos y plazos aplicables. No sustituye una autorización previa omitida ni garantiza devolución.','Arreta edo gastua jada izan bada, identifikatu 060860 prozeduran onartutako kasua, agiriak eta epe aplikagarriak. Ez du ordezten egin gabeko aurretiko baimena eta ez du itzulketa bermatzen.'),['rei-documentos','rei-urgencia'],['rei3','rei1'])
 if(s.mode==='public')return a(tr('Orden de asistencia','Arreta-agindua'),tr('Para derivar a un centro público distinto del de referencia, contrasta la indicación del facultativo y la orden de asistencia por la vía territorial. La continuidad debe corresponder al episodio autorizado.','Erreferentziaz bestelako zentro publikora deribatzeko, egiaztatu fakultatiboaren indikazioa eta lurralde-bideko arreta-agindua. Jarraipena baimendutako atalari dagokio.'),['rei-autorizacion'],['rei2','rei4','rei1'])
 if(s.mode==='private')return a(tr('Autorización previa excepcional','Salbuespenezko aurretiko baimena'),tr('Para asistencia privada excepcional, contrasta la solicitud antes de atender, la justificación facultativa y la resolución de la Delegación. Un presupuesto o cita no equivale a autorización.','Salbuespenezko arreta pribaturako, egiaztatu arreta aurreko eskaera, fakultatiboaren justifikazioa eta Ordezkaritzaren ebazpena. Aurrekontua edo hitzordua ez da baimena.'),['rei-autorizacion'],['rei2','rei4','rei1'])
 return a(tr('Protocolo de la prestación concertada','Itunpeko prestazioaren protokoloa'),tr('Algunos servicios requieren autorización de Inspección. Verifica contrato vigente, indicación, origen y destino, si el volante necesita visado y si hay un circuito delegado o un protocolo interno. El índice local no es prueba de autorización.','Zerbitzu batzuek Ikuskaritzaren baimena behar dute. Egiaztatu indarreko kontratua, indikazioa, jatorria eta helmuga, agiriak bisatua behar duen eta eskuordetutako ibilbide edo barne-protokolorik dagoen. Tokiko aurkibidea ez da baimen-froga.'),['rei-concertado'],['rei1','rei2','rei4'])
}
function dwOptions(){
 return [['',tr('Selecciona la prestación documental','Hautatu agirietako prestazioa')],...concertEntries.map(e=>[e.id,e.title+' · '+(e.group?tr('2023 · histórica','2023 · historikoa'):tr('2025 · sin validar','2025 · balioztatu gabe'))])]
}
function dwForm(){
 return '<section class="box vw-block"><h2>'+tr('1. Identificar la consulta','1. Kontsulta identifikatzea')+'</h2><p>'+tr('Solo selecciona datos generales de organización y tipo de trámite. No introduzcas nombres, códigos personales, diagnósticos ni informes.','Hautatu soilik erakundearen eta izapide motaren datu orokorrak. Ez sartu izenik, kode pertsonalik, diagnostikorik edo txostenik.')+'</p><div class="vw-form">'+select('dwMode',dwModes(),dw.mode,tr('Modalidad de atención','Arreta-modalitatea'))+select('dwTerritory',dwTerritories(),dw.territory,tr('Territorio de la Delegación','Ordezkaritzaren lurraldea'))+
 (dw.mode==='concert'&&dw.territory==='gip'?select('dwOsi',dwOsis(),dw.osi,tr('Organización de origen (OSI)','Jatorrizko erakundea (ESI)')):'')+
 select('dwStage',dwStages(),dw.stage,tr('Momento del procedimiento','Prozeduraren unea'))+select('dwReferral',dwReferral(),dw.referral,tr('Origen de la derivación','Deribazioaren jatorria'))+
 (dw.mode==='concert'&&dw.territory==='gip'?select('dwEntry',dwOptions(),dw.entry,tr('Prestación del índice de Gipuzkoa','Gipuzkoako aurkibideko prestazioa')):'')+'</div>'+
 (dw.mode==='concert'&&dw.territory==='gip'?'<div class="actions">'+link('https://www.osakidetza.euskadi.eus/cerca-organizaciones-de-servicios-de-gipuzkoa/webosk00-cercon/es/',tr('Ver organizaciones de Gipuzkoa','Ikusi Gipuzkoako erakundeak')+' ↗','mini')+btn('go:conciertos',tr('Ver índice de prestaciones','Ikusi prestazioen aurkibidea'),'mini')+'</div>':'')+'</section>'
}
function dwDocument(){
 if(dw.mode!=='concert')return ''
 if(dw.territory!=='gip')return '<section class="box vw-block">'+info(tr('No se extrapola a Araba, Bizkaia u otros territorios el índice de conciertos de Gipuzkoa. Consulta la unidad territorial y el protocolo vigente.','Gipuzkoako itunen aurkibidea ez da Arabara, Bizkaira edo beste lurraldeetara aplikatzen. Kontsultatu lurraldeko unitatea eta indarreko protokoloa.'),true)+'</section>'
 const e=dwEntry()
 if(!e)return '<section class="box vw-block">'+info(tr('Selecciona una prestación para ver la referencia documental, si existe.','Hautatu prestazio bat agiri-erreferentzia ikusteko, baldin badago.'))+'</section>'
 const matches=dwOsiRows(e)
 const source=e.group?tr('Guía de derivación · abril de 2023 · referencia histórica','Deribazio-gida · 2023ko apirila · erreferentzia historikoa'):tr('Modificación de logopedia · 26/02/2025 · pendiente de validación','Logopediaren aldaketa · 2025/02/26 · balioztatzeko')
 return '<section class="box vw-block dw-reference"><h2>'+tr('2. Referencia documental de Gipuzkoa','2. Gipuzkoako agiri-erreferentzia')+'</h2><div class="vw-result attention"><b>'+source+'</b><p>'+tr('No es una lista vigente de conciertos o destinos. No se dispone de un enlace público confirmado al original; solicita el protocolo actualizado. Los extractos de partida están en castellano.','Ez da indarreko itun edo helmugen zerrenda. Ez dago jatorrizkorako esteka publiko baieztaturik; eskatu protokolo eguneratua. Hasierako laburpenak gaztelaniaz daude.')+'</p></div>'+
 '<h3 lang="es">'+esc(e.title)+'</h3><p lang="es"><b>'+esc(e.summary)+'</b> · '+esc(e.source)+'</p>'+
 (matches.length?'<div class="localref"><h3>'+tr('Menciones literales a la OSI seleccionada (históricas)','Hautatutako ESIari buruzko aipamen literalak (historikoak)')+'</h3>'+matches.map(([k,v])=>'<p lang="es"><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join('')+'<p class="meta">'+tr('La mención no confirma el destino actual.','Aipamenak ez du egungo helmuga baieztatzen.')+'</p></div>':e.group&&dw.osi?'<p class="meta">'+tr('No hay mención literal a esta OSI en el extracto. No significa exclusión ni ausencia de prestación.','Ez dago ESI honen aipamen literalik laburpenean. Ez du baztertzea edo prestaziorik ez egotea esan nahi.')+'</p>':'')+
 '<dl lang="es" class="dw-extract">'+e.rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+
 (!e.group&&dw.stage==='continuation'?info(e.id==='disfonia'?tr('La referencia de 2025 excluye expresamente disfonía de la revisión a las 35 sesiones; mantiene máximo de 37 por proceso. Contrasta vigencia y autorización.','2025eko erreferentziak disfonia 35 saioko berrikuspenetik berariaz baztertzen du; prozesuko 37 saioko gehienekoa mantentzen du. Egiaztatu indarraldia eta baimena.'):e.id==='exclusiones'?tr('La ficha contiene exclusiones, no un procedimiento de continuidad. Contrasta la indicación y la autorización.','Fitxak salbuespenak ditu, ez jarraipen-prozedura. Egiaztatu indikazioa eta baimena.'):tr('La referencia de 2025 prevé consulta de continuidad e informe del centro cada 35 sesiones, salvo disfonía; el máximo por proceso no se reinicia. Contrasta vigencia y autorización.','2025eko erreferentziak jarraipen-kontsulta eta zentroaren txostena aurreikusten ditu 35 saiotik behin, disfonian izan ezik; prozesuko gehienekoa ez da berrabiarazten. Egiaztatu indarraldia eta baimena.'),true):'')+
 '<div class="actions">'+btn('concert:'+e.id,tr('Abrir ficha documental','Ireki agiri-fitxa'),'mini')+sourceBtn('rei1',tr('Inspección · fuente pública','Ikuskaritza · iturri publikoa'))+'</div></section>'
}
function dwDocumentRows(s=dw){
 const r=dwRoute(s),refs=r.refs.map(k=>sourceBtn(k)).join('')
 return '<section class="box vw-block"><h2>'+tr('3. Vía y documentación a contrastar','3. Egiaztatu beharreko bidea eta agiriak')+'</h2><h3>'+r.title+'</h3><p>'+r.body+'</p><div class="actions">'+r.cards.map(k=>quickCard(k)).join('')+'</div><div class="actions">'+refs+'</div>'+
 '<div class="vw-checks">'+dwChecks.map(([k,a,b,es,basque,src])=>'<section class="vw-check"><div><h3>'+tr(a,b)+'</h3><p>'+tr(es,basque)+'</p>'+sourceBtn(src,tr('Abrir fuente','Ireki iturria'))+'</div>'+select('dwCheck-'+k,dwMarks(),s.marks[k]||'pending',tr(a,b))+'</section>').join('')+'</div>'+dwResult(s)+'</section>'
}
function dwResult(s=dw){
 const r=dwAssess(s)
 return '<div class="vw-result '+(r.complete?'reviewed':'attention')+'"><div class="vw-result-head"><h3>'+tr('Estado de contraste','Egiaztapenaren egoera')+'</h3><b>'+r.marked+' / '+dwChecks.length+'</b></div><strong>'+(r.complete?tr('Cotejo documental marcado · requiere revisión profesional','Agirien alderatzea markatuta · profesionalak berrikusi behar du'):tr('Comprobación incompleta o con incidencias','Egiaztapen osatu gabea edo gorabeherekin'))+'</strong>'+(r.issues.length?'<ul>'+r.issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul>':'')+'<p>'+tr('IkusMed no deriva, autoriza, deniega ni reconoce financiación. Los destinos y las condiciones deben confirmarse en el expediente y el protocolo vigentes.','IkusMedek ez du deribatzen, baimentzen, ukatzen edo finantzaketa aitortzen. Helmugak eta baldintzak indarreko espedientean eta protokoloan baieztatu behar dira.')+'</p><div class="actions noprint">'+btn('print',tr('Imprimir comprobaciones genéricas','Inprimatu egiaztapen orokorrak'),'primary')+btn('go:dir',tr('Directorio de Inspección','Ikuskaritzaren direktorioa'),'mini')+sourceBtn('rei1',tr('Delegaciones territoriales','Lurralde ordezkaritzak'))+'</div></div>'
}
function dwPrint(){
 const e=dwEntry(),r=dwAssess(),route=dwRoute(),marks=Object.fromEntries(dwMarks())
 return '<article class="vw-print printonly"><h2>'+tr('Lista documental genérica de derivaciones','Deribazioen agiri-zerrenda orokorra')+'</h2><p>'+tr('Piloto pendiente de validación profesional. Sin datos identificables; no es una orden o autorización.','Profesionalak balioztatu beharreko proba. Identifikatzeko daturik gabe; ez da agindu edo baimenik.')+'</p><p>'+esc(Object.fromEntries(dwModes())[dw.mode]||'—')+' · '+esc(Object.fromEntries(dwTerritories())[dw.territory]||'—')+(dw.mode==='concert'&&dw.territory==='gip'?' · OSI '+esc(Object.fromEntries(dwOsis())[dw.osi]||'—'):'')+' · '+esc(Object.fromEntries(dwStages())[dw.stage]||'—')+'</p>'+
 (e?'<p>'+esc(e.title)+' · '+esc(e.source)+' · '+(e.group?'2023 · '+tr('referencia histórica','erreferentzia historikoa'):'2025 · '+tr('pendiente de validación','balioztatzeko'))+'</p>':'')+
 '<p>'+esc(route.title)+' · '+esc(route.body)+'</p><ol>'+dwChecks.map(([k,a,b])=>'<li>'+tr(a,b)+' — '+esc(marks[dw.marks[k]||'pending'])+'</li>').join('')+'</ol><h3>'+tr('Incidencias','Gorabeherak')+'</h3><ul>'+r.issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul><h3>'+tr('Fuentes oficiales generales','Iturri ofizial orokorrak')+'</h3><ul>'+route.refs.map(k=>'<li>'+esc(ext(k))+'</li>').join('')+'</ul></article>'
}
function derivWorkPage(){return '<div id="deriv-workflow"><div class="vw-screen noprint"><div class="vw-intro"><div><div class="eyebrow">'+tr('CIRCUITO DOCUMENTAL · PILOTO','AGIRIEN IBILBIDEA · PROBA')+'</div><p>'+tr('Una consulta de derivación, con documentación y alcance de cada fuente. No se guarda ni tramita un expediente.','Deribazioari buruzko kontsulta, iturri bakoitzaren agiriekin eta esparruarekin. Ez da espedienterik gordetzen edo izapidetzen.')+'</p></div>'+btn('dw:reset',tr('Reiniciar','Berrabiarazi'),'mini')+'</div>'+dwForm()+dwDocument()+dwDocumentRows()+'</div>'+dwPrint()+'</div>'}
function dwRefresh(focus=''){if(page!=='derivaciones')return;const target=$('#deriv-workflow');if(target)target.outerHTML=derivWorkPage();if(focus)$(focus)?.focus?.({preventScroll:true})}
function derivWorkAction(a){if(a==='start')return go('derivaciones');if(a.startsWith('entry-')&&concertEntries.some(e=>e.id===a.slice(6)))return go('derivaciones',{derivEntry:a.slice(6)});if(page==='derivaciones'&&a==='reset'){resetDerivWork();dwRefresh('#dwMode')}}
function derivWorkChange(el){
 if(page!=='derivaciones'||!el.id.startsWith('dw'))return false
 const {id,value}=el
 if(['dwMode','dwTerritory','dwOsi','dwStage','dwReferral','dwEntry'].includes(id)){
  const key=id.slice(2).toLowerCase(),options=({mode:dwModes,territory:dwTerritories,osi:dwOsis,stage:dwStages,referral:dwReferral,entry:dwOptions})[key]()
  if(!options.some(([v])=>v===value))return true
  dw[key]=value
  if(id==='dwMode'){dw.entry='';dw.hint='';dw.osi=''}
  if(id==='dwTerritory'){dw.osi='';dw.entry=value==='gip'&&dw.mode==='concert'?dw.hint:''}
  dw.marks={}
 }else if(id.startsWith('dwCheck-')){const k=id.slice(8);if(dwChecks.some(x=>x[0]===k)&&dwMarks().some(([v])=>v===value))dw.marks[k]=value}
 else return false
 dwRefresh('#'+id);return true
}
