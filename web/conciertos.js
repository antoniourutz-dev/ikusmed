'use strict'
// Resúmenes de consulta. Cada entrada conserva su ámbito y localizador documental.
const concertGroups=[
 ['Logopedia · Instrucción de 2025','Logopedia · 2025eko jarraibidea'],
 ['Derivaciones y pruebas','Bideratzeak eta probak'],
 ['Tratamientos y consultas','Tratamenduak eta kontsultak'],
 ['Transporte, ingreso y otras prestaciones','Garraioa, ospitaleratzea eta beste prestazio batzuk']
]
const continuity='Visado previo de Inspección Médica para la autorización de la Delegación Territorial. Cada 35 sesiones el centro concertado debe realizar una consulta de continuidad y enviar un informe médico a Inspección. Para continuar se necesita autorización. El límite es por proceso y no se reinicia con el informe.'
const age4='Mayores de 4 años. La instrucción no aclara el supuesto de 4 años exactos.'
const neuro='Rehabilitación, Neurología o Neurología Pediátrica'
const dental='ORL de Osakidetza. Excepcionalmente, Cirugía General, Cirugía Pediátrica, Neumología Pediátrica o Cirugía Maxilofacial de Osakidetza si se cumplen los demás criterios.'
const oral='Se excluyen las demencias y las intervenciones de fisura palatina, labio leporino o anquiloglosia realizadas fuera del SNS.'
function speech(id,title,limit,code,age,doctor,inclusions,source){
 return {id,title,group:0,source:source+' · pp. 5–7',summary:limit+' sesiones como máximo por proceso',rows:[
 ['CIE-10 / CIE-11',code],['Indicación',inclusions],['Edad y condiciones',age],['Prescripción',doctor],
 ['Visado y continuidad',id==='disfonia'?'Visado previo de Inspección Médica. La disfonía queda exceptuada de la consulta de continuidad de la sesión 35. El máximo sigue siendo 37.':continuity],
 ...(source==='pp. 2–3'?[['Exclusiones del grupo M26.5 / DA0E.6',oral]]:[])
 ]}
}
const concertEntries=[
 {id:'logopedia',group:0,title:'Logopedia en centros concertados',source:'pp. 1–7',summary:'Visado inicial, informe y continuidad',rows:[
 ['Ámbito','Gipuzkoa · Aransgi y Matia. Rehabilitación de una función disminuida por un proceso patológico, con objetivo de recuperación. La modificación de 2025 es la referencia de esta sección frente al resumen de 2023.'],
 ['Inicio','Todas las peticiones requieren autorización previa de la Delegación Territorial mediante visado de Inspección Médica. Comprobar indicación, edad, prescriptor y exclusiones.'],
 ['Continuidad',continuity+' Excepción expresa a la revisión de las 35 sesiones en disfonía, con un máximo de 37.'],
 ['Documentación','El informe de continuidad corresponde al centro. La instrucción no detalla una lista cerrada de documentos para la primera petición.']]},
 speech('afasia','Afasia',80,'R47.01 / MA80.0',age4,neuro,'Pérdida adquirida del lenguaje por lesión del sistema nervioso central. Incluye las formas de Broca, Wernicke, global, expresiva y receptiva, entre otras.','p. 2'),
 speech('disartria','Disartria',50,'I69.922 / MA80.2Z',age4,neuro+' o Cirugía Maxilofacial','Dificultad de articulación por alteraciones del tono o movimiento de los músculos fonatorios secundarias a lesiones del sistema nervioso central.','pp. 3–4'),
 speech('disfonia','Disfonía y nódulos vocales',37,'R49.0 / MA82.1Z','Mayores de 6 años.','ORL de Osakidetza','Alteración del timbre con o sin lesión, incluida ronquera. Excepción laboral para nódulos de cuerdas vocales por uso continuado de la voz en profesores, cantantes, actores, teleoperadores y locutores. El tratamiento corresponde a la mutua.','p. 4'),
 speech('implante','Hipoacusia de percepción con implante coclear',160,'Z96.21, H90.5 / AB50.1, QB51.3','Hasta la escolarización obligatoria. Para nacidos en el último trimestre del año, desde el implante hasta cumplir 6 años.','ORL de Osakidetza','Sordera infantil sin adquisición del lenguaje. Incluye preparación y rehabilitación auditiva tras la cirugía del implante coclear.','p. 4'),
 ...[['labio','Labio leporino','Q36 / LA40.Z'],['fisura','Fisura palatina','Q35 / LA42.Z'],['anquiloglosia','Anquiloglosia','Q38.1 / LA31.2']].map(([id,t,c])=>speech(id,t,35,c,age4+' En menores de 4 años solo si hubo intervención en Osakidetza.',dental,'Anomalías funcionales dentofaciales. '+(id==='anquiloglosia'?'Se exige cirugía previa en Osakidetza a cualquier edad. Se excluye la anquiloglosia sin intervenir.':t+'.'),'pp. 2–3')),
 speech('orofaringea','Disfagia orofaríngea',50,'R13.12 / MD93',age4,'Rehabilitación o Neurología de Osakidetza','Anomalía funcional dentofacial de origen neurológico, especialmente tras ictus, esclerosis o enfermedad de Parkinson.','pp. 2–3'),
 speech('disfagia','Disfagia no especificada',50,'R13.10, R13.19 / DD90.1',age4,dental,'Anomalías funcionales dentofaciales. Incluye deglución atípica y disfagia cervical o neurógena.','pp. 2–3'),
 {id:'exclusiones',title:'Exclusiones de logopedia',group:0,source:'p. 6',summary:'Supuestos excluidos y contingencia profesional',rows:[
 ['Habla y desarrollo','Alteraciones de la inteligibilidad, autismo, balbuceo o lalación, disfasia, disfemia o tartamudeo, dislalia, dislexia y trastornos del desarrollo del lenguaje o del habla.'],
 ['Adquisición y audición','Alteraciones de adquisición del lenguaje o lectoescritura durante el desarrollo, discapacidad intelectual y alteraciones vinculadas a ella. Para alteraciones auditivas comprobar la salvedad de Aransgi y los criterios específicos de implante coclear.'],
 ['Voz','Laringuectomía total y nódulos vocales de origen profesional por uso continuado de la voz. Ver la ficha de disfonía para el circuito de mutua.'],
 ['Causa psicológica','Taquilalia, verborrea o logorrea, bradilalia, mutismo, estereotipia, logoclonia, ecolalia, palilalia, taquifemia y tartajeo.'],
 ['Otros supuestos','Demencias, trastornos psiquiátricos con alteraciones graves de conducta o falta de aceptación o colaboración del paciente o de la familia.']]},
]
function addConcertGuide(group,id,title,summary,source,...rows){
 concertEntries.push({group,id,title,summary,source,rows})
}
addConcertGuide(1,'volantes','Volantes y autorización delegada','Ambulatorio, ingreso y excepciones','§§ 1–2 y normas generales · instrucción de 28/04/2006',
 ['Condición general','Falta o saturación de medios de Osakidetza. La Delegación Territorial (DT) centralizaba las derivaciones excepcionales por avería y por lista de espera.'],
 ['Ambulatorios','Solicitud a la Inspección Médica correspondiente, salvo delegación específica o circuito propio.'],
 ['Ingresados','El hospital podía autorizar ingresos, tratamientos y pruebas mientras durase el ingreso. Comprobar aseguramiento, sello de Dirección Médica con identificación del centro y «autorización delegada», y responsable identificado.'],
 ['Excepciones','En Urgencias por falta de camas se especificaba el motivo en el volante. Media y larga estancia, hospitalización psiquiátrica y lista de espera tenían protocolos propios.'])
