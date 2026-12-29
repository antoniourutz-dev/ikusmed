'use strict'
const cutOff='2026-12-17'
const versionInfo={
 'it-mutua':'LGSS 82.4.b · 18/03/2023 / RD 625/2014, 6.1–2 · 01/09/2014',
 'it-silencio':'LGSS 82.4.b · 18/03/2023 / RD 625/2014, 6.3 · 01/04/2023',
 'it-alta':'LGSS 170.1 · 17/05/2023 / RD 625/2014, 5 · 25/03/2017',
 'it-prorroga':'LGSS 170.2 · 17/05/2023 / RD 625/2014, 5.3 · 25/03/2017',
 'it-recaida':'LGSS 169.2 · 01/06/2023 / LGSS 170 · 17/05/2023',
 'it-disconformidad':'LGSS 170.3 · 17/05/2023 / RD 1430/2009, 3 · 01/10/2009',
 'it-revision':'RD 1430/2009, 4 · 01/09/2014',
 'it-impugnacion':'LRJS 71 · 11/12/2011 / LGSS 170 · 17/05/2023',
 'it-especiales':'LGSS 169.1.a · 01/12/2026'
}
const calendarLimit=c=>['far','ort','pro','ayu'].includes(c.area)||c.id.startsWith('via-')||c.refs.some(([k])=>['cal','rei5'].includes(k))?'2026-12-31':'2027-03-17'
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())
const versionFor=c=>versionInfo[c.id]||(c.refs.some(([k])=>['via1','rei5'].includes(k))?tr('Directriz 1/2026 · solicitudes desde 01/01/2026','1/2026 Jarraibidea · 2026/01/01etik aurkeztutako eskaerak'):c.refs.some(([k])=>k==='ayu1')?tr('Solicitud de 19/05 a 10/12/2026 · cerrada','Eskaerak 2026/05/19tik 12/10era · itxita'):tr('Confirmar la fecha de efectos en la fuente para el supuesto concreto','Egiaztatu kasu zehatzaren ondorio-data iturrian'))
const boeId=id=>src[id]?.url.match(/www\.boe\.es\/buscar\/act\.php\?id=(BOE-A-\d+-\d+)/)?.[1]
const canonical=k=>({'pro-sns':'ort1','rei6':'ort1',cen8:'proc',cen6:'hc'})[k]||k
const allControls=()=>[...new Set([...primaryControls,...Object.keys(src).filter(boeId).map(k=>'boe/'+canonical(k))])]
const checksFor=c=>{
 let routes=c.refs.filter(([id])=>boeId(id)).map(([id])=>'boe/'+canonical(id))
 if(['far','pro'].includes(c.area))routes.push('gv/med')
 if(c.id==='ges-demoras')routes.push('gv/wait')
 if(isVA(c))routes.push('gv/dva')
 if(c.area==='ort'||c.area==='rei'||c.id==='ges-dir')routes.push('gv/ins')
 if(c.area==='ayu'&&c.id!=='ayu-tarjeta'&&!isVA(c))routes.push('gv/aid')
 if(c.refs.some(([id])=>id==='cal'))routes.push('gv/calendar')
 return [...new Set(routes)]
}
const stateText=c=>checksFor(c).some(k=>statusMap[k]?.changed)?tr('Posible cambio de fuente · Sin validar','Iturria aldatu ahal izan da · Balioztatu gabe'):today()>calendarLimit(c)?tr('Revisión vencida','Berrikuspen-epea amaituta'):tr('Pendiente de validación','Balioztatzeko')
function cardReviewLine(c){
 const changed=checksFor(c).some(k=>statusMap[k]?.changed)
 const overdue=today()>calendarLimit(c)
 return '<span class="row-review'+(changed||overdue?' row-review-alert':'')+'" data-card-review="'+esc(c.id)+'">'+esc(stateText(c))+' · '+tr('Edición ','Edizioa ')+edition(c)+' · '+reviewed(c)+'</span>'
}
function statusTag(c){return '<div class="state">'+icon('shield',16)+esc(stateText(c))+' · '+tr('Edición','Edizioa')+' '+edition(c)+' · '+reviewed(c)+'</div>'}
function govRows(c){
 return [[tr('Revisión técnica','Berrikuspen teknikoa'),tr('Pendiente','Egiteke')],[tr('Revisión lingüística','Hizkuntza-berrikuspena'),tr('Pendiente','Egiteke')],[tr('Responsable','Arduraduna'),tr('Sin asignar','Esleitu gabe')],[tr('Fecha de consulta','Kontsulta-data'),reviewed(c)],[tr('Redacción o periodo','Idazkera edo epea'),versionFor(c)],[tr('Revisar antes del fin de','Berrikuspen-muga'),fmt(dateVal(calendarLimit(c)))],[tr('Versión documental','Dokumentu-bertsioa'),edition(c)+' · '+c.id]]
}
function governance(c){return '<details><summary>'+tr('Vigencia y revisión de esta ficha','Fitxaren indarraldia eta berrikuspena')+'</summary><div class="results">'+govRows(c).map(p=>dataRow(...p)).join('')+'</div><p class="meta">'+tr('La fecha de revisión es una alerta editorial del piloto. Las fechas normativas corresponden a los apartados citados y deben contrastarse con el hecho causante.','Berrikuspen-data probaren barne-oharra da. Arauen datak aipatutako atalei dagozkie. Egiaztatu gertakariarekin.')+'</p></details>'}
const checkInfo={'gv/wait':['wait','Listas de espera · Osakidetza','Itxarote-zerrendak · Osakidetza'],'gv/dva':['ayu6','Voluntades anticipadas y formularios','Aurretiazko borondateak eta inprimakiak'],'gv/med':['far-gv','Visados y dietéticos','Bisatuak eta dietetikoak'],'gv/ins':['dir','Inspección y ortopedias','Ikuskaritza eta ortopediak'],'gv/aid':['ayu2','Convocatoria de copago','Koordainketaren deialdia'],'gv/calendar':['cal','Calendario de la sede','Egoitzako egutegia']}
const controlName=k=>k.startsWith('boe/')?src[k.slice(4)].title:tr(...checkInfo[k].slice(1))
const controlRef=k=>k.startsWith('boe/')?k.slice(4):checkInfo[k][0]
const primaryControls=['boe/it1','boe/it2','boe/it3','boe/ort1','gv/med','gv/ins','gv/dva','gv/aid','gv/calendar','gv/wait']
const stamp=d=>new Intl.DateTimeFormat(eu?'eu-ES':'es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(d))
const busy=()=>'<small class="loading" role="status">'+tr('Consultando el servicio oficial…','Zerbitzu ofiziala kontsultatzen…')+'</small>'
function checkedAt(r){return '<small>'+tr('Lectura','Irakurketa')+' · '+stamp(r.checkedAt)+(r.cached?tr(' · Caché, máximo 15 min',' · Cachea, gehienez 15 min'):'')+'</small>'}
function errorText(r){
 const messages={
 incomplete:['Se interrumpió la descarga de la fuente.','Iturriaren deskarga eten egin da.'],
 type:['No se pudo interpretar el documento.','Ezin izan da agiria interpretatu.'],
 size:['El tamaño de la respuesta impide leerla con seguridad.','Ezin da erantzuna modu seguruan irakurri, tamaina dela eta.'],
 ingredient:['La búsqueda no permite identificar de forma inequívoca el principio activo.','Bilaketak ezin du printzipio aktiboa zalantzarik gabe identifikatu.'],
 presentation:['Falta una presentación comercializada que pueda verificarse por código.','Kodearen bidez egiazta daitekeen merkaturatutako aurkezpena falta da.'],
 timeout:['La fuente ha tardado demasiado.','Iturriak gehiegi behar izan du.'],
 network:['No se ha podido establecer la conexión con la fuente.','Ezin izan da iturriarekiko konexioa ezarri.'],
 redirect:['La fuente ha cambiado de dirección.','Iturriak helbidea aldatu du.'],
 tls:['No se pudo verificar la conexión segura.','Ezin izan da konexio segurua egiaztatu.'],
 dns:['No se pudo localizar el servidor oficial.','Ezin izan da zerbitzari ofiziala aurkitu.'],
 browser:['No se ha podido contactar con el servidor de IkusMed.','Ezin izan da IkusMed zerbitzariarekin konektatu.']
 }
 const reason=messages[r?.error]
 if(reason)return tr(...reason)+' '+tr('Abre la fuente oficial.','Ireki iturri ofiziala.')
 if(/^(?:HTTP|local)-[0-9]{3}$/.test(r?.error))return (r.error.startsWith('HTTP')?tr('Respuesta del organismo','Erakundearen erantzuna'):tr('Respuesta de la plataforma','Plataformaren erantzuna'))+' · HTTP '+r.error.split('-')[1]+'. '+tr('Comprueba la fuente directamente.','Egiaztatu iturria zuzenean.')
 return (r?.error==='format'?tr('La respuesta no permite verificar el dato.','Erantzunak ez du datua egiaztatzen.'):r?.error==='missing'?tr('No se obtuvo el registro solicitado.','Ez da eskatutako erregistroa eskuratu.'):tr('La fuente no ha devuelto una respuesta utilizable.','Ezin izan da zerbitzua kontsultatu.'))+' '+tr('Comprueba la fuente directamente.','Egiaztatu iturria zuzenean.')
}
async function live(route){
 let controller=new AbortController(),t=setTimeout(()=>controller.abort(),/^(active|packs)\//.test(route)?35000:route.startsWith('bif/')?16000:12000)
 try{
 const r=await fetch('/api/consulta?ruta='+encodeURIComponent(route),{signal:controller.signal,cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer'})
 const d=await r.json().catch(()=>({error:'local-'+r.status}))
 if(!r.ok||!d.value||!Number.isFinite(Date.parse(d.checkedAt)))return {error:d.ok===false?d.error:'local-'+r.status}
 return d
 }catch{return {error:controller.signal.aborted?'timeout':'browser'}}finally{clearTimeout(t)}
}
function flash(k){
 const read=statusMap[k]
 const last=read?.checkedAt?tr('Lectura','Azken irakurketa')+' '+stamp(read.checkedAt)+(read.cached?tr(' · Caché ≤ 15 min',' · Cachea ≤ 15 min'):'')+' · '+tr('Actualización indicada','Adierazitako eguneratzea')+' '+read.updated:''
 return '<div class="reading">'+(read?.pending?busy():'')+
 (read?.failure?'<small class="fail">'+errorText(read.failure)+'</small>':'')+
 (last?'<small>'+esc(last)+'</small>':!read?.pending&&!read?.failure?'<small>'+tr('Sin consultar en este navegador','Nabigatzaile honetan kontsultatu gabe')+'</small>':'')+
 (read?.edition?.length?'<small>'+esc(read.edition.join(' · '))+'</small>':'')+
 (read?.changed?'<b class="fail">'+tr('Posible cambio. Revisa las fichas vinculadas.','Balizko aldaketa. Berrikusi lotutako fitxak.')+'</b>':'')+'</div>'
}
function controlLine(k){
 return '<div class="controlLine"><div>'+link(ext(controlRef(k)),esc(controlName(k)))+'<div data-check="'+k+'">'+flash(k)+'</div></div><div class="actions">'+btn('watch:'+k,tr('Comprobar','Egiaztatu'),'mini')+btn('affected:'+k,tr('Fichas','Fitxak'),'mini')+'</div></div>'
}
function remoteArticle(id,h){
 let k=id+'/'+h.slice(1)
 return '<div class="articleResult">'+btn('article:'+k,icon('book',16)+'BOE · '+boeId(id)+' · Art. '+(id==='lopd'&&h==='#a1-6'?'14':h.slice(2))+' · '+tr('Consultar texto','Kontsultatu testua'),'mini')+btn('nw:article-'+k,tr('Comparar redacciones','Idazketak alderatu'),'mini')+'<div data-art="'+k+'" aria-live="polite"></div></div>'
}
function remoteFor(c){
 const ks=checksFor(c),arts=c.refs.filter(([id,t,h])=>boeId(id)&&/^#a\d+(?:-\d+)?$/.test(h))
 if(!ks.length&&!arts.length)return ''
 return '<details class="noprint"><summary>'+tr('Consultar servicios oficiales','Kontsultatu zerbitzu ofizialak')+'</summary>'+ks.map(controlLine).join('')+arts.map(([id,,h])=>remoteArticle(id,h)).join('')+'</details>'
}
function repaint(k){$$('[data-check="'+k+'"]').forEach(el=>el.innerHTML=flash(k))}
async function checkRemote(k){
 if(!allControls().includes(k)||statusMap[k]?.pending)return
 const prev=statusMap[k]||{};statusMap[k]={...prev,pending:true};repaint(k);nwRefreshControl()
 const pendingEntry=statusMap[k],res=await live(k)
 if(pendingEntry!==statusMap[k])return
 const observation=!res.error?nwObservation(res.value,res.checkedAt,res.cached):null
 if(res.error||!observation||k.startsWith('boe/')&&res.value.id!==boeId(k.slice(4))||k.startsWith('gv/')&&(!Array.isArray(res.value.edition)||res.value.edition.some(x=>!nwFilename(x))))statusMap[k]={...prev,failure:{error:res.error||'format'},failureAt:new Date().toISOString()}
 else{
  const result=nwCompareReading(k,prev,observation);statusMap[k]=result.state
  if(result.event)statusLog=[result.event,...statusLog].slice(0,200)
  storage.set('history',statusLog)
 }

 storage.set('control',Object.fromEntries(Object.entries(statusMap).map(([k,{pending,...x}])=>[k,x])))
 repaint(k);$$('[data-card-review]').forEach(el=>{const c=byId[el.dataset.cardReview];if(c&&checksFor(c).includes(k))el.outerHTML=cardReviewLine(c)});if(k==='gv/med')$$('[data-visa-status]').forEach(el=>el.innerHTML=visaStatusContent());if(active&&checksFor(byId[active]).includes(k))$('#modal .state').outerHTML=statusTag(byId[active]);nwRefreshControl()
}
const makeNom=cn=>'https://www.sanidad.gob.es/farmacia/nomenclator.do?metodo=verDetalle&prod='+cn
const makeBif=cn=>'https://www.sanidad.gob.es/farmacia/medicamentos.do?cn='+cn+'&metodo=verDetalle'
function cnPanel(){
 const v=meds.find(m=>m.cn===cn)
 return '<div class="lookup"><h2>'+tr('Contraste por código nacional','Kode nazionalaren araberako egiaztapena')+'</h2><p>'+tr('Se consulta solo el código de seis cifras. La presentación de CIMA y la financiación de BIFIMED se comprueban por separado.','Sei zifrako kodea soilik kontsultatzen da. CIMAko aurkezpena eta BIFIMEDeko finantzaketa bereiz egiaztatzen dira.')+'</p>'+
 '<form class="cnform controls"><label class="filter">'+icon('far')+'<input autocomplete="off" type="text" inputmode="numeric" id="cn" required maxlength="6" pattern="[0-9]{6}" aria-label="'+tr('Código nacional','Kode nazionala')+'" placeholder="'+tr('Código nacional, p. ej. 723346','Kode nazionala, adib. 723346')+'" value="'+esc(cn)+'"></label><button class="primary">'+tr('Consultar CIMA y BIFIMED','Kontsultatu CIMA eta BIFIMED')+'</button></form>'+
 '<div id="medresult" aria-live="polite">'+(v?record(v):'')+'</div></div>'
}
function bySubstance(active){
 if(!active)return []
 const words=' '+norm(active)+' '
 return index.filter(x=>visaAvailable(x)&&x.source==='far-list'&&norm(x.term).length>=5&&words.includes(' '+norm(x.term)+' '))
}
function record(v){
 const match=index.filter(x=>visaAvailable(x)&&x.source==='far-list'&&x.search.includes(norm(v.active))).slice(0,2)
 return '<div class="localdrug"><small>'+tr('Referencia local pendiente de validación','Balioztatu gabeko erreferentzia lokala')+' · '+esc(v.edition)+' · CN '+esc(v.cn)+'</small><b>'+esc(v.name)+'</b><p>'+esc(eu?v.eu:v.financing)+'</p><div class="actions">'+link(v.url,'BIFIMED · '+esc(v.cn),'mini')+link(makeNom(v.cn),tr('Nomenclátor','Izendegia')+' · '+esc(v.cn),'mini')+sourceBtn('far-gv',tr('Visados de Euskadi','Euskadiko bisatuak'))+'</div>'+match.map(ixLink).join('')+'</div>'
}
function drugLinks(q){
 let w=terms(q).filter(s=>s.length>=4)
 if(!w.length)return ''
 const code=norm(q).match(/\b\d{6}\b/)?.[0]
 if(!code&&!w.some(t=>meds.some(v=>norm(v.name+' '+v.active).split(' ').includes(t)&&!['pluma','comprimidos','solucion','capsulas','envase','inyectable'].includes(t))))return ''
 if(code&&index.some(x=>visaAvailable(x)&&x.term.startsWith(code)))return ''
 const rows=meds.filter(v=>code?v.cn===code:w.some(t=>norm(v.name+' '+v.active).split(' ').includes(t)))
 return heading(code?tr('Código nacional · Contrastar con CIMA y BIFIMED','Kode nazionala · Egiaztatu CIMA eta BIFIMED bidez'):tr('Presentaciones · Contrastar con CIMA y BIFIMED','Aurkezpenak · Egiaztatu CIMA eta BIFIMED bidez'))+'<div class="box">'+(rows.length?rows.map(v=>btn('drug:'+v.cn,icon('far')+'<span>'+esc(v.name)+'<small>'+esc(v.active)+' · '+esc(v.edition)+'</small></span><b>CN '+v.cn+'</b>','indexrow')).join(''):btn('drug:'+code,icon('far')+tr('Comprobar el código nacional ','Egiaztatu kode nazionala ')+code,'indexrow'))+'</div>'
}
const presentBool=x=>x==null?tr('Sin dato','Daturik ez'):x?tr('Sí','Bai'):tr('No','Ez')
// BIFIMED may publish a later monthly nomenclator before that period starts.
// Compare the indicated month only; it is not an effective-date determination.
function bifEditionRelation(value,asOf=today()){
 const m=norm(value).match(/^([a-z]+) (20[0-9]{2})$/)
 const months=[['enero','urtarrila'],['febrero','otsaila'],['marzo','martxoa'],['abril','apirila'],['mayo','maiatza'],['junio','ekaina'],['julio','uztaila'],['agosto','abuztua'],['septiembre','setiembre','iraila'],['octubre','urria'],['noviembre','azaroa'],['diciembre','abendua']]
 if(!m||!/^\d{4}-\d{2}-\d{2}$/.test(asOf)||!Number.isFinite(dateVal(asOf)))return 'unknown'
 const i=months.findIndex(list=>list.includes(m[1]))
 if(i<0)return 'unknown'
 const month=m[2]+'-'+String(i+1).padStart(2,'0'),current=asOf.slice(0,7)
 return month===current?'same':month>current?'future':'past'
}
function bifEditionMessage(value,asOf=today()){
 const relation=bifEditionRelation(value,asOf)
 if(relation==='same')return null
 return relation==='future'
  ?tr('El nomenclátor indicado corresponde a un mes posterior al de consulta. Verifica la fecha de efectos y la edición aplicable; no confirma financiación vigente en la fecha consultada.','Adierazitako izendegia kontsulta-hilabetearen ondorengoa da. Egiaztatu ondorio-data eta aplikatu beharreko edizioa; ez du kontsulta-datako indarreko finantzaketa baieztatzen.')
  :relation==='past'
   ?tr('El nomenclátor indicado corresponde a un mes anterior al de consulta. Verifica la edición y fecha de efectos aplicables antes de utilizarlo.','Adierazitako izendegia kontsulta-hilabetearen aurrekoa da. Egiaztatu aplikatu beharreko edizioa eta ondorio-data erabili aurretik.')
   :tr('No se puede identificar el mes de la edición leída. Comprueba el nomenclátor y la fecha de efectos en BIFIMED.','Ezin da irakurritako edizioaren hilabetea identifikatu. Egiaztatu izendegia eta ondorio-data BIFIMEDen.')
}
const bifEditionNotice=value=>{const message=bifEditionMessage(value);return message?info(esc(message),true):''}

async function loadCN(){
 const target=$('#medresult'),code=$('#cn').value
 if(!/^\d{6}$/.test(code)||!target)return
 cn=code
 const snapshot=meds.find(m=>m.cn===code)
 target.innerHTML='<div class="actions codeLinks">'+link(makeNom(code),icon('file',17)+tr('Nomenclátor de facturación · Estado, aportación y PVP','Fakturazioko izendegia · Egoera, ekarpena eta PSa')+' · '+code,'mini')+'</div><div class="serviceGrid">'+['cima','bif'].map(k=>'<div class="service"><b>'+(k==='bif'?'BIFIMED':'AEMPS · CIMA')+' · '+code+'</b><div id="result-'+k+'">'+busy()+'</div>'+link(k==='bif'?makeBif(code):ext('far-cima'),tr('Abrir fuente','Ireki iturria'),'textbtn')+'</div>').join('')+'</div>'+info(tr('Confirma en BIFIMED la resolución de cada indicación y contrástala con el listado vasco. Un fallo de conexión no equivale a una exclusión.','Egiaztatu indikazio bakoitzaren ebazpena BIFIMEDen eta alderatu euskal zerrendarekin. Konexio-akatsak ez du bazterketa esan nahi.'),true)+(snapshot?'<details><summary>'+tr('Ver referencia local sin validar','Ikusi balioztatu gabeko tokiko erreferentzia')+' · '+esc(snapshot.edition)+'</summary>'+record(snapshot)+'</details>':'')+'<div class="actions">'+sourceBtn('far-gv')+btn('open:far-visado',tr('Ver criterios de visado','Ikusi bisatu-irizpideak'),'mini')+btn('visa:cn-'+code,tr('Continuar en el circuito de visado','Jarraitu bisatuaren ibilbidean'),'primary')+'</div>'
 await Promise.all(['cima','bif'].map(async k=>{
 const el=$('#result-'+k),r=await live(k+'/'+code)
 if(!el.isConnected)return
 if(r.error||r.value.cn!==code){
 el.innerHTML=k==='bif'?info(tr('Financiación sin verificar. La lectura automática no está disponible.','Finantzaketa egiaztatu gabe. Irakurketa automatikoa ez dago eskuragarri.'),true)+link(makeBif(code),tr('Ver la resolución en BIFIMED','Ikusi ebazpena BIFIMEDen')+' · '+code,'mini')+'<details><summary>'+tr('Cómo contrastar','Nola egiaztatu')+'</summary><p>'+tr('Comprueba el código y el mes, el estado del Nomenclátor, la indicación concreta y las restricciones. Contrasta el visado en el listado vasco. El precio o el alta del producto no acreditan por sí solos la financiación de una indicación.','Egiaztatu kodea, hilabetea, izendegiaren egoera, indikazioa eta mugak. Egiaztatu bisatua euskal zerrendan. Prezioak edo altak berez ez dute indikazioaren finantzaketa frogatzen.')+'</p><small>'+esc(errorText(r))+'</small></details>':info(errorText(r),true)
 if(k==='bif')el.parentElement.querySelector(':scope > a.textbtn')?.remove()
 return
 }
 let v=r.value
 const table=k==='cima'?[[tr('Registro','Erregistroa'),v.registro],[tr('Principio activo','Printzipio aktiboa'),v.active],[tr('Comercializada','Merkaturatua'),presentBool(v.market)],[tr('Problema de suministro','Hornidura-arazoa'),presentBool(v.supply)]]:[[tr('Nomenclátor','Izendegia'),v.edition],[tr('Estado','Egoera'),v.nomenclature],[tr('Financiación','Finantzaketa'),v.status],[tr('Restricciones','Murrizketak'),v.restricted],[tr('Aportación','Ekarpena'),v.copay]]
 el.innerHTML=checkedAt(r)+'<p>'+esc(v.name)+'</p>'+table.map(([t,d])=>dataRow(t,d||tr('Sin dato','Daturik ez'))).join('')+((v.revoked||v.suspended)?info(tr('Revisa el estado de suspensión o revocación en CIMA.','Egiaztatu etendura edo ezeztapena CIMAn.'),true):'')+(v.url?originals(link(v.url,tr('Ficha técnica','Fitxa teknikoa')+' · CIMA ↗','mini')):'')
 if(k==='bif')el.innerHTML+=bifEditionNotice(v.edition)
 if(k==='cima'){
 const related=bySubstance(v.active)
 if(related.length)el.innerHTML+='<div class="cross">'+tr('Coincidencias en el índice de visados de Euskadi','Euskadiko bisatuen aurkibideko emaitzak')+related.map(ixLink).join('')+'<small>'+tr('Abre la ficha de visado y contrasta indicación, formulación y presentación.','Ireki bisatuaren fitxa eta egiaztatu indikazioa, formulazioa eta aurkezpena.')+'</small></div>'
 }
 if(v.locale==='/eu')el.innerHTML+='<div class="actions">'+link(makeBif(code).replace('/farmacia/','/eu/farmacia/'),tr('Consulta realizada en el portal EU de BIFIMED','Kontsulta BIFIMEDeko EU atarian egin da'),'textbtn')+'</div>'
 if(v.indications?.length)el.innerHTML+='<details><summary>'+tr('Resoluciones por indicación','Indikazioaren araberako ebazpenak')+'</summary>'+v.indications.map(([ind,status,decision])=>'<p>'+esc(ind)+'</p><b>'+esc(status)+'</b><p>'+esc(decision)+'</p>').join('<hr>')+'</details>'
 }))
}
function connectionPage(){
 return '<div class="box pad">'+cnPanel()+substancePanel()+'<div class="actions">'+btn('visa:start',tr('Circuito de visado','Bisatuaren ibilbidea'),'mini')+'</div></div>'+heading(tr('Control de fuentes','Iturrien kontrola'),btn('batch',tr('Comprobar principales','Egiaztatu nagusiak'),'primary'))+'<div class="actions">'+btn('nw:start',tr('Novedades y comparación de artículos','Berrikuntzak eta artikuluen alderaketa'),'mini')+'</div>'+
 '<p class="meta">'+tr('Consulta a demanda. Cada lectura se compara con una fecha de referencia (01/12/2026 para listas de espera y 17/12/2026 para el resto) y con la anterior de este navegador. La actualización de una norma puede afectar a otros artículos. Las fichas no se reescriben automáticamente.','Eskatu ahala kontsultatzen da. Irakurketak erreferentzia-datarekin (2026/12/01 itxarote-zerrendetarako eta 2026/12/17 gainerakoetarako) eta nabigatzaile honetako aurrekoarekin alderatzen dira. Aldaketek beste artikulu batzuei eragin diezaiekete. Fitxak ez dira automatikoki aldatzen.')+'</p><div id="batchout" role="status"></div><div class="box station">'+primaryControls.map(controlLine).join('')+'</div><div id="impacts"></div><details><summary>'+tr('Otras disposiciones del BOE','BOEko beste xedapen batzuk')+' · '+(allControls().length-primaryControls.length)+'</summary>'+allControls().filter(k=>!primaryControls.includes(k)).map(controlLine).join('')+'</details>'+
 '<details><summary>'+tr('Historial de cambios en este navegador','Nabigatzaile honetako aldaketen historia')+'</summary><div id="controlhistory">'+historyPanel()+'</div></details>'+heading(label('sources'))+portalBar()
}
function historyPanel(){return statusLog.length?statusLog.map(x=>dataRow(controlName(x.k)+' · '+stamp(x.when),x.updated+(x.changed?tr(' · Revisar',' · Berrikusi'):''))).join(''):tr('Aún no hay lecturas registradas.','Ez dago irakurketarik erregistratuta.')}
async function connectAction(a,b){
 if(a==='packs'){
 const target=$('[data-pack="'+b+'"]')
 if(!target)return
 target.innerHTML=busy()
 const res=await live('packs/'+b)
 target.innerHTML=res.error?info(errorText(res),true):checkedAt(res)+res.value.list.map(packRow).join('')
 return
 }
 if(a==='byactive')return loadIngredient(Number(b)||1)
 if(a==='selectactive'){cn='';go('live');$('.lookdetail').open=true;$('#substance').value=b;return loadIngredient()}
 if(a==='drug'){cn=b;go('live');$('#cn').focus();return}
 if(a==='batch'){
 const el=$('#batchout');if(!el||el.dataset.busy)return;el.dataset.busy='1';el.innerHTML=busy()
 for(let i=0;i<primaryControls.length;i+=3){if(!el.isConnected)return;await Promise.all(primaryControls.slice(i,i+3).map(checkRemote))}
 const n=primaryControls.filter(k=>statusMap[k]?.checkedAt&&!statusMap[k].failure&&!statusMap[k].pending).length
 el.innerHTML=info(n+' / '+primaryControls.length+' '+(n===primaryControls.length?tr('fuentes leídas.','iturri irakurrita.'):tr('fuentes leídas. Las demás requieren contraste manual.','iturri irakurrita. Gainerakoak eskuz egiaztatu behar dira.')),n<primaryControls.length);delete el.dataset.busy
 }
 if(a==='watch')await checkRemote(b)
 if(a==='affected'){
 if(active)closeCard()
 if(page!=='live')go('live')
 $('#impacts').innerHTML=heading(controlName(b))+rows(cards.filter(c=>checksFor(c).includes(b)))
 $('#impacts').scrollIntoView({block:'start'});return
 }
 if(a==='article'){
 const target=($('#modal[open]')||document).querySelector('[data-art="'+b+'"]')
 if(!target)return
 target.innerHTML=busy()
 const r=await live('art/'+b)
 if(r.error){target.innerHTML=info(errorText(r),true);return}
 target.innerHTML=checkedAt(r)+info(tr('Texto consolidado informativo. La fecha es de publicación. Comprueba los efectos y las disposiciones transitorias en el BOE.','Informaziorako testu kontsolidatua. Data argitalpenarena da. Egiaztatu ondorioak eta xedapen iragankorrak BOEn.'))+r.value.versions.map(v=>'<details><summary>'+tr('Publicación','Argitalpena')+' · '+esc(v.date.replace(/(\d{4})(\d{2})(\d{2})/,'$3/$2/$1'))+(v.effect?tr(' · Vigencia indicada ',' · Adierazitako indarraldia ')+esc(v.effect.replace(/(\d{4})(\d{2})(\d{2})/,'$3/$2/$1')):'')+'</summary><p class="articleBody">'+esc(v.text)+(v.cut?tr(' [Extracto parcial. Consulta el documento original.]',' [Zati bat soilik. Egiaztatu jatorrizko agiria.]'):'')+'</p></details>').join('')
 }
 if($('#controlhistory'))$('#controlhistory').innerHTML=historyPanel()
}
function activeOptions(){
 const known=new Map()
 for(const [i,x] of index.entries()){
 if(visaAvailable(x)&&x.source==='far-list'&&/^[A-Z]{5,}$/.test(x.term)&&!['UROMUNE','UROVACCINE','URITAI','NEOVACCINE'].includes(x.term)&&!known.has(x.term))known.set(x.term,String(i))
 }
 return [...known.entries()].map(([t,id])=>[id,t])
}
function substancePanel(){
 let opts=activeOptions()
 return '<details class="lookdetail"><summary>'+tr('Localizar un código por principio activo','Bilatu kode bat printzipio aktiboaren bidez')+'</summary><p>'+tr('Selección del índice vasco de visados. Se envía a CIMA únicamente el principio elegido. Comprueba también las combinaciones y el envase.','Euskal bisatuen aurkibideko hautaketa. Aukeratutako printzipioa soilik bidaltzen da CIMAra. Egiaztatu konbinazioak eta ontzia ere.')+'</p><div class="controls">'+select('substance',[['',tr('Selecciona un principio activo','Aukeratu printzipio aktiboa')],...opts],'',tr('Principio activo','Printzipio aktiboa'))+btn('byactive',tr('Buscar en CIMA','Bilatu CIMAn'),'mini')+'</div><div id="byactive" aria-live="polite"></div></details>'
}
function relatedActive(q){
 const words=norm(q).split(' ')
 const opts=activeOptions().filter(([id,t])=>words.includes(norm(t)))
 return !opts.length?'':'<div class="actions extras">'+opts.slice(0,3).map(([id,t])=>btn('selectactive:'+id,icon('far',18)+tr('Presentaciones de ','Aurkezpenak · ')+esc(t)+' · CIMA','mini')).join('')+'</div>'
}
const packRow=x=>btn('drug:'+x.cn,'<span>'+esc(x.name)+'<small>'+esc(x.active)+'</small></span><b>CN '+esc(x.cn)+'</b>','indexrow')
async function loadIngredient(page=1){
 const id=$('#substance')?.value,target=$('#byactive')
 if(!target)return
 const token=++serial
 if(!id){target.innerHTML=info(tr('Selecciona un principio activo.','Aukeratu printzipio aktiboa.'));return}
 if($('#cn')){$('#cn').value='';cn='';$('#medresult')?.replaceChildren()}
 if(!visaState.ok||!index[id]||index[id].source!=='far-list'){target.innerHTML=visaNotice();return}
 const name=index[id].term
 const local=index.filter(x=>visaAvailable(x)&&x.source==='far-list'&&x.term===name).map(ixLink).join('')
 const older=meds.filter(x=>norm(x.active)===norm(name))
 const offline=local+(older.length?'<p>'+tr('Selección local · 12/2026','Tokiko hautaketa · 12/2026')+'</p>'+older.map(x=>btn('drug:'+x.cn,esc(x.name)+' · CN '+x.cn,'indexrow')).join(''):'')
 target.innerHTML=busy()+offline
 const r=await live('active/'+id+'/'+page)
 if(!target.isConnected||token!==serial||$('#substance')?.value!==id)return
 if(r.error||r.value.name!==name){target.innerHTML=info(errorText(r),true)+sourceBtn('far-cima','CIMA')+offline;return}
 const v=r.value
 const found=v.list.map(packRow).join('')+(v.registrations||[]).map(x=>{
 const k=id+'/'+page+'/'+x.code
 return btn('packs:'+k,'<span>'+esc(x.name)+'<small>'+esc(x.active||tr('Confirmar principio activo','Egiaztatu printzipio aktiboa'))+' · '+esc(x.code)+'</small></span><b>'+tr('Ver envases','Ikusi ontziak')+'</b>','indexrow')+'<div data-pack="'+k+'"></div>'
 }).join('')
 target.innerHTML=checkedAt(r)+'<p>'+(v.limited?tr('Lectura parcial de CIMA a partir de los códigos locales. Pueden existir más presentaciones.','CIMAren irakurketa partziala tokiko kodeetatik abiatuta. Aurkezpen gehiago egon daitezke.'):v.registrations?.length?tr('Medicamentos localizados en CIMA. Abre los envases para verificar el principio activo y el código.','CIMAn aurkitutako botikak. Ireki ontziak printzipio aktiboa eta kodea egiaztatzeko.'):tr('Presentaciones comercializadas · La financiación se contrasta por código.','Merkaturatutako aurkezpenak · Finantzaketa kodearen arabera egiaztatzen da.'))+'</p>'+(found?found:info(tr('Sin coincidencia verificable. Comprueba CIMA.','Ez dago egiaztatzeko emaitzarik. Egiaztatu CIMAn.')))+'<div class="actions">'+(page>1?btn('byactive:'+(page-1),tr('Anterior','Aurrekoa'),'mini'):'')+page+(v.more?btn('byactive:'+(page+1),tr('Siguiente','Hurrengoa'),'mini'):'')+'</div>'+offline
}
const statuteAliases={it1:'lgss trlgss',it4:'lrjs',lopd:'lopdgdd lopd',proc:'lpac lpacap',hc:'labp',rgpd:'rgpd gdpr'}
const lawAliases=k=>statuteAliases[canonical(k)]||''
function statuteMatch(q){
 const terms=norm(q).split(' ')
 const named=Object.keys(statuteAliases).filter(k=>lawAliases(k).split(' ').some(x=>terms.includes(x)))
 const numbers=String(q).match(/\b\d{1,4}\s*\/\s*\d{4}\b/g)?.map(n=>n.replace(/\s/g,''))||[]
 const codes=norm(q).match(/\bboe a \d{4} \d+\b/g)||[]
 return k=>(!named.length||named.includes(canonical(k)))&&
  (!numbers.length||numbers.some(n=>src[k].title.match(/\b\d{1,4}\/\d{4}\b/g)?.includes(n)))&&
  (!codes.length||codes.includes(norm(boeId(k))))
}
function lawLinks(q){
 let n=norm(q),m=n.match(/\b(?:articulo|art|artikulua) (\d{1,3})\b|\b(\d{1,3}) artikulu/)
 if(!m)return ''
 const matches=statuteMatch(q)
 let h='#a'+(m[1]||m[2]),found=new Map()
 for(let c of cards)for(let [k,t,r] of c.refs){
 if(!boeId(k)||(r!==h&&!(k==='lopd'&&h==='#a14'&&r==='#a1-6'))||!matches(k))continue
 let name=src[k].title,words=norm(name+' '+lawAliases(k)).split(' ')
 let priority=n.split(' ').filter(x=>x.length>2&&words.includes(x)).length
 let doc=boeId(k)
 if(!found.has(doc))found.set(doc,{name,priority,k,r,cards:new Set()})
 found.get(doc).cards.add(c)
 }
 if(!found.size)return ''
 return heading(tr('Artículos citados','Aipatutako artikuluak'))+[...found.values()].sort((a,b)=>b.priority-a.priority).map(x=>'<div class="box pad lawmatch">'+sourceBtn(x.k,x.name+' · Art. '+h.slice(2),x.r)+remoteArticle(x.k,x.r)+'<details><summary>'+tr('Fichas vinculadas','Lotutako fitxak')+' · '+x.cards.size+'</summary>'+rows([...x.cards])+'</details></div>').join('')
}
