const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const sensitive=s=>/(?:\b\d{7,}[a-z]?\b|\b[xyz]\d{7}[a-z]?\b|\b(?:dni|nie|nuhsa|nass|cip|nhc|tis|osasun txartela|historia (?:clinica )?(?:n|numero))\s*\d|\b(?:paciente|nombre|apellidos|pazientea|izena)\s*[:=]|@|\b(?:\+?34[ .-]?)?[6789](?:[ .-]?\d){8}\b|\b\d{1,2}[\/-]\d{1,2}[\/-](?:19|20)\d\d\b)/i.test(s)
const outside=q=>/\b(?:que tiempo hace|prevision del tiempo|meteorologia|futbol|bitcoin|acciones en bolsa|receta de cocina|alquiler de vivienda|dosis de|pauta posologica|diagnosticame|prescribeme|tratamiento debo|tratamiento recomiendas|eguraldia)\b/.test(norm(q))||/(?:que|cuanto|como).*coste.*(?:presentar|registro).*escrito/.test(norm(q))
const missingYear=q=>/(copago|adhere|dirulaguntza|ayuda.*farmac|koordainketa|atxikimendu)/.test(norm(q))&&/\b20\d\d\b/.test(q)&&!(/\b2026\b/.test(q)||/diciembre (de )?2025|2025eko abendua/.test(norm(q)))
const ortho=q=>/(andador|muleta|baston|audifono|silla.*ruedas|ortoprotes|ortesis|protesi|rodillera|plantilla.*ortoped|taka taka|makulu|gurpil aulki)/.test(q)
function specific(q){
 if(outside(q)||missingYear(q))return ''
 if(/historia clinica|historial|historia kliniko/.test(q)){
  if(/fallecid|difunt|hildako/.test(q))return 'der-fallecido'
  if(/rectifi|corregir|zuzend/.test(q))return 'der-rectificar'
  if(/expurgo|destrui|conserva|borrar|suntsitu/.test(q))return 'der-conservar'
  if(/representa|encargo|ordezkari/.test(q))return 'der-representacion'
  if(/copia|solicitar|kopia|eskatu/.test(q)&&!/inspecc|ikuskar/.test(q))return 'der-copia'
 }
 if(/consentimiento|baimen informat/.test(q))return /revoc|retirar|ezezt/.test(q)?'der-revocar':'der-consentimiento'
 if(/recurso de alzada|gora jotzeko/.test(q))return 'ges-alzada'
 if(/recurso.*reposicion|berraztertzeko errekurtso/.test(q))return 'ges-reposicion'
 if(/patrimonial|ondare erantzukizun/.test(q))return 'der-patrimonial'
 if(/sapu|peaz|queja|kexa|erreklamazio/.test(q)&&/suspend|plazo|interrump|eten|epe/.test(q))return 'der-queja'
 if(/notificacion electronica|jakinarazpen elektroniko/.test(q))return 'ges-aviso'
 if(/festivo|jaiegun/.test(q))return 'ges-fiestas'
 if(/demora media|datos.*lista.*espera|itxaron.*zerrend/.test(q))return 'ges-demoras'
 if(/voluntades|\bdva\b|testamento vital|instrucciones previas|aurretiazko borondate/.test(q)){
  if(/testig|lekuko|hermano|familiar|parentesco/.test(q))return 'dva-testigos'
  if(/revoc|modif|sustit|anular|cambiar|ezezt|aldat/.test(q))return 'dva-cambios'
  if(/profesional|asistencial|rnip|habilit/.test(q))return 'dva-prof'
  if(/copia|kopia|consultar|kontsulta/.test(q))return 'dva-copia'
  if(/representante|ordezkari/.test(q))return 'dva-representante'
  if(/inscri|inskrip|presentar|documentacion/.test(q))return 'dva-inscripcion'
  return 'ayu-voluntades'
 }
 if(/presoterapia|linfedema/.test(q))return 'ort-linf'
 if(/protes.*miembro|miembro.*protes/.test(q))return 'ort-miembros'
 if(/(alta.*baja|baja.*alta)/.test(q)&&/misma (consulta|visita)|mismo dia|simultane|aldi berean|egun berean/.test(q))return 'it-corta'
 if(/tiempos? (estandar|optimo)|manual (de )?(tiempos|it|incapacidad|baja)|iraupen optimo/.test(q))return 'it-optimo'
 if(/registro.*profesional|profesional.*erregistro/.test(q))return 'cen-profesionales'
 if(/menopaus|violencia de genero/.test(q))return 'it-especiales'
 if(/determin.*conting/.test(q)&&/tarda|plazo|dias|tiempo|epe/.test(q))return 'it-plazos'
 if(/denega.*permanente|denie.*permanente/.test(q))return 'it-denegacion'
 if(/(visad|visar|bisatu)/.test(q)){
 if(/volante|concertad|itunpeko/.test(q))return 'rei-concertado'
 if(/formul.*magistr/.test(q))return 'far-formulas'
 if(/dietet|dieta/.test(q))return 'pro-dieta'
 if(!ortho(q)&&!/ozempic|eliquis|lagrima|tdah|donepezilo|vacuna|inr|absorbent|elvanse|fuera de ficha/.test(q)){
 if(/electroni|recogida|erezeta|e rezeta/.test(q))return 'far-erezeta'
 if(/informe|txosten/.test(q))return 'far-informe'
 }
 }
 if(/adelantar|pago directo/.test(q)&&/orto|protes/.test(q))return 'ort-directo'
 const d=q.match(/(?:dia|eguna) (\d{1,3})\b|\b(\d{1,3}) (?:dias|egun)\b/)
 const n=d?+(d[1]||d[2]):null
 if(/(recaid|berreror|nueva baja|otra baja)/.test(q))return /denega|denie|denego/.test(q)?'it-denegacion':'it-recaida'
 if(/(reclam|impugn|disconfor|recurr|no estoy de acuerdo|no conforme|aurkar|ados ez)/.test(q)&&/alta/.test(q)&&!/propues|propon/.test(q)){
 if(/mutua/.test(q)&&!/comun/.test(q))return 'it-revision'
 if(/inss|gsin/.test(q)&&(/tras|despues|agota|superado|disconfor/.test(q)||n>365))return 'it-disconformidad'
 return 'it-impugnacion'
 }
 if(/propu|propon|proposame/.test(q)&&/alta|mutua/.test(q))return /silencio|sin respuesta|no (recibe|recibo|ha recibido|responde|contest|resue)|fuera de plazo|erantzunik/.test(q)?'it-silencio':'it-mutua'
 if(n&&/alta|incapacidad temporal|de baja|bajan|baja laboral|\bit\b/.test(q)&&!/180 dias.*(otra|misma|similar)|parte de confirmacion/.test(q)){
 if(n>=545)return 'it-limite'
 if(n>365||n===365&&/(tras |despues|agota|super|cumpl|sin alta|pasad|ondoren|igarot|agort)/.test(q))return 'it-prorroga'
 if(n<365||/primer|antes|durante|menos de/.test(q))return 'it-alta'
 }
 if(/(quien|puede|nork).*alta/.test(q)&&!/prorroga|inss|mutua|meses|ano|365|deneg/.test(q))return 'it-alta'
 if(ortho(q)){
 if(/reintegro|reembolso|gastos|ordainketa/.test(q)&&!/renov|visado/.test(q))return 'ort-reintegro'
 if(/devolu|devolv|reutiliz/.test(q))return 'ort-devolver'
 if(/oferta|nomenclator/.test(q))return 'ort-oferta'
 if(/mama|sujetador/.test(q))return 'ort-mama'
 if(/(dato|contenido|constar|inclui|rellen|errezeta).*(receta|prescri|ortopro)|prescri.*(dato|contenido|constar)/.test(q))return 'ort-documento'
 if(/prescri|recetar/.test(q)&&/quien|facultativo|especialista|nork/.test(q))return 'ort-prescribir'
 if(/renova|renuev|berritu|berritze|vida media/.test(q))return 'ort-renovar'
 if(/visa|bisatu|especial control/.test(q))return 'ort-ec'
 if(/motorizada|electrica/.test(q))return 'ort-electrica'
 if(/audifono/.test(q))return 'ort-audifonos'
 if(/andador|muleta/.test(q))return 'ort-aportacion'
 }
 if(/ortopedia(s)? (en|de)|establecimiento.*conven|tienda de ortopedia/.test(q))return 'ort-convenio'
 if(/(via|procedimiento) (simplificad|erraztu)/.test(q))return 'ayu-simplificada'
 if(/(copago|adherencia|koordainketa)/.test(q)){
 if(/simplificad|erraztu/.test(q))return 'ayu-simplificada'
 if(/ordinar|fuera de euskadi|fuera del sistema/.test(q))return 'ayu-ordinaria'
 if(/compatib|subvencion|acumular|otra ayuda/.test(q))return 'ayu-compatibilidad'
 if(/mutuali|muface|isfas|mugeju/.test(q))return 'ayu-mutuas'
 if(/renta|ingreso|errenta|18000/.test(q))return 'ayu-renta'
 if(/requisito|colectivo|beneficiari|onuradun|quien|nork/.test(q))return 'ayu-colectivos'
 }
 if(/segunda opinion|bigarren iritzi/.test(q)){
 if(/espera.*quirurg|cirugia|ebakuntz/.test(q))return 'seg-espera'
 if(/elegir|eleccion|esco[gj]|otro hospital|aukeratu/.test(q))return 'seg-centro'
 if(/prueba|proba/.test(q)&&/repetir|berriro|duplicar/.test(q))return 'seg-pruebas'
 if(/continua|seguir|despues de recibir|jarrai/.test(q))return 'seg-resultado'
 if(/silencio|sin respuesta|no contesta|no responde|erantzunik/.test(q))return 'seg-silencio'
 if(/donde|nola|solicita|eskatu/.test(q)&&!/dias|plazo|epea/.test(q))return 'seg-solicitud'
 }
 if(/\b(ozempic|723346)\b/.test(q))return 'far-ozempic'
 if(/eliquis|703230|694840/.test(q))return 'far-eliquis'
 if(/(medicamento|farmaco).*visado|visado.*medicamento/.test(q)&&!/informe|electronic/.test(q))return 'far-visado'
 return ''
}
const stop=new Set('el la las los lo por para si es me se al un una unas unos de del en sobre a que como con sin puedo puede pueden ser hay o tiene mi su e donde le he cual cuando quien esta estan mas ya ha hago tengo hace hace necesito saber debe han desde ante otro eso cuanto cuantos no dar dias y tras caso necesito gipuzkoa euskal zein zer nola da bat du dira daiteke eta nork egin behar dauden daude hau nahi dut den nahi naiz kasuan medica medico plazo'.split(' '))
const terms=s=>[...new Set(norm(s).split(' ').filter(x=>x.length>1&&!stop.has(x)))]
const intents=[
[/\b(mutua|mutuak|mutualidad)\b.*(propu|propon|propos|plantea|solicita el alta|pide el alta)|(propu|propon|propos|plantea).*mutua/,'it-mutua'],
[/((propu|mutua).*(silencio|sin respuesta|no (responde|contest|resue)|fuera de plazo))|(silencio|sin respuesta).*propu/,'it-silencio'],
[/(impugn|disconfor|revis|recurri|reclam).*alta.*mutua|alta.*mutua.*(revis|recurri|profesional|impugn)/,'it-revision'],
[/recaid|nueva baja|otra baja|berreror/,'it-recaida'],
[/(despues|agota|tras |super|cumpl|pasado|mas de).*(365|un ano)|prorroga|\b366\b|365.*(agor|igaro|ondoren|despues|supera)/,'it-prorroga'],
[/\b(545|730)\b/,'it-limite'],
[/(disconfor|recurri|impugn|desacuerdo).*(inss|365)|inss.*(disconfor|impugn|recurri|desacuerdo)/,'it-disconformidad'],
[/(primero|antes|durante|menos de).*365/,'it-alta'],
[/parte.*confirm|confirm.*baja/,'it-partes'],
[/determin.*conting|comun o profesional/,'it-contingencia'],
[/visado|bisatu|bisado|visar|oniritz/,'far-visado'],
[/\b(ozempic|723346)\b/,'far-ozempic'],
[/eliquis|703230|694840/,'far-eliquis'],
[/\b(ortoprotes|ortoprotesi|ortesis|protesi|ortoped).*|silla.*ruedas/,'ort-catalogo'],
[/(renov|berritu|vida media).*(orto|protes|silla|audifono)|(orto|protes|silla|audifono).*(renov|berritu|vida media)/,'ort-renovar'],
[/ort.*visa|visa.*ortopro|especial control/,'ort-ec'],
[/silla.*electrica/,'ort-electrica'],
[/segunda opinion|bigarren iritzi/,'seg-supuestos'],
[/(plazo|cuanto|dias|epe).*(segunda opinion|bigarren iritzi)|(segunda opinion|bigarren iritzi).*(plazo|dias|tarda|epe)/,'seg-plazo'],
[/(copago|adherencia|atxikimendu)/,'ayu-adherencia'],
[/ayuda.*(desplaz|viaje)|desplazamiento|alojamiento|hospedaje/,'rei-desplazamiento'],
[/urgencia vital|urgenc.*privad|privad.*urgen/,'rei-urgencia'],
[/reintegro.*(document|plazo)|document.*reintegro/,'rei-documentos'],
[/visita.*inspecc|inspecc.*visita/,'cen-visita'],
[/autoriz.*(abrir|apertura|consulta|centro)|abrir.*(consulta|clinica|centro)/,'cen-apertura'],
[/(funcionamiento|centro).*renov|renov.*(centro|funcionamiento)/,'cen-renovacion'],
[/medicamento.*(t[eé]cnic|autorizado|financ)|cima.*bifimed/,'far-financiacion'],
[/visado.*(dietetic|nutricion)|dietetic.*visado/,'pro-dieta'],
[/\b(telefono|correo|direccion|oficina|contacto|bulegoa|helbidea)\b/,'ges-dir'],
[/lista.*espera|espera.*quirurg/,'ges-cirugia'],
[/dias habiles|egun baliodun/,'ges-plazo']
]
const matches=(list,t)=>list.some(w=>w===t||(t.length>=4&&w.startsWith(t))||(t.length>5&&w.length>4&&t.startsWith(w))||(t.length>5&&t.length===w.length&&[...t].filter((c,i)=>c!==w[i]).length===1))
function prepare(c,src){
 c.search=[terms(c.q+' '+c.eu.q),terms(c.keys),terms(c.a+' '+c.eu.a),terms(c.steps.join(' ')+' '+c.warn+' '+c.eu.steps.join(' ')+' '+c.eu.warn),terms(c.refs.map(([i,s])=>src[i].title+' '+s).join(' '))]
 return c
}
function rank(cards,query){
 if(!query.trim())return cards
 if(sensitive(query)||outside(query)||missingYear(query))return []
 const q=norm(query),raw=terms(q),tokens=raw.length?raw:norm(q).split(' ').filter(x=>x.length>2)
 const prefer=specific(q)
 const importance=new Map(tokens.map(w=>[w,1+Math.log2((cards.length+2)/(2+cards.filter(c=>c.search[0].includes(w)||c.search[1].includes(w)).length))*.12]))
 const boost=intents.filter(([re])=>re.test(q)).map(x=>x[1])
 return cards.map(c=>{
 let hit=0,score=0,primary=0
 for(let t of tokens){
 let ix=c.search.findIndex(group=>matches(group,t))
 if(ix<0)continue
 score+=[12,10,5,3,4][ix]*importance.get(t)
 if(ix<2)primary++
 hit++
 }
 if(ortho(q)&&c.id==='far-visado')return [c,0]
 const b=boost.lastIndexOf(c.id)
 const exact=[norm(c.q),norm(c.eu.q)].includes(q)
 if(!exact&&prefer!==c.id&&b<0&&(!hit||(!primary&&hit<2&&tokens.length>1)||hit<Math.min(3,Math.ceil(tokens.length*.47))))return [c,0]
 if(!exact&&prefer!==c.id&&b<0&&!primary&&hit===1&&(!c.search[4].includes(q)&&q.length<5))return [c,0]
 if(!exact&&b<0&&prefer!==c.id&&tokens.length>1&&hit===1&&(!primary||!tokens.some(t=>t.length>=6&&importance.get(t)>1.45&&c.search[0].concat(c.search[1]).includes(t))))return [c,0]
 return [c,score+(prefer===c.id?300:0)+(exact?900:0)+(b<0?0:42+10*b)+(b===boost.length-1&&b>=0?35:0)]
 }).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).map(a=>a[0])
}
const day=86400000
function dateVal(s){const n=Date.parse(s+'T00:00:00Z');return s&&Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n:NaN}
const keyDate=n=>new Date(n).toISOString().slice(0,10)
function addMonths(d,m){let x=new Date(d),j=x.getUTCDate();x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+m);return Math.min(+x+(j-1)*day,+new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)))}
// Sede electrónica de Euskadi. Decreto 90/2026 y BOTHA 116 del 09/10/2026 para 2027.
const calendarGV={
 2026:'01-01 01-06 03-19 04-02 04-03 04-06 04-28 05-01 07-25 08-05 08-15 10-12 12-08 12-25',
 2027:'01-01 01-06 03-25 03-26 03-29 04-28 05-01 08-05 10-07 10-12 11-01 12-06 12-08 12-25'
}
const holidays=Object.entries(calendarGV).flatMap(([year,dates])=>dates.split(' ').map(d=>year+'-'+d))
function deadline(n,count,mode,extra=[]){
 if(!(count>0&&count<=365&&Number.isInteger(count)&&Number.isFinite(n)))return null
 const closed=d=>[0,6].includes(new Date(d).getUTCDay())||(mode==='gv'?holidays:extra).includes(keyDate(d))
 for(let i=0;i<count;){
  n+=day
  if(mode==='gv'&&!Object.hasOwn(calendarGV,new Date(n).getUTCFullYear()))return null
  if(mode==='days'||!closed(n))i++
 }
 return n
}
if(typeof module!=='undefined')module.exports={ortho,specific,missingYear,outside,norm,terms,sensitive,prepare,rank,day,dateVal,addMonths,keyDate,deadline}