addConcertGuide(1,'rmn','Resonancia magnética nuclear · RMN','Destino según OSI y excepciones de visado','§ 1 · Resonancia',
 ['Regla de la guía','Radiología en hospitales e Inspección en ambulatorios, con las excepciones siguientes.'],
 ['Osatek','Donostia, Rentería, Zumarraga y Eibar. OSI Donostialdea, Goierri–Alto Urola y Bajo Deba. Sin visado de Inspección. Osatek remitía a Resonancia Manterola las solicitudes de imán abierto.'],
 ['Tolosa','Clínica de la Asunción, sin visado de Inspección.'],
 ['Irún y Arrasate','Policlínica para Bidasoa y Centro Diagnóstico móvil para Alto Deba. Para técnicas no disponibles, la subcontratación requería autorización previa de la DT.'],
 ['Oncológico','Actividad generada por el propio centro, sin visado de Inspección.'])
addConcertGuide(1,'mama','Radiología, TAC y mama','Oncológico · alcance del visado','§ 1 y resumen',
 ['Sin visado en la guía','TAC generado en el centro, ecografía mamaria, mamografía, PAAF y BAG. El resumen acota las mamografías a controles sucesivos de estudios previos en el centro.'],
 ['Otras pruebas','Galactografía y estudio estereotáxico de mama. El resumen señala falta de medios propios y para el estudio estereotáxico lesiones malignas o premalignas. Confirmar el circuito específico.'])
