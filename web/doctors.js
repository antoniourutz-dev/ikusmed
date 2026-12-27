'use strict'
// INE, códigos provinciales 01–52. Los prefijos describen el número, no acreditan el ejercicio.
const doctorProvinces=['',...["Araba/Álava","Albacete","Alicante/Alacant","Almería","Ávila","Badajoz","Balears, Illes","Barcelona","Burgos","Cáceres","Cádiz","Castellón/Castelló","Ciudad Real","Córdoba","Coruña, A","Cuenca","Girona","Granada","Guadalajara","Gipuzkoa","Huelva","Huesca","Jaén","León","Lleida","Rioja, La","Lugo","Madrid","Málaga","Murcia","Navarra","Ourense","Asturias","Palencia","Palmas, Las","Pontevedra","Salamanca","Santa Cruz de Tenerife","Cantabria","Segovia","Sevilla","Soria","Tarragona","Teruel","Toledo","Valencia/València","Valladolid","Bizkaia","Zamora","Zaragoza","Ceuta","Melilla"]]
const doctorAreas=['01','20','48']
const doctorNational='https://www.cgcom.es/servicios/consulta-publica-de-colegiados'
const doctorSite=k=>({
 '01':'https://app.icoma.eus/consulta-publica',
 '20':'https://www.comgi.eus/Default.aspx?lng=ES&mod=gisep&sec=colegiados',
 '48':tr('https://www.cmb.eus/encuentra-a-tu-medico-o-medica','https://www.cmb.eus/aurkitu-zure-medikua-3')
})[k]||doctorNational
const doctorPlace=k=>k==='01'?tr('Álava','Araba'):doctorProvinces[+k]
function doctorCode(raw){
 const s=String(raw).trim()
 if(!/^\d{2}[\s.-]?\d{2}[\s.-]?\d{5}$/.test(s))return null
 const number=s.replace(/\D/g,''),now=number.slice(0,2),first=number.slice(2,4)
 return doctorPlace(now)&&doctorPlace(first)?{number,now,first}:null
}
let doctorTab='name',doctorData=null,doctorSerial=0
function resetDoctors(){
 doctorTab='name'
 doctorData=null
 doctorSerial++
}
const doctorLink=(code,title)=>link(doctorSite(code),title+' ↗','mini')
function doctorPage(){
 const modes=[['name',tr('Por nombre','Izenaren arabera')],['number',tr('Por número','Zenbakiaren arabera')],['local',tr('Mi lista','Nire zerrenda')]]
 return '<section class="doctors"><div class="tabs" role="group" aria-label="'+tr('Modo de consulta','Kontsulta modua')+'">'+
 modes.map(([key,title])=>btn('doctor:'+key,title,key===doctorTab?'sel':'','aria-pressed="'+(key===doctorTab)+'"')).join('')+
 '</div>'+(doctorTab==='local'?doctorListPage():doctorTab==='number'?doctorNumberPage():doctorNamePage())+
 '<div class="doc-notes">'+icon('shield',20)+'<div>'+tr('Contrasta el nombre completo, el número y la habilitación con el colegio. Si no encuentras a alguien, revisa los apellidos y consulta al colegio antes de sacar conclusiones.','Egiaztatu izen-abizenak, zenbakia eta jarduteko gaikuntza elkargoarekin. Inor aurkitzen ez baduzu, berrikusi abizenak eta galdetu elkargoari ondoriorik atera aurretik.')+
 '<div class="doc-cites">'+link(tr('https://www.ccmpv.eus/consulta-publica-colegiados-y-colegiadas','https://www.ccmpv.eus/elkargokideen-kontsulta-publikoa'),tr('Consejo de Médicos del País Vasco','Euskadiko Sendagileen Kontseilua')+' ↗')+
 link('https://www.boe.es/buscar/act.php?id=BOE-A-1974-289#a10',tr('Ley 2/1974, art. 10','2/1974 Legea, 10. art.')+' ↗')+'</div></div></div></section>'
}
function doctorNamePage(){
 const tips={
 '01':tr('Introduce el nombre y el primer apellido o el número completo.','Sartu izena eta lehen abizena edo zenbaki osoa.'),
 '20':tr('Busca por apellidos o número. Puedes filtrar por especialidad.','Bilatu abizenen edo zenbakiaren arabera. Espezialitatea ere hauta dezakezu.'),
 '48':tr('Busca por nombre, apellidos o número. Puedes acotar por municipio.','Bilatu izenaren, abizenen edo zenbakiaren arabera. Udalerria ere hauta dezakezu.')
 }
 return '<div class="doc-intro"><h2>'+tr('¿En qué colegio quieres buscar?','Zein elkargotan bilatu nahi duzu?')+'</h2><p>'+
 tr('Abre el registro y escribe allí los apellidos para consultar el nombre y el número de colegiación. Cada registro se abre en una pestaña nueva.','Ireki erregistroa eta idatzi bertan abizenak izena eta elkargokide-zenbakia ikusteko. Erregistro bakoitza beste fitxa batean irekiko da.')+'</p></div>'+
 '<div class="doc-cards">'+doctorAreas.map(k=>link(doctorSite(k),'<div><span class="doc-prefix">'+k+'</span><h3>'+doctorPlace(k)+'</h3></div><p>'+tips[k]+'</p><strong>'+tr('Abrir el registro','Ireki erregistroa')+' ↗</strong>','box doc-card')).join('')+'</div>'+
 '<div class="box doc-other">'+link(doctorNational,icon('search',22)+'<span><b>'+tr('No sé en qué colegio está','Ez dakit zein elkargotakoa den')+'</b><small>'+tr('Busca en toda España con el Consejo General de Colegios Oficiales de Médicos.','Bilatu Espainia osoan, Medikuen Elkargo Ofizialen Kontseilu Nagusian.')+'</small></span>↗')+
 link(tr('https://www.euskadi.eus/web01-a2rvps/es/ab80aSiiospubWar/RVPS/busqueda','https://www.euskadi.eus/web01-a2rvps/eu/ab80aSiiospubWar/RVPS/busqueda?locale=eu'),icon('cen',22)+'<span><b>'+tr('Conozco el centro sanitario','Osasun-zentroa ezagutzen dut')+'</b><small>'+tr('Registro vasco de profesionales. Selecciona el centro e indica al menos tres letras de un apellido para comprobar la vinculación.','Profesionalen euskal erregistroa. Aukeratu zentroa eta idatzi abizen baten hiru letra gutxienez lotura egiaztatzeko.')+'</small></span>↗')+'</div>'
}
function doctorNumberPage(){
 return '<div class="box doc-panel"><h2>'+tr('Localiza el colegio por el número','Aurkitu elkargoa zenbakiaren bidez')+'</h2><p>'+
 tr('Escribe las nueve cifras, incluidos los ceros iniciales. Después, copia el número y pégalo en el registro oficial para ver a quién corresponde.','Idatzi bederatzi zifrak, hasierako zeroak barne. Ondoren, kopiatu zenbakia eta itsatsi erregistro ofizialean norena den ikusteko.')+'</p>'+
 '<label class="field"><span>'+tr('Número de colegiación','Elkargokide-zenbakia')+'</span><input id="docNumber" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="24" placeholder="00 00 00000"></label>'+
 '<div id="docHint" role="status"></div></div><div class="doc-cites">'+link('https://icoma.eus/ciudadanos-as/numero-de-colegiacion/',tr('Cómo se forma el número','Zenbakiaren egitura')+' ↗')+
 link('https://www.ine.es/daco/daco42/codmun/cod_provincia.htm',tr('Códigos provinciales del INE','INEren probintzia-kodeak')+' ↗')+link(doctorNational,tr('Registro estatal','Estatuko erregistroa')+' ↗')+'</div>'
}
function doctorHint(raw){
 if(!raw.trim())return ''
 const d=doctorCode(raw)
 if(!d){
  const n=raw.replace(/[\s.-]/g,'')
  if(/^\d{1,8}$/.test(n))return '<p>'+n.length+tr(' de 9 cifras. Comprueba los ceros iniciales.',' / 9 zifra. Egiaztatu hasierako zeroak.')+'</p>'
  return info(tr('Revisa el formato y los dos códigos provinciales. Usa nueve cifras en grupos de 2, 2 y 5.','Berrikusi formatua eta bi probintzia-kodeak. Erabili bederatzi zifra 2, 2 eta 5 zifrako multzotan.'),true)
 }
 const blocks=[[d.now,tr('Colegio actual','Egungo elkargoa'),doctorPlace(d.now)],[d.first,tr('Primera colegiación','Lehen elkargokidetza'),doctorPlace(d.first)],[d.number.slice(4),tr('Número asignado','Esleitutako zenbakia'),'']]
 return '<div class="doc-code">'+blocks.map(([value,desc,place])=>'<div><small>'+desc+'</small><b>'+value+'</b>'+esc(place)+'</div>').join('')+'</div>'+
 '<p>'+tr('El número solo orienta sobre el colegio. La identidad y la habilitación se comprueban en el registro.','Zenbakiak elkargoa identifikatzen laguntzen du. Egiaztatu nortasuna eta gaikuntza erregistroan.')+'</p>'+
 '<div class="actions">'+btn('doctor:copy',icon('copy',17)+tr('Copiar número','Kopiatu zenbakia'),'mini')+
 link(doctorSite(d.now),tr('Consultar','Kontsultatu')+' · '+(doctorAreas.includes(d.now)?doctorPlace(d.now):'CGCOM')+' ↗','primary')+'</div>'
}

