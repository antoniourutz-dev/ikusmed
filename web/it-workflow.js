'use strict'
// P2: procedural context for the existing IT calendar. All input is anonymous and in RAM.
// No determination of contingency, medical discharge, subsidy or legal deadline.
const itRegimes=()=>[['',tr('Solo contar días / sin confirmar','Egunak bakarrik zenbatu / baieztatu gabe')],['ordinary',tr('Proceso ordinario confirmado','Ohiko prozesua baieztatuta')],['special',tr('Especial, observación o régimen distinto','Berezia, behaketa edo bestelako araubidea')]]
const itTasks=()=>[['follow',tr('Seguimiento de la baja','Bajaren jarraipena')],['alta',tr('Alta o propuesta de alta','Alta edo alta-proposamena')],['recaida',tr('Recaída o nueva baja','Berrerortzea edo baja berria')],['contingency',tr('Contingencia en discusión','Kontingentzia eztabaidagai')]]
const itRiskOptions=()=>[['',tr('No consta','Ez dago jasota')],['common',tr('Común','Arrunta')],['work',tr('Profesional','Profesionala')]]
const itManagerOptions=()=>[['',tr('No consta / por confirmar','Ez dago jasota / baieztatzeko')],['sps',tr('Servicio público de salud','Osasun-zerbitzu publikoa')],['mutua',tr('Mutua o empresa colaboradora','Mutua edo enpresa laguntzailea')],['other',tr('Entidad gestora u otro','Erakunde kudeatzailea edo beste bat')]]
const itPriorOptions=()=>[['',tr('No confirmado','Baieztatu gabe')],['yes',tr('Reconocidos en el mismo proceso','Prozesu berean aitortuta')]]
const itFields={itRegime:itRegimes,itTask:itTasks,itRisk:itRiskOptions,itManager:itManagerOptions,itPrior:itPriorOptions}
function itContextChange(el){
 if(page!=='calc'||tab!=='it'||!Object.hasOwn(itFields,el.id))return false
 const {id,value}=el
 if(!itFields[id]().some(([v])=>v===value))return true
 if(id==='itRegime'&&value!==numbers.itRegime){delete numbers.previous;delete numbers.last;delete numbers.duration;delete numbers.itPrior;delete numbers.itRisk;delete numbers.itManager;delete numbers.itTask}
 if(numbers[id]!==value)delete numbers.demo
 numbers[id]=value;render();$('#'+id)?.focus?.({preventScroll:true});return true
}
function itContextForm(n=numbers){
 return '<section class="it-context"><div class="eyebrow">'+tr('CONTEXTO DOCUMENTAL · PILOTO','AGIRIEN TESTUINGURUA · PROBA')+'</div>'+
 select('itRegime',itRegimes(),n.itRegime||'',tr('Tipo de proceso','Prozesu mota'))+
 (n.itRegime==='ordinary'?select('itTask',itTasks(),n.itTask||'follow',tr('Qué se quiere contrastar','Zer alderatu nahi da'))+
 select('itRisk',itRiskOptions(),n.itRisk||'',tr('Contingencia que consta','Jasotako kontingentzia'))+
 select('itManager',itManagerOptions(),n.itManager||'',tr('Gestión o cobertura que consta','Jasotako kudeaketa edo estaldura')):'')+
 '<p class="meta">'+tr('Selecciona solo lo documentado. No escribas nombres, diagnósticos ni identificadores.','Hautatu agirietan jasotakoa soilik. Ez idatzi izenik, diagnostikorik edo identifikatzailerik.')+'</p></section>'
}
function itGate(n,r){
 const issues=[]
 if(n.itRegime!=='ordinary')issues.push('regime')
 if(r.prior>0&&n.itPrior!=='yes')issues.push('prior')
 if(r.at<dateVal('2023-06-01')||r.start<dateVal('2023-06-01'))issues.push('historical')
 if(['it1','it2','it3','it5'].some(k=>statusMap['boe/'+k]?.changed)||today()>calendarLimit(byId['it-prorroga']))issues.push('edition')
 return issues
}
function itGateText(k){return ({
 regime:tr('Para proyectar los hitos de 365 y 545 días, confirma un proceso ordinario. Las situaciones especiales, observación y otros regímenes requieren contraste propio.','365 eta 545 eguneko mugarriak proiektatzeko, baieztatu ohiko prozesua. Egoera bereziek, behaketak eta beste araubideek berariazko egiaztapena behar dute.'),
 prior:tr('Los días previos no están confirmados como parte del mismo proceso; no se suman ni se proyectan hitos.','Aurretiko egunak prozesu berekoak direla ez dago baieztatuta; ez dira batzen eta ez da mugarririk proiektatzen.'),
 historical:tr('Este piloto no proyecta fechas anteriores a junio de 2023. La reforma del art. 170 entró en vigor el 17/05/2023; contrasta la transición del RDL 2/2023 antes de aplicar la redacción actual.','Proba honek ez ditu 2023ko ekaina baino lehenagoko datak proiektatzen. 170. artikuluaren erreforma 2023/05/17an sartu zen indarrean; egiaztatu 2/2023 ELDaren araubide iragankorra egungo idazketa aplikatu aurretik.'),
 edition:tr('La fuente tiene un posible cambio o revisión vencida. Contrasta la norma aplicable antes de proyectar hitos.','Iturrian balizko aldaketa edo berrikuspen-epea amaituta dago. Egiaztatu arau aplikagarria mugarriak proiektatu aurretik.')
 })[k]||''}