addConcertGuide(1,'nuclear','Medicina nuclear y PET-TAC','Oncológico · protocolo específico de PET','§ 1 y anexo PET-TAC',
 ['Circuito histórico','La sección general indicaba ausencia de visado de Inspección. Incluía gammagrafías, cistografía isotópica, TSH por RIA, SPECT cerebral, ganglio centinela y OctreoScan. PET-TAC tenía protocolo propio.'],
 ['Derivación directa','Radio 223 desde el Hospital Universitario Donostia (HUD) y DaTSCAN desde la Unidad de Movimientos Anormales de Neurología del HUD.'])
addConcertGuide(1,'digestivo','Endoscopia digestiva y anatomía patológica','Oncología y cribado colorrectal','§ 1 y resumen',
 ['Endoscopias','Oncológico para patología oncológica o diagnóstico no asumible por la red. Cribado colorrectal en hospitales de Osakidetza y La Asunción para Tolosaldea, salvo lista de espera.'],
 ['Muestras','Anatomía patológica principalmente generada por el propio centro. El resumen vincula citología a falta de medios propios.'])
addConcertGuide(1,'audiometria','Audiometría e impedanciometría','Aransgi · principalmente infantil','§ 1 y resumen',
 ['Disponibilidad','El apartado de pruebas señala saturación de medios públicos y el resumen menciona inexistencia de medios propios. Verificar disponibilidad y autorización antes de derivar.'])
addConcertGuide(2,'rehab','Rehabilitación general y especial','Matia, ASPACE y Aransgi','§§ 2–3',
 ['Matia Calvo','Donostialdea, sin visado. Donostia, Lasarte, Zarautz y Hernani. Consultas de convalecencia, geriatría y rehabilitación también sin visado.'],
 ['ASPACE','Parálisis cerebral infantil y patologías relacionadas. Se excluía a quienes ya hubieran cumplido 18 años o los cumplieran ese año. Adultos por vía conjunta con Diputación, sin visado de Inspección. Atención temprana fuera de criterio a servicios sociales.'],
 ['Aransgi','Sordera infantil o hipoacusia bilateral grave. Excluía sordera adquirida en adultos y lectura labial como única prestación. Consultas de adaptación de prótesis auditiva infantil. Para logopedia consultar la modificación de 2025.'])
addConcertGuide(2,'bihotz','Rehabilitación cardiaca · BIHOTZ','Sectorización y derivación por protocolo','§ 2 · Rehabilitación cardiaca',
 ['BIHOTZ','Tolosaldea a Donostia. Bajo Deba y Goierri–Alto Urola a Urretxu. La guía indicaba protocolo sin visado de Inspección para esta rehabilitación.'],
 ['Otros destinos','Donostialdea y Bidasoa al HUD. Policlínica para pacientes intervenidos de cirugía cardiaca en el propio centro, con derivación directa controlada por la DT.'])
addConcertGuide(2,'dialisis','Hemodiálisis y diálisis domiciliaria','Hospital Universitario Donostia · Nefrología','§ 2 · Diálisis',
 ['Centro','Policlínica por falta de plazas públicas, con autorización del HUD.'],
 ['Domicilio','Control de Nefrología del HUD. Baxter y Fresenius para diálisis peritoneal continua o con cicladora. Baxter y Palex para hemodiálisis, con equipo portátil en Palex.'])
