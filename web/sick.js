'use strict'
// Calendar days in UTC. Madrid civil date is the default, with no case data stored.
const todayES=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())
const intervals={short:[7,14],medium:[7,28],long:[14,35]}
const sickChoices=()=>[['',tr('Solo contar días','Egunak bakarrik zenbatu')],['tiny',tr('Menos de 5 días','5 egun baino gutxiago')],['short',tr('De 5 a 30 días','5etik 30 egunera')],['medium',tr('De 31 a 60 días','31tik 60 egunera')],['long',tr('61 días o más','61 egun edo gehiago')]]
function sickClock(n){
 const start=dateVal(n.start),at=dateVal(n.asOf??todayES()),prior=Number(n.previous??0)
 if(!n.start)return {error:'empty'}
 if(!Number.isFinite(start)||!Number.isFinite(at)||start<dateVal('1000-01-01')||at>dateVal('9997-12-31'))return {error:'date'}
 if(at<start)return {error:'before'}
 if(!Number.isInteger(prior)||prior<0||prior>544||n.previous==='')return {error:'prior'}
 const current=(at-start)/day+1,total=prior+current
 const initial=prior>=365?null:start+(364-prior)*day
 const maximum=start+(544-prior)*day
 const result={start,at,prior,current,total,initial,maximum}
 if(total>=365||!n.duration)return result
 if(n.duration==='tiny')return {...result,tiny:true}
 const pair=intervals[n.duration]
 if(!pair)return result
 const last=n.last?dateVal(n.last):start
 if(!Number.isFinite(last)||last>at||last<start)return {...result,invalidLast:true}
 const interval=pair[n.last?1:0],due=last+interval*day
 if(due>=initial)return {...result,transfer:true}
 return {...result,interval,due,gap:(due-at)/day}
}
function writtenDate(value){
 const t=dateVal(value)
 if(!Number.isFinite(t))return ''
 return new Intl.DateTimeFormat(eu?'eu-ES':'es-ES',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(t)
}
function sickDate(id,title,defaultValue=''){
 const notes='aria-describedby="date-'+id+(id==='last'?' lastNote':'')+'" autocomplete="off"'+(id==='last'?'':' required')
 return num(id,title,'date',defaultValue,notes)+'<small class="date-caption" id="date-'+id+'">'+esc(writtenDate(numbers[id]??defaultValue))+'</small>'
}
function sickPage(){
 const state=numbers.duration||''
 const optional=intervals[state]?sickDate('last',tr('Último parte de confirmación','Azken berrespen-agiria'))+'<small id="lastNote">'+tr('Déjalo vacío si buscas la primera revisión.','Utzi hutsik lehen berrikuspena kalkulatzeko.')+'</small>':''
 return '<section class="sick-area"><div class="sick-entry box noprint"><div class="sick-top"><h2>'+tr('Calcular y contrastar una baja','Baja kalkulatu eta egiaztatu')+'</h2>'+btn('sick:clear',tr('Limpiar','Garbitu'),'textbtn')+'</div>'+
 '<p>'+tr('Elige el primer día de la baja. Puedes consultar cómo estaba el proceso en otra fecha.','Hautatu bajaren lehen eguna. Beste egun bateko egoera ere ikus dezakezu.')+'</p>'+
 sickDate('start',tr('Fecha de baja','Bajaren data'))+
 sickDate('asOf',tr('Calcular hasta','Zein egunera arte'),todayES())+
 btn('sick:today',icon('calendar',15)+tr('Usar hoy','Gaurko data erabili'),'textbtn today-link')+itContextForm()+
 (numbers.itRegime==='ordinary'?num('previous',tr('Días acumulados antes de esta baja','Baja honen aurretik metatutako egunak'),'number',0,'min="0" max="544" step="1" inputmode="numeric" aria-describedby="priorNote"')+'<small id="priorNote">'+tr('Deja 0 salvo que se hayan reconocido días previos del mismo proceso.','Utzi 0, prozesu bereko aurreko egunak aitortu ez badira.')+'</small>'+
 select('itPrior',itPriorOptions(),numbers.itPrior||'',tr('Días previos reconocidos','Aitortutako aurretiko egunak'))+select('duration',sickChoices(),state,tr('Duración estimada en el parte','Agirian aurreikusitako iraupena'))+optional:'')+
 '<div class="sick-footer">'+icon('shield',17)+tr('Las fechas se calculan aquí y no se envían al servidor.','Datak hemen kalkulatzen dira eta ez dira zerbitzarira bidaltzen.')+'</div>'+
 btn('sick:view',tr('Ver el resultado','Ikusi emaitza')+' ↓','primary view-mobile')+'</div>'+
 '<div id="out" class="sick-out" tabindex="-1" aria-live="polite">'+sickResult()+'</div></section>'+
 '<div class="actions extras noprint">'+ssJump('subsidio',tr('Calcular el subsidio','Kalkulatu subsidioa'))+ssJump('contacto',tr('Contactar con el INSS','GSINekin harremanetan jarri'))+jump('zonas','zonas')+'</div>'+
 '<div class="sick-notes box">'+plainWords()+'<details><summary>'+tr('Cómo se cuentan los días y los partes','Nola zenbatzen dira egunak eta agiriak?')+'</summary>'+
 '<p>'+tr('Se cuentan días naturales, incluidos fines de semana y festivos. La baja es el día 1. Para las confirmaciones se suma el intervalo a la fecha del parte. El profesional puede adelantar la revisión o cambiar la estimación.','Egutegiko egunak zenbatzen dira, asteburuak eta jaiegunak barne. Bajaren eguna lehena da. Berrespenetarako, agiriaren datari tartea gehitzen zaio. Profesionalak berrikuspena aurreratu edo aurreikuspena alda dezake.')+'</p>'+
 '<table><thead><tr><th>'+tr('Duración','Iraupena')+'</th><th>'+tr('Primera revisión','Lehen berrikuspena')+'</th><th>'+tr('Siguientes','Hurrengoak')+'</th></tr></thead><tbody>'+sickChoices().slice(2).map(([k,t])=>'<tr><th scope="row">'+t+'</th>'+intervals[k].map(n=>'<td>+ '+n+tr(' días',' egun')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
 '<p>'+tr('Son intervalos máximos. Con menos de cinco días se prevén baja y alta en el mismo acto, con posibilidad de revisión. Para casos especiales, comprueba el régimen y la resolución.','Gehieneko tarteak dira. Bost egunetik beherakoetan baja eta alta batera ematea aurreikusten da, berrikusteko aukerarekin. Kasu berezietan egiaztatu araubidea eta ebazpena.')+'</p></details>'+
 '<details><summary>'+tr('Documentos y normativa para Inspección','Ikuskaritzarako agiriak eta araudia')+'</summary><p>'+tr('Si gestiona el servicio público de salud, comprueba el informe de control trimestral desde la baja. Si la previsión supera 30 días, revisa el informe complementario con el segundo parte y su actualización cada dos partes posteriores. Si un proceso inicialmente más corto supera los 30 días, revisa la primera confirmación posterior a ese umbral.','Osasun-zerbitzu publikoak kudeatzen badu, egiaztatu hiru hilean behingo kontrol-txostena bajatik hasita. Aurreikuspena 30 egunetik gorakoa bada, berrikusi bigarren berrespen-agiriaren txosten osagarria eta ondorengo bi agiritik behingo eguneratzea. Hasieran laburragoa zen prozesuak 30 egun gainditzen baditu, berrikusi ondorengo lehen berrespena.')+'</p>'+
 '<div class="actions">'+[169,170,174].map(n=>sourceBtn('it1','LGSS · Art. '+n,'#a'+n)).join('')+sourceBtn('it2','RD 625/2014 · Art. 2','#a2')+sourceBtn('it2','RD 625/2014 · Art. 4','#a4')+link('https://www.boe.es/buscar/act.php?id=BOE-A-2015-6839#a4','ESS/1187/2015 · Art. 4 ↗','mini')+'</div></details></div>'
}
function sickGuide(){
 return '<div class="sick-start"><div class="sick-stamp" aria-hidden="true">'+icon('calendar',46)+'</div><h2>'+tr('¿Cuántos días lleva de baja?','Zenbat egun daramatza bajan?')+'</h2><p>'+tr('Introduce las fechas para contar días naturales. Confirma el proceso ordinario para proyectar los hitos y consultar el circuito documental.','Idatzi datak egun naturalak zenbatzeko. Baieztatu ohiko prozesua mugarriak proiektatzeko eta agirien ibilbidea kontsultatzeko.')+'</p>'+
 btn('sick:demo',tr('Probar con un ejemplo','Saiatu adibide batekin')+' →','demo-button')+'</div><div class="actions noprint">'+btn('path:it',tr('Consultar sin fechas: alta o propuesta','Datarik gabe kontsultatu: alta edo proposamena'),'mini')+btn('path:recaida',tr('Consultar recaída','Berrerortzea kontsultatu'),'mini')+'</div>'+
 '<div class="sick-list box"><h3>'+tr('Antes de empezar','Hasi aurretik')+'</h3>'+[
 [tr('Baja inicial','Hasierako baja'),tr('Con la fecha de inicio es suficiente para contar los días hasta hoy.','Hasierako data nahikoa da gaur arteko egunak zenbatzeko.')],
 [tr('Recaída reconocida','Aitortutako berrerortzea'),tr('Suma únicamente los días reconocidos. Excluye el tiempo entre bajas.','Gehitu soilik aitortutako egunak. Baztertu bajen arteko denbora.')],
 [tr('Revisión del parte','Agiria berrikustea'),tr('Selecciona la duración prevista para consultar los intervalos máximos.','Hautatu aurreikusitako iraupena gehieneko tarteak ikusteko.')]
 ].map(([t,d],i)=>'<div class="sick-step"><i>'+(i+1)+'</i><div><b>'+t+'</b><small>'+d+'</small></div></div>').join('')+'</div>'
}
function followUp(r){
 if(r.total>=365)return info(r.total===365?tr('En la fecha elegida se completa el tramo inicial. Comprueba el pase de control al INSS o ISM.','Aukeratutako egunean hasierako tartea betetzen da. Egiaztatu kontrola GSINri edo ISMri igarotzen zaion.'):r.total<545?tr('Tras agotar 365 días sin alta, revisa la prórroga y la competencia del INSS o ISM. No se proyectan partes ordinarios.','365 egun alta gabe beteta, aztertu luzapena eta GSINren edo ISMren eskumena. Ez da ohiko agiririk aurreikusten.'):tr('Se alcanza o supera el máximo ordinario. Comprueba la resolución y la valoración de incapacidad permanente. Una eventual demora de calificación no prolonga la baja ordinaria.','Ohiko gehienekoa bete edo gainditu da. Egiaztatu ebazpena eta ezintasun iraunkorraren balorazioa. Kalifikazioa atzeratzeak ez du ohiko baja luzatzen.'),true)
 if(r.tiny)return info(tr('Menos de cinco días. En general se emiten baja y alta juntas, con alta el mismo día o hasta tres días después. Si se solicita revisión, comprueba el parte resultante.','Bost egunetik behera, oro har baja eta alta batera ematen dira, egun berean edo hurrengo hiru egunetan eragina izateko. Berrikuspena eskatuz gero, egiaztatu emandako agiria.'))
 if(r.invalidLast)return info(tr('El último parte debe estar entre la baja y la fecha de cálculo.','Azken agiriak bajaren eta kalkulu-dataren artean egon behar du.'),true)
 if(r.transfer)return info(tr('El intervalo alcanza el día 365. Comprueba si procede anotar el pase de control en el último parte en vez de programar otra confirmación.','Tartea 365. egunera heltzen da. Egiaztatu azken agirian kontrol-aldaketa jaso behar den, beste berrespen bat programatu ordez.'),true)
 if(!r.due)return ''
 const when=r.gap<0?tr('Ya pasó en la fecha elegida. Comprueba si hay un parte posterior.','Aukeratutako datan igarota zegoen. Egiaztatu geroagoko agiririk dagoen.'):r.gap===0?tr('Coincide con la fecha elegida.','Aukeratutako datarekin bat dator.'):tr('Puede adelantarse. Comprueba la cita real.','Aurreratu daiteke. Egiaztatu benetako hitzordua.')
 return '<div class="sick-due '+(r.gap<0?'past':'')+'">'+icon('calendar',22)+'<div><b>'+(numbers.last?tr('Límite para la siguiente confirmación','Hurrengo berrespenerako muga'):tr('Límite para la primera revisión','Lehen berrikuspenerako muga'))+' · '+fmt(r.due)+'</b><small>'+tr('Máximo de ','Gehienez ')+r.interval+tr(' días naturales desde el parte. ',' egun natural agiritik. ')+when+'</small></div></div>'
}
function sickMilestones(r){
 const rows=[
  [365,r.initial,tr('Fin del tramo inicial','Hasierako tartearen amaiera'),tr('Si se agota sin alta, prórroga y cambio de control al INSS/ISM. No es alta automática.','Altarik gabe agortuz gero, luzapena eta kontrola GSINri/ISMri igarotzea. Ez da alta automatikoa.')],
  [545,r.maximum,tr('Máximo ordinario con prórroga','Ohiko gehienekoa luzapenarekin'),tr('Agotamiento ordinario; revisar calificación y prolongación de efectos económicos hasta la notificación, si procede.','Ohiko agortzea; berrikusi kalifikazioa eta, hala badagokio, ondorio ekonomikoen luzapena jakinarazpenera arte.')]
 ]
 return '<section class="it-milestone-panel" aria-label="'+tr('Hitos 365 y 545 días','365 eta 545 eguneko mugarriak')+'"><div class="it-milestone-grid">'+rows.map(([n,d,label,detail])=>{
  const delta=n-r.total,stage=delta===0?'today':delta<0?'past':'future'
  const state=delta===0?tr('Se alcanza en la fecha consultada','Kontsultatutako datan betetzen da'):d===null?tr('Agotado antes de esta baja','Baja hau baino lehen agortuta'):delta<0?tr('Superado hace '+(-delta)+(-delta===1?' día':' días'),'Duela '+(-delta)+' egun gaindituta'):tr(delta===1?'Falta 1 día natural':'Faltan '+delta+' días naturales',delta===1?'Egun natural bat falta da':delta+' egun natural falta dira')
  return '<div class="milestone it-milestone-card '+stage+'" data-it-milestone="'+n+'"><div class="it-milestone-head"><b>'+tr('DÍA ','EGUNA ')+n+'</b><small>'+esc(state)+'</small></div><strong>'+esc(d===null?tr('Fecha no deducible','Data ezin ondorioztatu'):fmt(d))+'</strong><span>'+label+'</span><p>'+detail+'</p></div>'
 }).join('')+'</div><p class="meta">'+tr('Hitos de cómputo orientativo, no fechas de alta ni plazos de recurso.','Gutxi gorabeherako zenbaketaren mugarriak, ez alta-datak edo errekurtso-epeak.')+'</p></section>'
}
function sickResult(){
 const r=sickClock(numbers)
 if(r.error==='empty')return sickGuide()
 if(r.error)return info(r.error==='prior'?tr('Indica un número entero de 0 a 544 días previos.','Adierazi aurretiko egun kopuru oso bat, 0tik 544ra.'):r.error==='before'?tr('La fecha de cálculo debe coincidir con la baja o ser posterior.','Kalkulu-data bajaren eguna edo geroagokoa izan behar da.'):tr('Comprueba las dos fechas.','Egiaztatu bi datak.'),true)
 const issues=itGate(numbers,r);if(issues.length)return itStop(r,issues)
 const end=r.total<=365?365:545,delta=end-r.total
 const stage=r.total<365?tr('Tramo inicial','Hasierako tartea'):r.total===365?tr('Hito de 365 días','365 eguneko mugarria'):r.total<545?tr('Posible prórroga','Balizko luzapena'):r.total===545?tr('Hito de 545 días','545 eguneko mugarria'):tr('Fuera del periodo ordinario','Ohiko alditik kanpo')
 const details=[[1,tr('Inicio de esta baja','Baja honen hasiera'),r.start]]
 const remaining=delta<0?tr('Tiempo transcurrido, superior a 545 días.','Igarotako denbora, 545 egun baino gehiago.'):delta===0?tr('Se alcanza el día '+end+'.',end+'. eguna bete da.'):tr('Falta'+(delta===1?' ':'n ')+delta+(delta===1?' día':' días')+' para el día '+end+'.',end+'. egunera arte '+delta+(delta===1?' egun falta da.':' egun falta dira.'))
 return (numbers.demo?'<div class="sample">'+tr('Ejemplo ficticio · Pulsa Limpiar para empezar de nuevo','Fikziozko adibidea · Sakatu Garbitu berriro hasteko')+'</div>':'')+
 '<div class="sick-start has-time"><div class="clock" aria-hidden="true" style="--percent:'+Math.min(100,r.total*100/end)+'%">'+icon('time',33)+'</div><div><small>'+stage+' · '+fmt(r.at)+'</small><h2>'+r.total+' <span>'+(r.total===1?tr('día','egun'):tr('días','egun'))+'</span></h2><p>'+remaining+'</p></div></div>'+
 '<div class="sick-list box"><p class="sick-sum">'+r.current+tr(' de esta baja + ',' oraingo bajan + ')+r.prior+tr(' previos = ',' aurretik = ')+r.total+tr(' días naturales de cómputo',' egun natural zenbatuta')+'</p>'+
 '<div class="sick-top"><h3>'+tr('Hitos de 365 y 545 días','365 eta 545 eguneko mugarriak')+'</h3>'+btn('print',icon('print',16)+tr('Imprimir','Inprimatu'),'textbtn noprint')+'</div>'+
 sickMilestones(r)+followUp(r)+details.map(([n,t,d])=>'<div class="milestone '+(n<=r.total?'reached':'')+'"><i></i><div><small>'+(n===1?tr('Baja actual','Oraingo baja'):tr('Día '+n,n+'. eguna'))+'</small><b>'+t+'</b></div><strong>'+(d===null?tr('Ya consumido','Agortua'):fmt(d))+'</strong></div>').join('')+
 '<p class="meta">'+tr('Proyección orientativa de un proceso ordinario continuo. Las fechas no determinan el alta ni reconocen prestaciones.','Ohiko prozesu jarraitu baten gutxi gorabeherako kalkulua. Datek ez dute alta zehazten edo prestaziorik aitortzen.')+'</p></div>'+
 itWorkSummary(r)+'<div class="actions noprint">'+quickCard('it-partes',tr('Partes','Agiriak'))+quickCard('it-recaida',tr('Recaídas','Berrerortzeak'))+quickCard(r.total>=545?'it-limite':'it-prorroga',tr('Límites y prórroga','Mugak eta luzapena'))+quickCard('it-informes',tr('Informes','Txostenak'))+'</div>'
}
function sickAction(k){
 if(k==='demo')numbers={demo:true,itRegime:'ordinary',itRisk:'common',itManager:'sps',itTask:'follow',start:'2026-09-01',asOf:'2026-10-12',duration:'long',last:'2026-10-01',previous:0}
 if(k==='clear'){numbers={};calcMemo={}}
 if(k==='today'){delete numbers.demo;numbers.asOf=todayES()}
 if(k==='view'&&!numbers.start){$('#start').focus();$('#start').reportValidity();return}
 if(k!=='view')render()
 const focusResult=k==='demo'||k==='view'
 const el=$(focusResult?'#out':'#start')
 el.focus({preventScroll:true})
 if(innerWidth<760)el.scrollIntoView({block:'start'})
}
function plainWords(){
 const words=[
  ['IT','ABE','Incapacidad temporal. Es la situación a la que suele llamarse estar de baja.','Aldi baterako ezintasuna, hau da, bajan egotea.'],
  ['Parte de confirmación','Berrespen-agiria','Documento que acredita que la baja continúa tras una revisión.','Berrikuspen baten ondoren bajak jarraitzen duela egiaztatzen duen agiria.'],
  ['Recaída','Berrerortzea','Una nueva baja puede contar dentro de un proceso anterior. Comprueba que se haya reconocido antes de sumar días.','Baja berri bat aurreko prozesuaren barruan sar daiteke. Egiaztatu aitortuta dagoela egunak batu aurretik.'],
  ['Contingencia','Kontingentzia','Origen de la baja. Puede ser común o profesional, por ejemplo, un accidente de trabajo.','Bajaren jatorria. Arrunta edo profesionala izan daiteke, esaterako lan-istripua.'],
  ['INSS / ISM','GSIN / ISM','Instituto Nacional de la Seguridad Social e Instituto Social de la Marina. Comprueba qué entidad corresponde al régimen del caso.','Gizarte Segurantzako Institutu Nazionala eta Itsasoko Gizarte Institutua. Egiaztatu zein erakunde dagokion kasuaren araubideari.']
 ]
 return '<details><summary>'+tr('Palabras y siglas de una baja','Bajaren terminoak eta siglak')+'</summary><dl>'+words.map(([a,b,c,d])=>'<dt><b>'+tr(a,b)+'</b></dt><dd>'+tr(c,d)+'</dd>').join('')+'</dl></details>'
}
