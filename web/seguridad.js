'use strict'
// Fuentes y servicios revisados el 29/12/2026. Solo salidas del navegador a portales públicos.
const ssRoot='https://www.seg-social.es/wps/portal/wss/internet/'
const ssInfo=ssRoot+'Trabajadores/PrestacionesPensionesTrabajadores/10952/'
const ssPortal='https://prestaciones.seg-social.es/'
const ssLinks={
 portal:ssPortal+'prestaciones-enfermedades-accidentes/incapacidad-temporal.html',
 status:ssPortal+'servicio/consulta.html',
 forms:ssRoot+'Pensionistas/Servicios/34887/40968/41028?changeLanguage=es',
 faq:ssRoot+'FAQ?temaPregunta=Incapacidad+temporal&view=FAQs_detalle_tema',
 phones:ssRoot+'ServicioAtencionTelefonica?changeLanguage=es',
 offices:ssRoot+'OficinaSeguridadSocial/?changeLanguage=es',
 appointment:'https://sede.seg-social.gob.es/wps/portal/sede/sede/Ciudadanos/cita%2Bprevia%2Bpara%2Bpensiones%2By%2Botras%2Bprestaciones/202910',
 direct:'https://w6.seg-social.es/ProsaInternetAnonimo/OnlineAccess?ARQ.IDAPP=CPMSWACS&ARQ.SPM.ACTION=LOGIN&ARQ.SPM.APPTYPE=SERVICE&ORGANISMO=I',
 question:'https://w6.seg-social.es/ProsaInternetAnonimo/OnlineAccess?ARQ.IDAPP=BZCOCONS&ARQ.SPM.ACTION=LOGIN&ARQ.SPM.APPTYPE=SERVICE',
 importass:'https://portal.seg-social.gob.es/wps/portal/importass/importass',
 special:ssInfo+'6109?changeLanguage=es',
 rules:ssInfo+'28362?changeLanguage=es',
 requirements:ssInfo+'28362/28363?changeLanguage=es',
 amount:ssInfo+'28362/28365?changeLanguage=es',
 duration:ssInfo+'28362/28368?changeLanguage=es',
 payment:ssInfo+'28362/28370?changeLanguage=es',
 relapse:ssInfo+'28362/befbbf00-8d32-40b5-85b6-89073961cb45?changeLanguage=es',
 review:ssInfo+'28362/28375?changeLanguage=es',
 documents:ssInfo+'28362/28382?changeLanguage=es',
 manual:'https://www.seg-social.es/wps/wcm/connect/wss/d24cc76a-e1f4-49b6-b36f-fb8fc00a32a7/Manual%2BTiempos%2B%C3%93ptimos%2BIT_Castellano_v4.0_%2BAccesibilidad.pdf?MOD=AJPERES',
 law:'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a169',
 money:'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a173',
 change:'https://www.boe.es/buscar/act.php?id=BOE-A-2026-21872',
 appeal:'https://www.boe.es/buscar/act.php?id=BOE-A-2009-15442#a4'
}
const ssLink=(id,t)=>link(ssLinks[id],t+' ↗','mini')
const ssJump=(key,t,cl='mini')=>btn('ss:'+key,icon(key==='contacto'?'tel':key==='subsidio'?'calc':'seguridad',17)+t,cl)
const ssPhoneData=()=>[
 ['915421176','INSS · '+tr('Prestaciones','Prestazioak'),tr('Consultas sobre la baja, el subsidio, la solicitud y los documentos.','Bajari, subsidioari, eskaerari eta agiriei buruzko argibideak.'),tr('Lunes a viernes, 9:00–20:00, salvo festivos.','Astelehenetik ostiralera, 9:00–20:00, jaiegunetan izan ezik.'),'prestacion prestaciones ayuda subsidio pago directo baja it abe incapacidad consultas inss gsin'],
 ['915412530','INSS · '+tr('Cita previa','Hitzordua'),tr('Sistema automático para los centros de atención e información (CAISS). Ten a mano la identificación y el código postal.','Arreta eta informazio zentroetarako (CAISS) sistema automatikoa. Izan eskura identifikazioa eta posta-kodea.'),tr('Todos los días, 24 horas.','Egunero, 24 orduz.'),'inss gsin caiss cita previa pedir reservar hitzordua oficina'],
 ['915410291','TGSS · '+tr('Afiliación y cuotas','Afiliazioa eta kuotak'),tr('Tesorería. Altas laborales, cotizaciones, deudas, Sistema RED e Importass.','Diruzaintza. Laneko altak, kotizazioak, zorrak, RED sistema eta Importass.'),tr('Lunes a jueves, 9:00–18:00. Viernes, 9:00–14:30. Salvo festivos.','Astelehenetik ostegunera, 9:00–18:00. Ostiraletan, 9:00–14:30. Jaiegunetan izan ezik.'),'tgss tesoreria afiliacion cuotas cotizacion cotizaciones deudas autonomos importass red diruzaintza kotizazioa afiliazioa']
]
function ssPhoneCard(c){
 const [n,title,usage,time]=ssPhoneData().find(x=>x[0]===c.nums[0])
 const label=n.replace(/(\d\d)(\d\d\d)(\d\d)(\d\d)/,'$1 $2 $3 $4')
 return '<section class="ss-phone box"><h3>'+title+'</h3><div class="ss-tel"><a href="tel:+34'+n+'">'+icon('tel',20)+label+'</a>'+ib('telcopy:'+n,'copy',tr('Copiar teléfono ','Kopiatu telefonoa ')+label,18)+'</div><p>'+usage+'</p><small>'+time+'</small>'+
 (page==='seguridad'?ssLink(['question','appointment','importass'][ssPhoneData().findIndex(x=>x[0]===n)],n==='915421176'?tr('Buzón de consultas','Kontsulten postontzia'):n==='915412530'?tr('Pedir cita en línea','Eskatu hitzordua sarean'):'Importass'):ssJump('contacto',tr('Ver canales oficiales','Ikusi bide ofizialak')))+'</section>'
}
function ssContact(){
 return '<p class="ss-lead">'+tr('Para una prestación llama al INSS. Si quieres una cita, utiliza la línea automática. Las cotizaciones se consultan en la Tesorería.','Prestazioetarako deitu GSINera. Hitzorduetarako erabili linea automatikoa. Kotizazioak Diruzaintzan kontsultatzen dira.')+'</p>'+
 '<div class="ss-phones">'+contacts.filter(c=>c.type==='ss').map(ssPhoneCard).join('')+'</div>'+
 '<div class="box ss-sheet"><h2>'+tr('Oficinas y gestiones en línea','Bulegoak eta sareko izapideak')+'</h2><p>'+
 tr('Busca por provincia y localidad. Elige un centro de atención e información de la Seguridad Social para prestaciones. Confirma la dirección y el horario de esa oficina antes de ir.','Bilatu probintziaren eta herriaren arabera. Prestazioetarako, hautatu Gizarte Segurantzako arreta eta informazio zentro bat. Joan aurretik egiaztatu helbidea eta ordutegia.')+'</p><div class="actions">'+
 ssLink('offices',tr('Buscar oficina','Bilatu bulegoa'))+ssLink('direct',tr('Cita sin certificado','Hitzordua ziurtagiririk gabe'))+ssLink('status',tr('Estado de mi solicitud','Nire eskaeraren egoera'))+ssLink('portal',tr('Tramitar una baja','Baja izapidetu'))+'</div></div>'+
 info(tr('Las llamadas a números 91 dependen de tu tarifa. Una consulta o una cita no sustituye la presentación en plazo. Usa el trámite oficial para los informes de salud y conserva el justificante.','91 zenbakien kostua tarifaren araberakoa da. Kontsulta edo hitzordua ez da epe barruko aurkezpenaren ordezkoa. Erabili izapide ofiziala osasun-txostenetarako eta gorde egiaztagiria.'))+
 '<div class="actions extras">'+ssLink('phones',tr('Teléfonos y horarios oficiales','Telefono eta ordutegi ofizialak'))+btn('go:dir',tr('Inspección médica de Euskadi','Euskadiko ikuskaritza medikoa'),'mini')+'</div>'
}
// Servicios que figuran en la categoría de incapacidad temporal del Portal de Prestaciones.
const ssServices=()=>[
 ['pago','prestacion-pago-directo-incapacidad-temporal',tr('Solicitar el pago directo','Zuzeneko ordainketa eskatu'),tr('Cuando corresponde pagar al INSS. Comprueba qué entidad cubre la baja y si procede el pago por la mutua.','GSINek ordaindu behar duenean. Egiaztatu zein erakundek estaltzen duen baja eta mutuak ordaindu behar duen.')],
 ['alta','revision-alta-medica-incapacidad-temporal',tr('Revisar un alta médica','Alta medikoa berrikusi'),tr('Identifica quién firmó el alta y cuándo se notificó. Revisa los plazos antes de iniciar la solicitud.','Egiaztatu nork sinatu duen alta eta noiz jakinarazi den. Berrikusi epeak eskaera egin aurretik.')],
 ['alta','recaida-incapacidad-temporal',tr('Pedir una nueva baja por recaída','Berrerortzeagatiko baja eskatu'),tr('Para que el INSS valore una nueva baja por la misma patología u otra similar en los supuestos de su competencia.','GSINek bere eskumeneko kasuetan patologia beragatik edo antzekoagatik baja berria baloratzeko.')],
 ['alta','revision-medica-por-prorroga-incapacidad-temporal-por-mejoria',tr('Pedir revisión por mejoría','Hobekuntzagatik berrikuspena eskatu'),tr('Si durante la prórroga se ha producido una mejoría que podría permitir la vuelta al trabajo.','Luzapenean lanera itzultzea ahalbidetu dezakeen hobekuntza gertatu bada.')],
 ['origen','determinacion-contingencia-causante-incapacidad-temporal',tr('Determinar el origen de la baja','Bajaren jatorria zehaztu'),tr('Solicitar al INSS que determine si la contingencia es común o profesional.','Eskatu GSINi kontingentzia arrunta edo profesionala den zehazteko.')],
 ['origen','incremento-prestaciones-incumplimiento-riesgos-laborales',tr('Recargo por falta de medidas preventivas','Prebentzio-neurririk ezagatiko errekargua'),tr('Solicitar un incremento o presentar alegaciones por incumplimientos de seguridad y salud laboral.','Laneko segurtasuneko eta osasuneko ez-betetzeengatik gehikuntza eskatu edo alegazioak aurkeztu.')],
 ['documentos','presentar-informes-medicos',tr('Aportar informes médicos','Txosten medikoak aurkeztu'),tr('Aportar documentación para que se valore una incapacidad en un expediente.','Espediente batean ezintasuna baloratzeko agiriak aurkeztu.')],
 ['documentos','incapacidad-temporal-extranjero',tr('Baja iniciada en el extranjero','Atzerrian hasitako baja'),tr('Presentar partes de baja, confirmación y alta e informes emitidos en el extranjero.','Atzerrian egindako baja-, berrespen- eta alta-agiriak eta txostenak aurkeztu.')],
 ['pago','compensacion-gastos-transporte-reconocimiento-medico',tr('Gastos de transporte','Garraio-gastuak'),tr('Para reconocimientos médicos y determinados desplazamientos por riesgos profesionales cubiertos por el INSS.','Azterketa medikoetarako eta GSINek estalitako lanbide-arriskuen ondoriozko joan-etorri jakin batzuetarako.')],
 ['pago','reintegro-gastos-ortoprotesicos-contingencias-profesionales',tr('Reintegro de gastos ortoprotésicos','Ortoprotesien gastuak itzultzea'),tr('Para gastos derivados de contingencias profesionales cubiertas por el INSS.','GSINek estalitako kontingentzia profesionalen ondoriozko gastuetarako.')],
 ['pago','solicitar-pagos-pendientes-a-pensionistas-tras-su-fallecimiento',tr('Pagos pendientes tras el fallecimiento','Heriotzaren ondoren ordaintzeko dauden zenbatekoak'),tr('Servicio para importes pendientes de una persona pensionista fallecida.','Hildako pentsiodun baten ordaindu gabeko zenbatekoetarako zerbitzua.')],
 ['certificados','certificado-prestaciones-unificado',tr('Certificado unificado de prestaciones','Prestazioen ziurtagiri bateratua'),tr('Consultar en un documento los certificados de prestaciones disponibles.','Eskuragarri dauden prestazioen ziurtagiriak dokumentu batean kontsultatu.')],
 ['certificados','certificaciones-prestaciones-individual',tr('Certificado individual de prestaciones','Prestazioen banakako ziurtagiria'),tr('Obtener el certificado de una prestación concreta.','Prestazio jakin baten ziurtagiria lortu.')],
 ['certificados','certificado-retenciones-ingresos-irpf',tr('Certificado de retenciones del IRPF','PFEZaren atxikipenen ziurtagiria'),tr('Consultar las retenciones e ingresos a cuenta a efectos fiscales.','Zerga-ondorioetarako atxikipenak eta konturako sarrerak kontsultatu.')]
]
const ssServiceURL=i=>ssPortal+'servicio/'+ssServices()[i][1]+'.html'+(i>=4&&![8,9].includes(i)?'?categoria=incapacidad-temporal':'')
const ssCategories=()=>[
 ['alta',tr('Alta o recaída','Alta edo berrerortzea')],['pago',tr('Cobros y gastos','Kobrantzak eta gastuak')],['origen',tr('Origen laboral','Laneko jatorria')],
 ['documentos',tr('Enviar informes','Txostenak bidali')],['certificados',tr('Certificados','Ziurtagiriak')],['todos',tr('Ver todo','Ikusi dena')]
]
function ssDeadlines(){
 return '<div class="ss-deadlines"><section><b>'+tr('Alta del INSS tras agotar 365 días','GSINen alta 365 egun agortu ondoren')+'</b><strong>'+tr('4 días naturales','4 egun natural')+'</strong><p>'+
 tr('Plazo máximo desde la notificación para manifestar disconformidad ante la inspección médica del servicio público de salud en los supuestos del art. 170.3.','Jakinarazpenetik aurrera osasun-zerbitzu publikoko ikuskaritza medikoan desadostasuna adierazteko gehieneko epea, 170.3 artikuluko kasuetan.')+'</p>'+quickCard('it-disconformidad',tr('Ver requisitos','Ikusi baldintzak'))+'</section>'+
 '<section><b>'+tr('Alta de mutua o empresa colaboradora','Mutuaren edo enpresa laguntzailearen alta')+'</b><strong>'+tr('10 días hábiles','10 egun baliodun')+'</strong><p>'+
 tr('Contingencia profesional antes de agotar 12 meses. El art. 4.2 cuenta desde el día siguiente a la notificación. El portal menciona la emisión. Si las fechas difieren, actúa cuanto antes y confirma el plazo con la entidad gestora.','Kontingentzia profesionala, 12 hilabeteak agortu aurretik. 4.2 artikuluak jakinarazpenaren biharamunetik zenbatzen du. Atariak jaulkipena aipatzen du. Datak ez badatoz bat, jardun lehenbailehen eta egiaztatu epea erakunde kudeatzailearekin.')+'</p>'+
 quickCard('it-revision',tr('Ver requisitos','Ikusi baldintzak'))+' '+ssLink('appeal','BOE · 4.2')+'</section></div>'+
 '<p class="meta">'+tr('Para otras altas revisa la vía de impugnación de la resolución. Una propuesta de alta de la mutua en contingencia común es un trámite distinto.','Beste altetarako, begiratu ebazpena aurkaratzeko bidea. Kontingentzia arruntean mutuaren alta-proposamena bestelako izapidea da.')+'</p>'
}

