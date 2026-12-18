'use strict'
const questions={
 phase:['¿En qué momento está el proceso?','Zein unetan dago prozesua?',['first','Antes de agotar 365 días','365 egun agortu aurretik'],['after','365 días agotados, menos de 545','365 egun agortuta, 545 baino gutxiago'],['end','545 días o más','545 egun edo gehiago']],
 act:['¿Qué documento existe?','Zein agiri dago?',['no','Sin alta emitida','Altarik gabe'],['proposal','Propuesta de alta','Alta-proposamena'],['issued','Alta ya emitida','Alta emanda']],
 issuer:['¿Quién firma el acto?','Nork sinatu du?',['mutua','Mutua','Mutua'],['inss','Inspección del INSS','INSSko ikuskaritza'],['health','Servicio público de salud','Osasun-zerbitzu publikoa'],['other','Otro emisor','Beste igorle bat']],
 risk:['¿Cuál es la contingencia?','Zein da kontingentzia?',['common','Común','Arrunta'],['work','Profesional','Profesionala']],
 cause:['¿Qué motivo consta en el alta del INSS?','Zein da INSSren altaren arrazoia?',['yes','Curación, mejoría o incomparecencia injustificada','Sendatzea, hobera egitea edo justifikatu gabe ez agertzea'],['ip','Propuesta de incapacidad permanente','Ezintasun iraunkorreko proposamena'],['other','Otro motivo','Beste arrazoi bat']],
 stage:['¿En qué fase está la propuesta?','Zein fasetan dago proposamena?',['in','Recibida, pendiente de valorar','Jasota, baloratu gabe'],['late','Sin respuesta en plazo','Epean erantzunik gabe']],
 yearlimit:['¿El alta se emitió antes de agotar 12 meses?','Hamabi hilabeteak agortu aurretik eman zen alta?',['yes','Sí','Bai'],['no','No','Ez']],
 previous:['¿Cómo terminó el proceso anterior?','Nola amaitu zen aurreko prozesua?',['inss','Alta del INSS','INSSren alta'],['other','Alta de otro emisor','Beste erakunde baten alta'],['ip','Denegación de incapacidad permanente','Ezintasun iraunkorra ukatuta'],['limit','Agotamiento de 545 días','545 egun agortuta']],
 same:['¿Se trata de la misma patología o una similar?','Patologia bera edo antzekoa da?',['yes','Sí','Bai'],['no','No','Ez'],['special','Menstruación incapacitante secundaria','Bigarren mailako hileko ezgaitzailea']],
 elapsed:['¿Cuánto ha pasado desde la fecha de efectos del alta?','Zenbat denbora igaro da altak ondorioak izan zituenetik?',['within','Hasta 180 días naturales incluidos','180 egun natural edo gutxiago'],['out','Más de 180 días naturales','180 egun natural baino gehiago'],['edge','Duda entre fecha de emisión y efectos','Zalantza emate-dataren eta ondorio-dataren artean']],
 tripyear:['¿Cuándo se presentó la solicitud?','Noiz aurkeztu zen eskaera?',['old','Antes del 01/01/2026','2026/01/01 baino lehen'],['this','Desde el 01/01/2026, durante 2026','2026/01/01etik aurrera, 2026an'],['later','Otro ejercicio','Beste ekitaldi bat']],
 tripbase:['¿Constan TIS con garantía vasca, indicación previa y derivación fuera de Euskadi por falta de atención disponible en tiempo o forma?','Ba al daude EAEk bermatutako OTIa, aurretiko indikazioa eta Euskaditik kanpoko deribazioa, garaiz edo behar bezala artatu ezin delako?',['yes','Sí, sin libre elección','Bai, norberak aukeratu gabe'],['no','No consta todo','Ez dago dena egiaztatuta']],
 permission:['¿Hay autorización previa de la Delegación de Salud del domicilio?','Badago bizilekuko Osasun Ordezkaritzaren aurretiko baimenik?',['yes','Sí','Bai'],['no','No consta','Ez dago jasota']],
 expense:['¿Qué gasto se revisa?','Zer gastu berrikusten da?',['stay','Estancia del paciente','Pazientearen egonaldia'],['company','Acompañante','Laguntzailea'],['ride','Transporte ordinario','Garraio arrunta'],['papers','Justificantes','Frogagiriak']],
 companion:['¿El acompañante cuenta con autorización previa propia y supuesto acreditado?','Laguntzaileak baimen propioa eta egoera egiaztatua ditu?',['yes','Sí','Bai'],['no','Falta comprobarlo','Egiaztatu gabe']],
 overnight:['¿Hay ingreso hospitalario con pernocta?','Ospitaleratzea eta gaualdia daude?',['yes','Sí','Bai'],['no','No','Ez']],
 center:['¿Qué actuación afecta al centro?','Zer jarduketa egin behar du zentroak?',['open','Nueva apertura','Irekiera berria'],['renew','Renovación','Berritzea'],['change','Modificación','Aldaketa'],['close','Cierre definitivo','Behin betiko itxiera'],['staff','Cambio de personal','Langile-aldaketa'],['check','Consultar autorización','Baimena egiaztatu']],
 ort:['¿Qué necesitas comprobar?','Zer egiaztatu nahi duzu?',['pres','Prescripción','Preskripzioa'],['renew','Renovación','Berritzea'],['ec','Visado previo','Aurretiko bisatua'],['pay','Pago o reintegro','Ordainketa edo itzulketa']],
 ortcode:['¿Se conoce el código exacto del producto?','Produktuaren kode zehatza ezagutzen da?',['yes','Sí','Bai'],['no','Necesito localizarlo','Aurkitu behar dut']],
 ortrenew:['¿Constan entrega previa y justificación de la renovación?','Jasota daude aurreko ematea eta berritzearen justifikazioa?',['yes','Sí','Bai'],['no','Falta algún dato','Daturen bat falta da']],
 dispense:['¿Ya se ha dispensado?','Dagoeneko eman da?',['yes','Sí','Bai'],['no','No','Ez']],
 drug:['¿Qué aspecto quieres contrastar?','Zer alderatu nahi duzu?',['coverage','Financiación y visado','Finantzaketa eta bisatua'],['doc','Informe de visado','Bisatuaren txostena'],['off','Fuera de ficha técnica','Fitxa teknikotik kanpo'],['diet','Producto dietético','Produktu dietetikoa']],
 indic:['¿Has comprobado la indicación y la presentación exacta?','Indikazioa eta aurkezpen zehatza egiaztatu dituzu?',['yes','Sí, dispongo del código nacional','Bai, kode nazionala dut'],['no','Falta algún dato','Daturen bat falta da']]
}
function classify(raw){
 const q=norm(raw)
 if(!q||outside(q))return null
 if(/(historia clinica|historial|informe medico|datos (de |del )?(paciente|salud)|dni|historia kliniko|paziente.*datu)/.test(q)&&/(introdu|volca|pegar|copiar|adjunt|escrib|subir|fictici|enviar|aqui|cargar|ikusmed|sartu|itsatsi|igo|hemen|puedo poner)/.test(q))return {topic:'privacy',v:{}}
 if(/(derivacion|derivado|viaje|desplazamiento|alojamiento|estancia|manutencion|traslado|joan etorri|bidaia|ostatu|deribazio|directriz 1 2026|1 2026 jarraibide)/.test(q)&&!/(union europea|contingencia|mutua|extranj|francia|dialisis|otra comunidad.*vacacion|transporte sanitario|otra comunidad.*temporal)/.test(q)){
 if(/(desde cuando|cuando.*aplica|vigencia|entrada en vigor|entra en vigor|a partir de que fecha|que fecha.*aplica|que fecha.*determina|10 3|noiztik|indarrean)/.test(q))return {topic:'vigencia',v:{}}
 if(/(acompanante|laguntzaile|aprobar|aprueb|autoriz|importe|exact|pagar|cuanto|corresponde|conced|derecho|subvencion|deriva|desplaza|baimen|zenbat|onartu)/.test(q))return {topic:'via',v:{}}
 }
 if(/(renov|renuev|berritu)/.test(q)&&/(centro|consulta sanitaria|clinica|funcionamiento|zentro)/.test(q)&&!ortho(q))return {topic:'centro',v:{center:'renew'}}
 if(/menstruacion|hileko.*ezgaitz/.test(q))return null
 if(/(recaid|otra baja|nueva baja|volver a dar.*baja|berreror|berriz baja|beste baja|baja berria)/.test(q))return {topic:'recaida',v:{}}
 if(/(urgencia|hospitalaria|alta en financiacion|alta hospital|alta en el registro|alta en el sistema|alta de un centro|alta de un medicamento|alta en la seguridad social)/.test(q))return null
 if(!/\b(altas?|altaren|altarekin|altarik|altak|alta[tr]en|altan|altaz|disconformidad|365|366|545|730|prorroga)\b|(?:\d+ (?:dias|egun).{0,15}(?:baja|bajan|incapacidad|it\b))|un ano de baja|baja.*un ano|bajan.*urtebete/.test(q))return null
 if(/baja y (el )?alta.*(misma|mismo)|alta y baja.*mismo|baja.*alta.*simultane/.test(q))return null
 if(/propuesta de incapacidad permanente/.test(q)&&!/(disconfor|impugn|plazo|recurrir)/.test(q))return null
 const v={}
 const m=q.match(/\b(\d{1,3}) (?:dias|egun)\b|\bdia (\d{1,3})\b/)
 const n=+(m?.[1]||m?.[2])
 if(n>365&&n<545&&!/menos de|antes de|aurretik/.test(q))v.phase='after'
 if(n>0&&n<365&&/dias de (?:it|baja|incapacidad)|dia \d+ de baja/.test(q))v.phase='first'
 if(/agotados (?:los )?365|una vez agotados (?:los )?365|tras (?:los )?365|despues de (?:los )?365|365 (?:dias )?(?:agotados|superados)|365 egun(?:ak)? (?:agortuta|igaro ondoren)/.test(q))v.phase='after'
 if(/antes de (?:agotar )?(?:los )?365|primeros 365|menos de 365|sin agotar (?:los )?365|365 egun.*aurretik|lehen 365/.test(q))v.phase='first'
 if(n>=545&&/agotad|lleva|cumpl/.test(q)||/agotados (?:los )?545|545 dias agotados/.test(q))v.phase='end'
 if(/alta.*(?:propuesta de (?:incapacidad permanente|ip))/.test(q)){v.act='issued';v.cause='ip'}
 else if(/propuest|propone|propuesto|propon|proposamen/.test(q))v.act='proposal'
 else if(/sin alta|sin que haya alta|sin que se (?:haya )?(?:dado|emiti)|no (?:hay|existe) alta|altarik (?:gabe|ez)/.test(q))v.act='no'
 else if(/me (?:da|dio|han dado|dieron) (?:el |de )?alta|alta (?:ya |medica )?(?:emitida|notificada|expedida|firmada)|me (?:ha dado|han notificado) (?:el |de )?alta|alta medica de la mutua|impugn|disconfor|no estoy de acuerdo|recurrir|alta eman|ados ez|ez nago ados/.test(q))v.act='issued'
 if(/\bmutua(?:k|ren|rekin)?\b/.test(q)&&!/inss|gsin/.test(q))v.issuer='mutua'
 else if(/(inss|gsin)/.test(q)&&!/mutua/.test(q))v.issuer='inss'
 if(/(profesional|laboral.*accidente|accidente (?:de trabajo|laboral)|lan istripu)/.test(q)&&!/comun/.test(q))v.risk='work'
 if(/contingencia comun|enfermedad comun|kontingentzia arrunt/.test(q)&&!/profesional/.test(q))v.risk='common'
 if(/sin respuesta en plazo|sin contestar en plazo/.test(q))v.stage='late'
 if(/antes de agotar (?:los )?12 meses/.test(q))v.yearlimit='yes'
 if(/por (curacion|mejoria|incomparecencia injustificada)/.test(q))v.cause='yes'
 if(/\b365\b|un ano de baja/.test(q)&&!/antes de|despues de|primeros|tras |agota|agortuta|menos de|superados|aurretik|lehen |ondoren/.test(q))delete v.phase
 if(v.act==='no')delete v.issuer
 if(v.issuer!=='mutua'||v.act!=='proposal')delete v.stage
 if(v.issuer!=='mutua'||v.act!=='issued')delete v.yearlimit
 if(v.issuer!=='inss'||v.act!=='issued')delete v.cause
 if(/(?:antes|despues|menos|mas) de (?:los )?545|entre .*365.*545/.test(q)&&!/(agotados|tras los|superados) (?:los )?365/.test(q))delete v.phase
 if(/(sin saber|desconozco|no se si|no tengo claro|ignoro|ez dakit|sin especificar|podria ser|\bo propuesta|\bo (?:es )?(?:un )?alta|antes o despues|mutua o (?:el )?inss|comun o profesional)/.test(q))return {topic:'it',v:{}}
 return {topic:'it',v}
}
function decide(topic,v={}){
 const ask=k=>v[k]==='unknown'?{stop:k}:{ask:k}
 const done=id=>({id}),stop=k=>({stop:k})
 if(topic==='vigencia')return done('via-vigencia')
 if(topic==='it'){
 if(!v.act||v.act==='unknown')return ask('act')
 if(v.act!=='no'&&(!v.issuer||v.issuer==='unknown'))return ask('issuer')
 if(!v.phase||v.phase==='unknown')return ask('phase')
 if(v.phase==='end')return v.act==='no'?done('it-limite'):stop('end')
 if(v.act==='no'){
 if(v.phase==='after')return done('it-prorroga')
 if(!v.risk||v.risk==='unknown')return ask('risk')
 return done('it-alta')
 }
 if(v.act==='proposal'){
 if(v.issuer!=='mutua'||v.phase!=='first')return stop('proposal')
 if(!v.risk||v.risk==='unknown')return ask('risk')
 if(v.risk!=='common')return stop('proposal')
 if(!v.stage||v.stage==='unknown')return ask('stage')
 return done(v.stage==='late'?'it-silencio':'it-mutua')
 }
 if(!v.risk||v.risk==='unknown')return ask('risk')
 if(v.issuer==='mutua'){
 if(v.risk!=='work'||v.phase!=='first')return stop('mutua')
 if(!v.yearlimit||v.yearlimit==='unknown')return ask('yearlimit')
 return v.yearlimit==='yes'?done('it-revision'):stop('yearlimit')
 }
 if(v.issuer==='inss'&&v.phase==='after'){
 if(!v.cause||v.cause==='unknown')return ask('cause')
 return v.cause==='yes'?done('it-disconformidad'):v.cause==='ip'?done('it-permanente'):stop('cause')
 }
 if(v.phase==='first'&&['health','inss'].includes(v.issuer))return done('it-impugnacion')
 return stop('issuer')
 }
 if(topic==='recaida'){
 if(!v.previous||v.previous==='unknown')return ask('previous')
 if(v.previous==='ip')return done('it-denegacion')
 if(v.previous==='limit')return stop('end')
 if(!v.same||v.same==='unknown')return ask('same')
 if(v.same==='special')return done('it-menstruacion')
 if(v.same==='no')return stop('same')
 if(!v.elapsed||v.elapsed==='unknown')return ask('elapsed')
 return v.elapsed==='within'?done('it-recaida'):stop(v.elapsed)
 }
 if(topic==='via'){
 for(let k of ['tripyear','tripbase','permission','expense']){
 if(!v[k]||v[k]==='unknown')return ask(k)
 if(k==='tripyear'&&v[k]!=='this'||['tripbase','permission'].includes(k)&&v[k]==='no')return stop(k)
 }
 if(v.expense==='company'){
 if(!v.companion||v.companion==='unknown')return ask('companion')
 if(v.companion==='no')return stop('companion')
 if(!v.overnight||v.overnight==='unknown')return ask('overnight')
 return done(v.overnight==='yes'?'via-tarifas':'via-ambulatorio')
 }
 return done({stay:'via-tarifas',papers:'via-justificantes',ride:'rei-coche'}[v.expense])
 }
 if(topic==='centro')return !v.center||v.center==='unknown'?ask('center'):done({renew:'cen-renovacion',open:'cen-apertura',close:'cen-cierre',staff:'cen-comunicacion',check:'cen-registro',change:'cen-cambios'}[v.center])
 if(topic==='ort'){
 if(!v.ort||v.ort==='unknown')return ask('ort')
 if(v.ort==='pres')return done('ort-prescribir')
 if(!v.ortcode||v.ortcode==='unknown')return ask('ortcode')
 if(v.ortcode==='no')return stop('ortcode')
 if(v.ort==='renew'){
 if(!v.ortrenew||v.ortrenew==='unknown')return ask('ortrenew')
 return v.ortrenew==='no'?stop('ortrenew'):done('ort-renovar')
 }
 if(v.ort==='ec')return done('ort-ec')
 if(!v.dispense||v.dispense==='unknown')return ask('dispense')
 return done(v.dispense==='yes'?'ort-reintegro':'ort-directo')
 }
 if(topic==='far'){
 if(!v.drug||v.drug==='unknown')return ask('drug')
 if(v.drug==='coverage'){
 if(!v.indic||v.indic==='unknown')return ask('indic')
 return v.indic==='yes'?done('far-visado'):stop('indic')
 }
 return done({doc:'far-informe',diet:'pro-dieta',off:'far-fuera'}[v.drug])
 }
 return stop('none')
}
if(typeof module!=='undefined')module.exports={classify,decide,questions}