addConcertGuide(2,'oxigeno','Oxigenoterapia domiciliaria','Oxígeno, concentrador y revisión','§ 2 y anexo de terapias respiratorias · noviembre de 2021',
 ['Botella o concentrador','En insuficiencia respiratoria crónica, el anexo recogía como alternativas saturación arterial ≤ 93 %, pulsioximetría en reposo < 90 %, PaO₂ < 55 mmHg o PaO₂ entre 55 y 60 mmHg con hipertensión pulmonar, cor pulmonale, insuficiencia cardiaca congestiva, hematocrito > 55 % o arritmia.'],
 ['Atención Primaria y residencias','Pulsioximetría < 90 % y autorización de tres meses, con excepción justificada si estaba contraindicada la derivación a Neumología. Para cefalea en racimos se contemplaba prescripción excepcional por Neurología.'],
 ['Oxígeno líquido','Neumología o especialidad relacionada. En oxigenoterapia crónica imprescindible, actividad o autonomía de marcha y desaturación < 90 % corregible con oxígeno en marcha de seis minutos. El anexo también recogía flujos crónicos > 8 l/min y casos sin oxigenoterapia crónica con esa desaturación corregible.'],
 ['Portátil','Criterios del líquido. Acceso directo con vida laboral o académica activa. En el resto, uso correcto del líquido durante al menos tres meses verificado por la Unidad de Terapias Respiratorias en Linde, sin visado de Inspección en ese circuito.'],
 ['Alto flujo','Excepcional, con prueba hospitalaria que documentase beneficios clínicos y fisiológicos y sin alternativa factible.'])
addConcertGuide(2,'ventilacion','CPAP, BIPAP y aerosolterapia','Prescripción, estudio y revisión','§ 2 y anexo de terapias respiratorias · noviembre de 2021',
 ['Apnea obstructiva del sueño','Neumología de Osakidetza y circuito de Terapias Respiratorias. Polisomnografía o poligrafía con índice de apneas e hipopneas ≥ 30. Desde 20 hasta menos de 30, autorización provisional y revisión a tres meses.'],
 ['Otras modalidades','BIPAP ST y respiradores de presión o volumen en hipoventilación. Para monitor de apnea infantil, prescripción de Pediatría de Osakidetza. Confirmar el órgano de visado porque el anexo deja incompleta esa referencia.'],
 ['Nebulizador','Visado de Inspección con prescripción de Neumología, especialista relacionado o médico de residencia de mayores. Entre los ejemplos figuran fibrosis quística, EPOC, asma, bronquiectasias y trasplante pulmonar.'])
addConcertGuide(2,'laser','Láser Candela y láser quirúrgico','Policlínica y Oncológico','§ 2 y resumen',
 ['Candela','Policlínica con visado de Inspección para angiomas planos de cara y cuello. Excepcionalmente, vasculitis tras radioterapia en torso superior.'],
 ['Quirúrgico','Oncológico para lesiones malignas o premalignas cutáneas, ginecológicas u ORL.'])
addConcertGuide(2,'oncologia','Consultas de oncología y tratamientos','Radioterapia, quimioterapia y Molemax','§§ 2–3',
 ['Sin visado de Inspección en la guía','Consultas de Oncología Médica y Radioterápica, quimioterapia y radioterapia. La tomoterapia se autorizaba fuera de Inspección.'],
 ['Dermatología','Molemax solo para exploraciones sucesivas en el centro y según criterios del HUD.'],
 ['Seguimiento','Unidad de soporte para personas tratadas en el centro. Consejo genético para pacientes oncológicos, excluidos familiares. También se recogía linfedema.'])
addConcertGuide(3,'transporte','Transporte sanitario no asistencial','Fuera de la CAPV · volantes de ida y vuelta','§ 4 · Transporte',
 ['Visado histórico','Solo para transporte fuera de Euskadi. Inspección para pacientes ambulatorios y Dirección hospitalaria, por delegación en Admisión, para ingresados.'],
 ['Volantes','Dos para consulta, ida y vuelta. Solo ida para hospitalización. Si el gasto se imputaba a la DT por orden de asistencia, Inspección debía usar además su volante propio.'])