// Columnas estrictas. No se retienen las filas rechazadas ni se envían a ningún servicio.
function doctorPair(line){
 if(line.length>300)return null
 const delim=line.includes('\t')?'\t':line.includes(';')?';':','
 const fields=[]
 let quoted=false,word=''
 for(let i=0;i<line.length;i++){
  const c=line[i]
  if(c==='"'){
   if(quoted&&line[i+1]==='"'){word+='"';i++}
   else quoted=!quoted
  }else if(c===delim&&!quoted){fields.push(word.trim());word=''}
  else word+=c
 }
 fields.push(word.trim())
 return !quoted&&fields.length===2?fields:null
}
function doctorParse(text){
 const entries=new Map(),conflicts=new Set()
 let skipped=0,duplicates=0,first=true
 for(const part of text.split(/\r\n?|\n/)){
  const line=part.trim()
  if(!line)continue
  const cells=doctorPair(line)
  const header=first&&cells&&cells.some(x=>/^(nombre|izen|apellidos)/.test(norm(x)))&&cells.some(x=>/^(n |no |num|n$|colegiad|elkargokide|zenbaki)/.test(norm(x)))
  first=false
  if(header)continue
  if(!cells){skipped++;continue}
  const index=doctorCode(cells[0])?0:1
  const d=doctorCode(cells[index]),name=cells[1-index].normalize('NFC').replace(/\s+/g,' ')
  if(!d||name.length<2||name.length>150||!/^\p{L}[\p{L}\p{M} .,'’·ºª\-]+$/u.test(name)){skipped++;continue}
  if(conflicts.has(d.number))continue
  const old=entries.get(d.number)
  if(old){
   if(old.name.toLowerCase()===name.toLowerCase())duplicates++
   else {entries.delete(d.number);conflicts.add(d.number)}
  }else entries.set(d.number,{...d,name,key:norm(name)})
 }
 const rows=[...entries.values()].sort((a,b)=>a.name.localeCompare(b.name,'es'))
 return {rows,skipped,duplicates,conflicts:conflicts.size}
}
function doctorMatches(rows,q,k){
 const words=norm(q).split(' ')
 const digits=/^[\d\s.-]+$/.test(q)?q.replace(/\D/g,''):''
 return rows.filter(r=>(!k||r.now===k)&&(digits?r.number.includes(digits):words.every(w=>r.key.includes(w)||r.number.includes(w))))
}
function doctorListPage(){
 const intro='<div class="doc-intro"><h2>'+tr('Consulta de una lista autorizada','Baimendutako zerrenda kontsultatu')+'</h2><p>'+
 tr('Usa solo datos profesionales que tengas permiso para consultar. IkusMed procesa la lista en tu navegador y la descarta al salir de esta sección o recargar.','Erabili kontsultatzeko baimena duzun datu profesionalak soilik. IkusMed-ek zerrenda nabigatzailean prozesatzen du eta ataletik irtetean edo orria berriro kargatzean baztertzen du.')+'</p></div>'
 if(!doctorData?.rows.length)return intro+'<div class="box doc-panel"><h3>'+tr('Pega dos columnas o abre un CSV','Itsatsi bi zutabe edo ireki CSV bat')+'</h3><p>'+
 tr('Nombre completo y número de 9 cifras, en cualquier orden. Usa una fila por profesional y separa los campos con tabulador, punto y coma o coma. Conserva los ceros iniciales.','Izen-abizenak eta 9 zifrako zenbakia, edozein ordenatan. Erabili lerro bat profesional bakoitzeko eta bereizi eremuak tabuladorez, puntu eta komaz edo komaz. Gorde hasierako zeroak.')+'</p>'+
 '<label class="field"><span>'+tr('Filas de la hoja de cálculo','Kalkulu-orriko lerroak')+'</span><textarea rows="4" id="docPaste" autocomplete="off" spellcheck="false" placeholder="'+tr('Nombre y apellidos;Número','Izen-abizenak;Zenbakia')+'"></textarea></label>'+
 '<div class="actions">'+btn('doctor:read',tr('Usar estas filas','Erabili lerro hauek'),'primary')+btn('doctor:file',tr('Abrir archivo CSV','Ireki CSV fitxategia'),'mini')+
 '<input type="file" id="docFile" accept=".csv,.tsv,text/csv,text/tab-separated-values" hidden></div><p class="meta">UTF-8 · 4 MB</p><div id="docError" role="alert"></div></div>'
 const {rows,duplicates,conflicts,skipped}=doctorData
 const stats=[skipped&&tr('Filas descartadas','Baztertutako lerroak')+' · '+skipped,duplicates&&tr('Duplicados omitidos','Errepikatuak kenduta')+' · '+duplicates,conflicts&&tr('Números con nombres distintos excluidos','Izen desberdinak dituzten zenbakiak baztertuta')+' · '+conflicts].filter(Boolean)
 return intro+'<div class="box doc-panel"><div class="doc-row"><b>'+tr('Mi lista','Nire zerrenda')+' · '+rows.length+'</b>'+
 btn('doctor:clear',tr('Vaciar lista','Hustu zerrenda'),'mini')+'</div>'+
 (stats.length?info(stats.join(' / '),!!(conflicts||skipped)):'')+
 '<div class="doc-filter"><label class="field"><span>'+tr('Nombre, apellidos o número','Izena, abizenak edo zenbakia')+'</span><input id="docFind" type="search" autocomplete="off" spellcheck="false" maxlength="150"></label>'+
 select('docArea',[['',tr('Todos','Guztiak')],...doctorAreas.map(k=>[k,doctorPlace(k)])],'',tr('Colegio','Elkargoa'))+'</div>'+
 '<div id="docResults">'+doctorResults('','')+'</div></div>'
}
function doctorResults(q,k){
 const rows=doctorMatches(doctorData.rows,q,k)
 const title=rows.length?tr('Coincidencias en tu lista','Bat datozenak zure zerrendan')+' · '+rows.length:tr('Sin coincidencias en tu lista. Prueba en el registro oficial.','Ez dago emaitzarik zure zerrendan. Saiatu erregistro ofizialean.')
 return '<p role="status">'+title+'</p>'+(rows.length>30?'<p>'+tr('Se muestran las primeras 30. Acota con otro apellido o el número.','Lehen 30ak erakusten dira. Zehaztu beste abizen batekin edo zenbakiarekin.')+'</p>':'')+
 rows.slice(0,30).map(r=>'<div class="doc-row"><div><b>'+esc(r.name)+'</b><small><strong>'+r.number+'</strong> · '+esc(doctorPlace(r.now))+'</small></div>'+
 doctorLink(r.now,tr('Comprobar','Egiaztatu'))+'</div>').join('')
}
function doctorRender(focus){
 render()
 $(focus)?.focus?.({preventScroll:true})
}
function doctorError(message){
 $('#docError').innerHTML=info(message,true)
}
function doctorRead(raw){
 if(raw.length>4000000)return doctorError(tr('La lista supera el límite. Divídela en varios archivos.','Zerrenda handiegia da. Banatu fitxategi txikiagoetan.'))
 const data=doctorParse(raw)
 if(!data.rows.length)return doctorError(data.conflicts?tr('Hay números con nombres distintos. Revisa las filas.','Zenbaki batzuek izen desberdinak dituzte. Berrikusi lerroak.'):tr('No se pudo leer ninguna fila. Revisa las dos columnas, la codificación y los nueve dígitos.','Ezin izan da lerrorik irakurri. Berrikusi bi zutabeak, kodeketa eta bederatzi zifrak.'))
 doctorData=data
 doctorRender('#docFind')
}
async function doctorAction(key){
 if(page!=='colegiados')return
 if(key==='copy'){
  const input=$('#docNumber'),d=doctorCode(input.value)
  if(!d)return
  try{
   await navigator.clipboard.writeText(d.number)
   if(input.isConnected)toast(tr('Número copiado','Zenbakia kopiatuta'))
  }catch{
   if(input.isConnected){input.value=d.number;input.select();toast(tr('Copia el número seleccionado.','Kopiatu hautatutako zenbakia.'))}
  }
  return
 }
 if(key===doctorTab)return
 doctorSerial++
 if(key==='file')return $('#docFile').click()
 if(key==='read')return doctorRead($('#docPaste').value)
 if(key==='clear')doctorData=null
 if(['name','number','local'].includes(key))doctorTab=key
 doctorRender(doctorTab==='number'?'#docNumber':doctorTab==='local'?(doctorData?'#docFind':'#docPaste'):'[data-a="doctor:name"]')
}
document.addEventListener('input',e=>{
 if(e.target.id==='docNumber')$('#docHint').innerHTML=doctorHint(e.target.value)
 if(e.target.id==='docFind')$('#docResults').innerHTML=doctorResults(e.target.value,$('#docArea').value)
 if(e.target.id==='docPaste')doctorSerial++
})
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.id==='docArea')$('#docResults').innerHTML=doctorResults($('#docFind').value,el.value)
 if(el.id!=='docFile'||!el.files.length)return
 const file=el.files[0],ticket=++doctorSerial
 el.value=''
 if(file.size>4000000)return doctorError(tr('El archivo supera los 4 MB.','Fitxategiak 4 MB baino gehiago ditu.'))
 try{
  const raw=await file.text()
  if(ticket===doctorSerial&&el.isConnected)doctorRead(raw)
 }catch{
  if(ticket===doctorSerial&&el.isConnected)doctorError(tr('No se pudo abrir el archivo.','Ezin izan da fitxategia ireki.'))
 }
})
window.addEventListener('pagehide',()=>{
 if(page==='colegiados'){resetDoctors();$('#main').replaceChildren()}
})
window.addEventListener('pageshow',e=>{
 if(e.persisted&&page==='colegiados')render()
})