function ssTasks(key){
 const category=ssCategories().find(x=>x[0]===key)
 if(!category)return ''
 const cards=ssServices().map(([group,,title,desc],i)=>group===key||key==='todos'?link(ssServiceURL(i),'<b>'+title+' ↗</b><span>'+desc+'</span>','ss-link'):'').join('')
 const related={alta:['recaida','denegacion','impugnacion','mutua'],pago:['carencia','permanente','limite'],origen:['contingencia','derivacion','plazos','observacion'],documentos:['informes','partes','empresa','cita']}
 return (key==='alta'?ssDeadlines():'')+'<div class="ss-list">'+cards+'</div><div class="actions extras">'+(related[key]||[]).map(id=>quickCard('it-'+id)).join('')+'</div>'
}
function ssGuide(){
 const pages=[
  [tr('Quién tiene derecho y cuánto dura','Nork du eskubidea eta zenbat irauten du'),tr('Para enfermedad común ordinaria se requieren 180 días de cotización en los cinco años anteriores. Los accidentes y la enfermedad profesional no exigen ese mínimo. Al agotar 365 días, comprueba el paso al INSS o ISM.','Gaixotasun arrunterako, aurreko bost urteetan 180 eguneko kotizazioa eskatzen da. Istripuetan eta lanbide-gaixotasunean gutxieneko hori ez da eskatzen. 365 egun agortzean, egiaztatu GSINera edo ISMra igaro den.'),['requirements','duration','special','prorroga','limite','observacion']],
  [tr('Partes, empresa y reconocimientos','Agiriak, enpresa eta azterketak'),tr('El INSS transmite a la empresa los datos administrativos de los partes. Comprueba los intervalos de confirmación, las citaciones de control y los efectos de una ausencia.','GSINek agirien administrazio-datuak helarazten dizkio enpresari. Egiaztatu berrespen-epeak, kontrol-hitzorduak eta ez bertaratzearen ondorioak.'),['review','empresa','partes','corta','informes','cita']],
  [tr('Casos especiales desde diciembre de 2026','2026ko abendutik aurrerako kasu bereziak'),tr('Verifica el inicio del proceso y la norma aplicable. Desde el 1 de diciembre, en los supuestos especiales del art. 169.1.a del régimen general, el art. 173.1 sitúa el subsidio desde el día siguiente a la baja y el salario del primer día a cargo de la empresa. Revisa las condiciones de cada supuesto.','Egiaztatu hasiera-data eta arau aplikagarria. Abenduaren 1etik, araubide orokorreko 169.1.a artikuluko kasu berezietan, 173.1 artikuluaren arabera subsidioa bajaren biharamunean hasten da eta enpresak lehen eguneko soldata ordaintzen du. Berrikusi kasu bakoitzeko baldintzak.'),['money','change','especiales','gestacion','donacion','menstruacion']],
  [tr('Pago, fin de contrato y desempleo','Ordainketa, kontratuaren amaiera eta langabezia'),tr('Comprueba quién cubre la baja. Si finaliza el contrato durante la baja, distingue el origen común o profesional. El importe y el consumo de desempleo pueden cambiar. Si ya había desempleo, comprueba además si se trata de una recaída.','Egiaztatu nork estaltzen duen baja. Kontratua bajan amaitzen bada, bereizi jatorri arrunta eta profesionala. Zenbatekoa eta langabezia-prestazioaren kontsumoa alda daitezke. Aurretik langabezian bazegoen, egiaztatu berrerortzea den.'),['amount','payment','carencia','recaida']],
  [tr('Documentación y modelos oficiales','Agiriak eta eredu ofizialak'),tr('Revisa la acreditación, la representación y el certificado de empresa que correspondan. El catálogo incluye modelos para autónomos, empleo de hogar, régimen agrario y del mar, cambios a pago directo y reintegro del pago delegado.','Egiaztatu nortasun-agiriak, ordezkaritza eta dagokion enpresa-ziurtagiria. Katalogoak autonomoen, etxeko lanaren, nekazaritzaren eta itsasoko araubidearen ereduak, zuzeneko ordainketara aldatzekoak eta ordainketa eskuordetua itzultzekoak ditu.'),['documents','forms','portal','status']],
  [tr('Alta, recaída y revisión del origen','Alta, berrerortzea eta jatorria berrikustea'),tr('Identifica al emisor del alta y los días acumulados. Una nueva baja por patología igual o similar dentro de 180 días naturales desde el alta anterior puede computar en el mismo proceso. Comprueba las excepciones y quién tiene competencia.','Egiaztatu alta nork eman duen eta zenbat egun metatu diren. Aurreko altatik 180 egun naturalen barruan patologia bera edo antzekoa izateagatik hartutako baja berria prozesu berean zenbatu daiteke. Egiaztatu salbuespenak eta eskumena.'),['relapse','alta','revision','disconformidad','impugnacion','contingencia','mutua','silencio','denegacion','permanente']],
  [tr('Consulta profesional y normativa','Lanbide-kontsulta eta araudia'),tr('El manual de tiempos óptimos del INSS es una referencia de apoyo. Las medias y las estimaciones no fijan una fecha de alta individual.','GSINen denbora optimoen eskuliburua kontsultarako erreferentzia da. Batezbestekoek eta kalkuluek ez dute banakako alta-data ezartzen.'),['manual','optimo','law','rules','faq']]
 ]
 const titles={requirements:tr('Requisitos','Baldintzak'),duration:tr('Duración y extinción','Iraupena eta amaiera'),special:tr('Regímenes especiales','Araubide bereziak'),review:tr('Control e impugnación','Kontrola eta aurkaratzea'),payment:tr('Pago','Ordainketa'),amount:tr('Cuantía y desempleo','Zenbatekoa eta langabezia'),documents:tr('Documentación','Agiriak'),forms:tr('Modelos oficiales','Eredu ofizialak'),portal:tr('Trámites','Izapideak'),status:tr('Consultar solicitud','Eskaera kontsultatu'),relapse:tr('Solicitudes de recaída','Berrerortze-eskaerak'),manual:tr('Tiempos óptimos · PDF','Denbora optimoak · PDF'),law:'BOE · 169–174',money:'BOE · 173',change:'BOE · RDL 31/2026',rules:tr('Régimen general','Araubide orokorra'),faq:tr('Preguntas frecuentes','Ohiko galderak')}
 return '<div class="ss-guide box">'+pages.map(([t,d,ks])=>'<details><summary>'+t+'</summary><p>'+d+'</p><div class="actions">'+ks.map(k=>titles[k]?ssLink(k,titles[k]):quickCard('it-'+k)).join('')+'</div></details>').join('')+'</div>'
}
function ssTasksPage(){
 return '<div class="ss-banner"><div class="zone-tag">'+tr('Incapacidad temporal · INSS','Aldi baterako ezintasuna · GSIN')+'</div><h2>'+tr('¿Qué necesitas hacer?','Zer egin behar duzu?')+'</h2><p>'+tr('Elige el motivo. Los trámites se abren en la Seguridad Social.','Hautatu arrazoia. Izapideak Gizarte Segurantzaren atarian irekitzen dira.')+'</p>'+
 '<div class="ss-choices">'+ssCategories().map(([k,t])=>btn('sspick:'+k,t,ssCategory===k?'picked':'','aria-pressed="'+(ssCategory===k)+'" aria-controls="ssResults"')).join('')+'</div></div>'+
 '<div id="ssResults">'+ssTasks(ssCategory)+'</div><div class="actions extras">'+ssLink('status',tr('Consultar mi solicitud','Nire eskaera kontsultatu'))+ssLink('forms',tr('Todos los formularios','Formulario guztiak'))+ssLink('portal',tr('Portal de prestaciones','Prestazioen ataria'))+'</div>'+
 heading(tr('Guía de consulta','Kontsultarako gida'))+ssGuide()
}
let ssCategory='alta'
function ssPage(){
 return '<section class="ss-page">'+tabnav()+(tab==='contacto'?ssContact():tab==='subsidio'?ssEstimate():ssTasksPage())+
 '<div class="actions extras noprint">'+btn('calc:it',icon('calc',17)+tr('Fechas y partes','Datak eta agiriak'),'mini')+jump('it','it')+jump('zonas','zonas')+'</div></section>'
}
function ssPick(k){
 if(!ssCategories().some(c=>c[0]===k))return
 ssCategory=k
 for(const el of $$('[data-a^="sspick:"]')){
  const on=el.dataset.a==='sspick:'+k
  el.classList.toggle('picked',on)
  el.setAttribute('aria-pressed',String(on))
 }
 $('#ssResults').innerHTML=ssTasks(k)
}
function ssAmounts(base,days,type){
 const v=String(base).trim(),count=String(days).trim()
 if(!/^\d{1,6}([.,]\d{1,2})?$/.test(v)||!/^[1-9]\d{0,2}$/.test(count)||+count>365||!['comun','profesional'].includes(type))return null
 const cents=Math.round(Number(v.replace(',','.'))*100)
 if(cents<=0)return null
 const bands=type==='comun'?[[1,3,0],[4,15,60],[16,20,60],[21,365,75]]:[[1,1,0],[2,365,75]]
 const rows=bands.filter(([a])=>a<=+count).map(([a,b,rate])=>{
  const end=Math.min(b,+count)
  return [a,end,rate,Math.round((end-a+1)*cents*rate/100)]
 })
 return {rows,total:rows.reduce((s,v)=>s+v[3],0)}
}
function ssCalculation(base,days,type){
 if(!base||!days)return '<p>'+tr('Completa ambos campos para ver el cálculo por tramos.','Bete bi eremuak tarteen araberako kalkulua ikusteko.')+'</p>'
 const r=ssAmounts(base,days,type)
 if(!r)return info(tr('Introduce una base diaria positiva con hasta dos decimales y entre 1 y 365 días enteros.','Idatzi eguneko oinarri positiboa, gehienez bi hamartarrekin, eta 1etik 365era bitarteko egun osoak.'),true)
 const euros=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR',useGrouping:true})
 return '<div class="ss-total"><span>'+tr('Subsidio bruto estimado','Aurreikusitako subsidio gordina')+'</span><strong>'+euros(r.total)+'</strong></div>'+
 r.rows.map(([from,to,rate,value])=>'<div class="ss-band"><div><b>'+tr('Día ','Eguna ')+from+(to===from?'':'–'+to)+'</b><small>'+
 (rate?rate+' % · '+(from===4?tr('a cargo de la empresa','enpresaren kontura'):tr('entidad que cubre la prestación','prestazioa estaltzen duen erakundea')):type==='comun'?tr('Sin subsidio ordinario','Ohiko subsidiorik gabe'):tr('Salario a cargo de la empresa, excluido del total','Enpresaren konturako soldata, guztizkotik kanpo'))+'</small></div><b>'+euros(value)+'</b></div>').join('')
}
function ssEstimate(){
 return '<p class="ss-lead">'+tr('Estimación para una primera baja ordinaria, continua, de una persona asalariada del régimen general con derecho al subsidio y contrato vigente.','Araubide orokorreko soldatapeko baten lehen baja arrunt eta jarraitua kalkulatzeko, subsidiorako eskubidea eta kontratua indarrean baditu.')+'</p>'+
 '<div class="ss-sim"><div class="box ss-sheet">'+select('ssCause',[['comun',tr('Enfermedad común o accidente no laboral','Gaixotasun arrunta edo lanekoa ez den istripua')],['profesional',tr('Accidente laboral o enfermedad profesional','Lan-istripua edo lanbide-gaixotasuna')]],'comun',tr('Origen de la baja','Bajaren jatorria'))+
 '<label class="field"><span>'+tr('Base reguladora diaria (€)','Eguneko oinarri arautzailea (€)')+'</span><input id="ssBase" autocomplete="off" inputmode="decimal" maxlength="12" placeholder="0,00"></label><label class="field"><span>'+tr('Días naturales de baja (1–365)','Bajako egun naturalak (1–365)')+'</span><input id="ssDays" autocomplete="off" inputmode="numeric" maxlength="4"></label>'+
 '<div class="actions">'+btn('ssexample',tr('Probar ejemplo','Probatu adibidea'),'mini')+btn('ssreset',tr('Limpiar','Garbitu'),'textbtn')+'</div><small>'+tr('Usa la base diaria correspondiente a esa contingencia. El cálculo se realiza en el navegador.','Erabili kontingentzia horri dagokion eguneko oinarria. Kalkulua nabigatzailean egiten da.')+'</small></div>'+
 '<div class="box ss-sheet" id="ssOutput" role="status">'+ssCalculation('','','comun')+'</div></div>'+
 info(tr('Se redondea cada tramo al céntimo. Quedan fuera el salario, los complementos de convenio, las retenciones, las recaídas, los regímenes y situaciones especiales, el desempleo y las prórrogas. Confirma la base y los requisitos con la entidad responsable.','Tarte bakoitza zentimora biribiltzen da. Kanpoan geratzen dira soldata, hitzarmen-osagarriak, atxikipenak, berrerortzeak, araubide eta egoera bereziak, langabezia eta luzapenak. Egiaztatu oinarria eta baldintzak dagokion erakundearekin.'))+
 '<div class="actions extras">'+ssLink('amount',tr('Base reguladora y porcentajes','Oinarri arautzailea eta ehunekoak'))+ssLink('money','BOE · 173')+quickCard('it-carencia')+'</div>'
}
function ssRecalculate(example=false){
 $('#ssOutput').innerHTML=(example?'<b>'+tr('Ejemplo ficticio','Fikziozko adibidea')+'</b>':'')+ssCalculation($('#ssBase').value,$('#ssDays').value,$('#ssCause').value)
}
function ssFill(demo){
 $('#ssBase').value=demo?'60':''
 $('#ssDays').value=demo?'30':''
 $('#ssCause').value='comun'
 ssRecalculate(demo)
 if(!demo)$('#ssBase').focus()
}
document.addEventListener('input',e=>{if(['ssBase','ssDays','ssCause'].includes(e.target.id))ssRecalculate()})
document.addEventListener('change',e=>{if(e.target.id==='ssCause')ssRecalculate()})