addConcertGuide(3,'ambulancia','Transporte asistencial','Emergencias y traslados interhospitalarios','§ 4 · Transporte',
 ['Soporte vital avanzado','Dentro de la CAPV, movilización exclusiva por Emergencias de Osakidetza. Fuera de la CAPV, traslado interhospitalario gestionado por el hospital de origen y retorno a Gipuzkoa por la unidad de traslados de la DT.'],
 ['Soporte vital básico','Movilización por Emergencias de Osakidetza. Incluía traslados interhospitalarios dentro de la CAPV.'])
addConcertGuide(3,'ingreso','Hospitalización y subagudos','Matia, La Asunción y Policlínica','§ 5 · Hospitalización',
 ['Matia Calvo','Subagudos no quirúrgicos, convalecencia, rehabilitación, psicogeriatría, paliativos y larga estancia a través de Admisión del HUD.'],
 ['La Asunción','Atención médico-quirúrgica comarcal y subagudos de Tolosaldea sin visado.'],
 ['Policlínica','Admisión hospitalaria para falta de camas o UVI. Delegación Territorial para hemodiálisis en el centro y lista de espera quirúrgica autorizada.'])
addConcertGuide(3,'mental','Salud mental y adicciones','Estancia, hospital de día y recursos','§ 6 · Salud mental',
 ['Media estancia','San Juan de Dios de Donostia, Aita Menni de Arrasate y Sanatorio de Usurbil.'],
 ['Larga estancia','Aita Menni y San Juan de Dios de Arrasate, y Benito Menni de Elizondo. Hospitalización de día en Aita Menni. Psiquiatría legal y daño cerebral adquirido en Aita Menni con protocolos específicos.'],
 ['Otros recursos','Fundación Izan y AGIPAD para drogodependencias. Gautena para autismo. El listado de centros no determina por sí solo si procede visado.'])
addConcertGuide(3,'dental','Odontología con anestesia general o sedación','Documentación según institucionalización','§ 7 y anexo de odontología · apartados 3–5',
 ['Circuito','Solo exodoncias o cirugía oral financiable a Maxilofacial del hospital de referencia. Para tratamientos mixtos o no financiables, el anexo citaba Policlínica Gipuzkoa y Quirón Donostia.'],
 ['Institucionalizados','Servicios médicos de ASPACE, Uliazpi y Gautena enviaban informe específico, filiación completa y centro elegido a Prestaciones de la DT.'],
 ['No institucionalizados','Inspección remitía certificado con discapacidad expresa o, en su defecto, informe médico que detallase la deficiencia psicofísica, junto a filiación y centro elegido.'],
 ['Pago','Prestaciones comprobaba los documentos y comunicaba la autorización y el compromiso de pago al centro. La parte odontológica no financiada corría a cargo del usuario.'])
addConcertGuide(3,'otros','Otras prestaciones y convenios','Queratectomía, ortodoncia y programas','§§ 7–8',
 ['Autorización previa','Cuando la red vasca o el SNS no podían atender en tiempo y forma, la guía contemplaba autorización transitoria de la DT con pago directo al centro.'],
 ['Prestaciones no contratadas','La guía incluía queratectomía fototerapéutica con posibilidad de elegir Begitek, Policlínica Gipuzkoa o Quirón Donostia. También citaba ortodoncia en fisura labiopalatina sin desarrollar el circuito en ese apartado.'],
 ['Programas','PADI con odontólogos privados, detección precoz de cáncer de mama en el Oncológico y convenios sociosanitarios con Diputación para residencias y centros psicosociales.'])