function itSourceLinks(){
 return '<div class="actions noprint">'+sourceBtn('it1','LGSS · arts. 169–170','#a169')+sourceBtn('it1','LGSS · art. 174','#a174')+sourceBtn('it2','RD 625/2014 · arts. 2–5','#a2')+sourceBtn('it3','RD 1430/2009 · arts. 3–6','#a3')+sourceBtn('it6',tr('Formularios oficiales','Inprimaki ofizialak'))+link('https://www.boe.es/buscar/act.php?id=BOE-A-2023-6967',tr('RDL 2/2023 · DT 4.ª y DF 10.ª','2/2023 ELD · 4. XI eta 10. AX')+' ↗','mini')+'</div>'
}
function itStop(r,issues){
 return '<div class="box sick-list it-work-summary"><div class="eyebrow">'+tr('SOLO CÓMPUTO DE CALENDARIO','EGUTEGIKO ZENBAKETA SOILIK')+'</div><h2>'+r.current+' '+tr(r.current===1?'día':'días','egun')+'</h2><p>'+tr('Días naturales de esta baja, contando su primer día. No es un plazo de recurso ni un reconocimiento de IT.','Baja honetako egun naturalak, lehenengoa barne. Ez da errekurtso-epea ezta ABEren aitorpena ere.')+'</p><ul>'+issues.map(k=>'<li>'+itGateText(k)+'</li>').join('')+'</ul>'+
 '<div class="actions noprint">'+quickCard('it-observacion',tr('Observación profesional','Behaketa profesionala'))+quickCard('it-especiales',tr('Situaciones especiales y cambios 2026','Egoera bereziak eta 2026ko aldaketak'))+quickCard('it-recaida',tr('Recaídas','Berrerortzeak'))+btn('path:it',tr('Consulta guiada','Kontsulta gidatua'),'mini')+'</div>'+itSourceLinks()+'</div>'
}
function itChronoPhase(r){return r.total<365?'first':r.total===365?'limit365':r.total<545?'after':r.total===545?'limit545':'beyond'}
function itCompetence(r,n){
 const p=itChronoPhase(r)
 if(p==='limit365')return tr('Día 365: verifica el agotamiento efectivo y la comunicación del cambio de control. No es un alta automática.','365. eguna: egiaztatu agortzea eta kontrol-aldaketaren komunikazioa. Ez da alta automatikoa.')
 if(p==='after')return tr('Tras agotar 365 días, si no hay alta, la prórroga puede alcanzar otros 180 días. Contrasta competencia del INSS y, en su caso, el régimen del mar.','365 egun agortuta, altarik ez badago, luzapena beste 180 egunera artekoa izan daiteke. Egiaztatu GSINren eskumena eta, hala badagokio, itsasoko araubidea.')
 if(p==='limit545'||p==='beyond')return tr('Agotamiento del máximo ordinario: comprobar resolución, calificación de incapacidad permanente y eventual prolongación de efectos. Los 730 días no son una prórroga ordinaria.','Ohiko gehienekoa agortuta: egiaztatu ebazpena, ezintasun iraunkorraren kalifikazioa eta balizko ondorio-luzapena. 730 egunak ez dira ohiko luzapena.')
 if(n.itRisk==='common'&&n.itManager==='sps')return tr('En contingencia común y régimen ordinario, contrastar facultativo o inspección del servicio público e inspección del INSS. La propuesta de mutua no es un alta.','Kontingentzia arruntean eta ohiko araubidean, egiaztatu osasun-zerbitzu publikoko fakultatiboa edo ikuskaritza eta GSINko ikuskaritza. Mutuaren proposamena ez da alta.')
 if(n.itRisk==='work'&&n.itManager==='mutua')return tr('En contingencia profesional con esa cobertura, contrastar servicios médicos de mutua o empresa colaboradora y competencias de la entidad gestora.','Estaldura horretako kontingentzia profesionalean, egiaztatu mutua edo enpresa laguntzaileko mediku-zerbitzuak eta erakunde kudeatzailearen eskumenak.')
 return tr('No se puede asignar competencia por los días solamente. Confirma la contingencia, la entidad que protege el proceso y quién firma cada acto.','Ezin da eskumena egun-kopuruagatik soilik esleitu. Egiaztatu kontingentzia, prozesua babesten duen erakundea eta egintza bakoitzaren sinatzailea.')
}
function itDocumentRows(r,n){
 const rows=[[tr('Contar el tiempo','Denbora zenbatu'),tr('Fecha de baja y fecha de referencia; días previos solo ya reconocidos.','Bajaren data eta erreferentzia-data; aurretik aitortutako egunak soilik.'),'it-recaida']]
 if(r.total<365){
  rows.push([tr('Partes de confirmación','Berrespen-agiriak'),tr('Duración estimada, fecha y emisor del último parte; intervalo máximo no equivale a cita.','Aurreikusitako iraupena, azken agiriaren data eta igorlea; gehieneko tartea ez da hitzordua.'),'it-partes'])
  if(n.itManager==='sps')rows.push([tr('Informe complementario y de control','Txosten osagarria eta kontrol-txostena'),tr('Con previsión superior a 30 días, comprobar el informe del segundo parte emitido por el facultativo del parte anterior y sus actualizaciones. El control trimestral corresponde a Inspección o atención primaria bajo su supervisión.','30 egunetik gorako aurreikuspenarekin, egiaztatu aurreko agiria egin zuen fakultatiboaren bigarren agiriko txostena eta eguneratzeak. Hiruhileko kontrola Ikuskaritzari edo haren gainbegiratutako lehen mailako arretari dagokio.'),'it-informes'])
  else rows.push([tr('Documentación de seguimiento','Jarraipeneko agiriak'),tr('Determinar quién gestiona y qué informes proceden. No extrapolar el calendario del servicio público a otras entidades.','Zehaztu nork kudeatzen duen eta zein txosten dagozkion. Ez aplikatu zerbitzu publikoaren egutegia beste erakundeei.'),'it-informes'])
 }else rows.push([tr('Resolución y comunicación','Ebazpena eta komunikazioa'),tr('Verificar agotamiento, cambio de control y resoluciones posteriores; no deducir el alta de la fecha.','Egiaztatu agortzea, kontrol-aldaketa eta ondorengo ebazpenak; ez ondorioztatu alta datatik.'),r.total<545?'it-prorroga':'it-limite'])
 if(n.itTask==='alta')rows.push([tr('Acto y notificación','Egintza eta jakinarazpena'),tr('Distinguir propuesta, alta firmada, emisor, causa, fecha de emisión, efectos y notificación.','Bereizi proposamena, sinatutako alta, igorlea, arrazoia, emate-data, ondorioak eta jakinarazpena.'),'it-disconformidad'])
 if(n.itTask==='recaida')rows.push([tr('Proceso anterior','Aurreko prozesua'),tr('Contrastar la calificación profesional y fechas de emisión y efectos; la regla de 180 días tiene excepciones.','Egiaztatu kalifikazio profesionala eta emate- nahiz ondorio-datak; 180 eguneko arauak salbuespenak ditu.'),'it-recaida'])
 if(n.itTask==='contingency')rows.push([tr('Contingencia inicial','Hasierako kontingentzia'),tr('Verificar la calificación inicial y el cauce de determinación de la entidad competente.','Egiaztatu hasierako kalifikazioa eta erakunde eskudunaren zehaztapen-bidea.'),'it-contingencia'])
 return rows
}
function itProcedureLinks(n,r){
 const type=n.itTask||'follow'
 if(type==='alta')return '<p>'+tr('El cómputo de IT es en días naturales. Los plazos de revisión dependen del acto y de su notificación (por ejemplo, 4 días naturales o 10 hábiles en vías distintas). No se calcula ninguno sin identificar la vía.','ABEren zenbaketa egun naturaletan egiten da. Berrikuspen-epeak egintzaren eta jakinarazpenaren araberakoak dira (adibidez, 4 egun natural edo 10 baliodun bide desberdinetan). Ez da eperik kalkulatzen bidea identifikatu gabe.')+'</p><div class="actions noprint">'+btn('path:it',tr('Identificar vía de alta o propuesta','Alta edo proposamenaren bidea identifikatu'),'primary')+quickCard('it-revision',tr('Revisión de alta de mutua','Mutuaren alta berrikusi'))+'</div>'
 if(type==='recaida')return '<p>'+tr('El intervalo de 180 días para la regla de recaída parte de los efectos del alta anterior y no del inicio de la baja actual. No identifica automáticamente una recaída ni autoriza a sumar días.','Berrerortze-arauaren 180 eguneko tartea aurreko altaren ondorioetatik hasten da, ez oraingo bajaren hasieratik. Ez du automatikoki berrerortzea identifikatzen edo egunak batzea baimentzen.')+'</p><div class="actions noprint">'+btn('path:recaida',tr('Contrastar vía de recaída','Berrerortzearen bidea egiaztatu'),'primary')+'</div>'
 if(type==='contingency')return '<div class="actions noprint">'+quickCard('it-contingencia',tr('Determinación de contingencia','Kontingentzia zehaztea'))+quickCard('it-plazos',tr('Plazos y documentación','Epeak eta agiriak'))+'</div>'
 return '<p>'+tr('Los hitos de 365 y 545 son días naturales de proceso acumulado, no plazos de reclamación. Las notificaciones y los actos se revisan aparte.','365 eta 545 mugarriak metatutako prozesuaren egun naturalak dira, ez erreklamazio-epeak. Jakinarazpenak eta egintzak bereiz egiaztatzen dira.')+'</p><div class="actions noprint">'+btn('path:it',tr('Si existe un alta o propuesta, identificar vía','Alta edo proposamena badago, bidea identifikatu'),'mini')+'</div>'
}
function itWorkSummary(r,n=numbers){
 return '<section class="box sick-list it-work-summary"><div class="eyebrow">'+tr('CIRCUITO DOCUMENTAL · PILOTO','AGIRIEN IBILBIDEA · PROBA')+'</div><h2>'+tr('Qué contrastar ahora','Zer egiaztatu orain')+'</h2><h3>'+tr('Competencia a contrastar','Egiaztatu beharreko eskumena')+'</h3><p>'+itCompetence(r,n)+'</p><h3>'+tr('Lista documental genérica','Agiri-zerrenda orokorra')+'</h3>'+
 '<div class="it-document-list">'+itDocumentRows(r,n).map(([title,desc,id])=>'<div class="it-document-row">'+icon('file',20)+'<div><b>'+title+'</b><p>'+desc+'</p><span class="noprint">'+quickCard(id,tr('Abrir ficha y fuente','Ireki fitxa eta iturria'))+'</span></div></div>').join('')+'</div>'+
 '<h3>'+tr('Tipo de plazo y siguiente consulta','Epe mota eta hurrengo kontsulta')+'</h3>'+itProcedureLinks(n,r)+
 info(tr('Piloto pendiente de validación profesional. No determina alta, derecho al subsidio, calificación ni fecha límite de un recurso. Verifica los documentos originales y la competencia.','Profesionalak balioztatu beharreko proba. Ez du alta, subsidiorako eskubidea, kalifikazioa edo errekurtso-epea zehazten. Egiaztatu jatorrizko agiriak eta eskumena.'),true)+itSourceLinks()+
 '<p class="meta">'+tr('Fuentes contrastadas · 29/12/2026. Si la consulta histórica pertenece a otra redacción, no aplicar sin cotejo.','Iturriak alderatuta · 2026/12/29. Kontsulta historikoa beste idazketa batekoa bada, ez aplikatu egiaztatu gabe.')+'</p></section>'
}