const concertIndex=concertEntries.map(e=>{
 const tags=e.group===0?'logopedia logopediako aransgi matia sesiones saioak':concertGroups[e.group].join(' ')
 return [e,norm([e.title,tags,e.summary,...e.rows.flat()].join(' '))]
})
function concertFind(q,global=false){
 const words=norm(q).split(' ').filter(w=>w&&!/^(de|del|en|la|las|los|el|para|por|con|un|una|que|cuantas|cuantos|se|necesita|tiene|hay|son|y)$/.test(w))
 if(global&&(!words.some(w=>w.length>=3)||!words.length))return []
 if(/^(conciertos?|centros? concertados?|itunpeko zentroak)$/.test(norm(q)))return concertEntries
 return concertIndex.filter(([e,t])=>words.every(w=>t.includes(w))&&(!global||words.some(w=>w.length>=3&&!/^(visado|informe|sesiones|centro|gipuzkoa|autorizacion|inspeccion|atencion|consulta|especialista|primaria|tratamiento|criterios|medica|medico|paciente|documentacion)$/.test(w)))).map(([e])=>e)
}
const concertOpen=e=>btn('concert:'+e.id,'<span><strong lang="es">'+esc(e.title)+'</strong><small class="row-review '+(e.group?'row-review-alert':'')+'">'+tr(...(e.group?['Referencia histórica · abril 2023','Erreferentzia historikoa · 2023ko apirila']:['Edición 2025 · pendiente de validación','2025eko edizioa · balioztatzeko']))+'</small><small lang="es">'+esc(e.summary)+'</small></span>'+icon('file',18),'concertRow')
function concertHits(q){
 const hits=concertFind(q,true)
 if(!hits.length)return ''
 return heading(label('conciertos'),jump('conciertos','book',tr('Ver índice','Ikusi aurkibidea')))+'<div class="box">'+hits.slice(0,4).map(concertOpen).join('')+'</div>'
}
function concertList(){
 if(sensitive(filter))return block()
 const matches=concertFind(filter)
 return concertGroups.map((titles,i)=>{
  const items=matches.filter(e=>e.group===i)
  return items.length?heading(tr(...titles)+' · '+items.length)+'<div class="box">'+items.map(concertOpen).join('')+'</div>':''
 }).join('')||noResult()
}
function concertPage(){
 const e=concertEntries.find(v=>v.id===kind)
 const warning=info(tr('Gipuzkoa · Resúmenes pendientes de validación. La guía de abril de 2023 es histórica. Confirma los contratos y protocolos actuales con la Delegación Territorial.','Gipuzkoa · Laburpenak gaztelaniaz, balioztatu gabe. 2023ko apirileko gida historikoa da. Egiaztatu egungo kontratuak eta protokoloak Lurralde Ordezkaritzarekin.'),true)
 if(!e)return '<div class="actions noprint">'+btn('dw:start',tr('Circuito de derivaciones y conciertos','Deribazioen eta itunen ibilbidea'),'primary')+'</div><div class="controls">'+input('filter',tr('Buscar prestación, centro, CIE o requisito','Bilatu prestazioa, zentroa, GNS edo baldintza'),filter)+'</div>'+protect()+warning+'<div id="out">'+concertList()+'</div>'
 const back='<div class="actions noprint">'+btn('dw:entry-'+e.id,tr('Contrastar prestación y circuito','Prestazioa eta ibilbidea alderatu'),'primary')+jump('conciertos','book',tr('Todas las prestaciones','Prestazio guztiak'))+jump('dir','tel')+'</div>'
 const source=e.group?'Guía de derivación a centros y servicios contratados · abril de 2023 · Referencia histórica':'Delegación Territorial de Salud de Gipuzkoa · Modificación de la instrucción de logopedia · 26/02/2025'
 const related=e.group?[]:concertEntries.filter(v=>v.group===0&&v.id!==e.id)
 return back+(e.group?warning:info(tr('Logopedia concertada en Gipuzkoa · Criterios de 2025 pendientes de validación. Confirma su vigencia.','Itunpeko logopedia Gipuzkoan · 2025eko irizpideak gaztelaniaz, balioztatu gabe. Egiaztatu indarrean dauden.')))+
 '<article class="box concertBody" lang="es"><h2>'+esc(e.title)+'</h2><strong>'+esc(e.summary)+'</strong><dl>'+e.rows.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><small>'+source+' · '+esc(e.source)+'</small></article>'+
 (related.length?heading(tr('También en logopedia','Logopediako beste fitxa batzuk'))+'<div class="box">'+related.map(concertOpen).join('')+'</div>':'')
}
