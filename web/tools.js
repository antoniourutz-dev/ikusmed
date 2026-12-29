'use strict'
let tab='',task='',guideArea='',routeKey='',outcome='',product='',numbers={},extraDays=[],answers={}
const routes={
 it:[
 ['Alta o propuesta de alta','Alta edo alta-proposamena',['it-mutua','it-silencio','it-alta','it-prorroga','it-revision','it-disconformidad','it-impugnacion']],
 ['Recaída y duración','Berrerortzea eta iraupena',['it-recaida','it-prorroga','it-limite','it-denegacion','it-permanente']],
 ['Contingencia y seguimiento','Kontingentzia eta jarraipena',['it-contingencia','it-plazos','it-derivacion','it-partes','it-optimo','it-informes','it-empresa','it-cita']],
 ['Subsidio y casos especiales','Sorospena eta kasu bereziak',['it-carencia','it-gestacion','it-donacion','it-menstruacion','it-especiales','it-observacion']]
 ],
 far:[
 ['Visado de receta','Errezetaren bisatua',['far-visado','far-informe','far-erezeta','far-reservas','far-financiacion']],
 ['Condiciones por medicamento','Sendagaiaren araberako baldintzak',['far-ozempic','far-eliquis','far-inr','far-lagrimas','far-donepezilo','far-tdah']],
 ['Situaciones especiales','Egoera bereziak',['far-fuera','far-compasivo','far-extranjero','far-vacunas','far-formulas']]
 ],
 ort:[
 ['Prescripción y cobertura','Preskripzioa eta estaldura',['ort-prescribir','ort-documento','ort-catalogo','ort-ec','ort-aportacion','ort-oferta']],
 ['Dispensación y renovación','Eman eta berritzea',['ort-renovar','ort-convenio','ort-reintegro','ort-directo','ort-discordancia','ort-devolver','ort-garantia']],
 ['Tipo de producto','Produktu mota',['ort-linf','ort-miembros','ort-electrica','ort-ruedas','ort-audifonos','ort-mama','ort-rodillera']]
 ],
 ayu:[['Copago 2026','Koordainketa 2026',['ayu-adherencia','ayu-colectivos','ayu-renta','ayu-simplificada','ayu-ordinaria','ayu-mutuas','ayu-plazos','ayu-compatibilidad']],['Otros trámites','Beste izapideak',['ayu-tarjeta','ayu-voluntades','dva-testigos','dva-representante','dva-inscripcion','dva-cambios','dva-copia','dva-prof']]],
 rei:[['Antes o después de la asistencia','Arretaren aurretik edo ondoren',['rei-autorizacion','rei-concertado','rei-urgencia','rei-documentos','ges-competencia']],['Desplazamiento o traslado','Joan-etorria edo lekualdatzea',['rei-transporte','rei-desplazamiento','rei-acompanante','rei-coche','rei-dialisis']],['En otro país','Beste herrialde batean',['rei-europa','rei-frontera','rei-reembolso-ue']],['Lista de espera','Itxaron-zerrenda',['ges-cirugia','ges-espera','ges-cardio','ges-cita']]],
 seg:[['Acceso y solicitud','Sarbidea eta eskaera',['seg-supuestos','seg-solicitud','seg-centro']],['Plazos y resultado','Epeak eta emaitza',['seg-plazo','seg-silencio','seg-pruebas','seg-resultado','seg-espera']]],
 cen:[['Autorización y registro','Baimena eta erregistroa',['cen-apertura','cen-registro','cen-profesionales','cen-renovacion','cen-comunicacion','cen-cambios','cen-cierre']],['Inspección y seguridad','Ikuskaritza eta segurtasuna',['cen-aviso','cen-visita','cen-acta','cen-evaluacion','cen-riesgo','cen-seguridad','cen-comite','cen-historia']]],
 pro:[['Dietoterapia','Dietoterapia',['pro-dieta','pro-enteral','pro-espesante','pro-metabolico']],['Efectos y accesorios','Efektuak eta osagarriak',['pro-absorbentes','pro-camara','pro-bolsa']]],
 der:[['Historia clínica','Historia klinikoa',['der-copia','der-representacion','der-fallecido','der-rectificar','der-rgpd','der-conservar','cen-historia']],['Información y consentimiento','Informazioa eta baimena',['der-consentimiento','der-revocar','ayu-voluntades']],['Quejas y reclamaciones','Kexak eta erreklamazioak',['ges-sapu','der-queja','der-patrimonial']]],
 ges:[['Listas de espera','Itxarote-zerrendak',['ges-demoras','ges-cirugia','ges-espera','ges-cardio','ges-cita']],['Plazos y notificaciones','Epeak eta jakinarazpenak',['ges-plazo','ges-fiestas','ges-meses','ges-aviso','ges-reg']],['Audiencia y recursos','Entzunaldia eta errekurtsoak',['ges-audiencia','ges-alzada','ges-reposicion','der-queja']],['Tramitación','Izapideak',['ges-dir','ges-plazo','ges-reg','ges-subsanar']],['Derechos','Eskubideak',['ges-sapu','ges-historia']]]
}
const sections=()=>({
 seguridad:[['tramites',tr('Trámites y guía','Izapideak eta gida')],['contacto',tr('Contacto y cita','Kontaktua eta hitzordua')],['subsidio',tr('Calcular subsidio','Kalkulatu subsidioa')]],
 zonas:[['territorios',tr('Territorios vascos','Euskal lurraldeak')],['ccaa',tr('Comunidades','Autonomia-erkidegoak')],['perfil',tr('Perfil y sector','Profila eta sektorea')]],
 calc:[['it',tr('Bajas médicas','Baja medikoak')],['local',tr('Plazos y festivos','Epeak eta jaiegunak')],['deadline',tr('Contar días','Egunak zenbatu')],['ort',label('ort')],['aid',tr('Copago 2026','Koordainketa 2026')]],
 dir:[['offices',tr('Inspección médica','Ikuskaritza medikoa')],['osakidetza','Osakidetza'],['stores',tr('Ortopedias conveniadas','Itunpeko ortopediak')]],
 catalog:[['ort',label('ort')],['far',tr('Visados','Bisatuak')],['pro',tr('Dietéticos','Dietetikoak')]]
})
function resetTool(o={}){
 if(page==='zonas'){zones=zoneState();if(!o.tab||o.tab==='territorios')zones.row='2'}
 if(page==='seguridad')ssCategory='alta'
 productFamily='';oskType='';oskOSI=''
 let opts=sections()[page]||[]
 tab=opts.find(t=>t[0]===o.tab)?.[0]||opts[0]?.[0]||''
 task=o.task||'';guideArea=o.guide||'';routeKey='';outcome='';product=o.product||'';numbers={};answers={};extraDays=[]
}
const tabnav=()=>'<div class="tabs">'+sections()[page].map(([k,v])=>btn('tab:'+k,v,k===tab?'sel':'','aria-pressed="'+(k===tab)+'"')).join('')+'</div>'
function toolAction(a,b){
 switch(a){
 case 'tab':if(tab===b)return;return go(page,{tab:b})
 case 'start':return ['it','far','ort','cen'].includes(b)?flowAction('path',b==='cen'?'centro':b):go('guide',{guide:b})
 case 'lane':guideArea=b;routeKey='';outcome='';render();break
 case 'branch':if(guideArea==='it'&&b==='0')return flowAction('path','it');routeKey=b;outcome='';render();break
 case 'outcome':outcome=b;render();break
 case 'task':return flowAction('caselist',b)
 case 'restart':checked[task]=[];render();break
 case 'calc':return go('calc',{tab:['it','ort'].includes(b)?b:'deadline'})
 case 'cat':return go('catalog',{tab:b})
 case 'product':case 'backcatalog':return catalogAction(a,b)
 case 'unflag':delete flags[b];storage.set('flags',flags);render();break
 case 'validate':
 case 'export':{
 const data=a==='validate'?[['ID','Área','Pregunta','Respuesta','Pasos','Advertencia','Galdera','Erantzuna','Urratsak','Oharra','Referencias / Erreferentziak','Fecha de consulta','Validación técnica','Revisión lingüística','Versión','Vigencia a contrastar','Límite de revisión','Unidad revisora','Observaciones sin datos personales'],...cards.map(c=>[c.id,areas[c.area][0],c.q,c.a,c.steps.join(' · '),c.warn,c.eu.q,c.eu.a,c.eu.steps.join(' · '),c.eu.warn,c.refs.map(([i,t,h])=>src[i].title+' · '+t+' '+ext(i,h)).join(' | '),reviewed(c).split('/').reverse().join('-'),'Pendiente','Pendiente',String(edition(c)),versionFor(c),calendarLimit(c),'Sin asignar',''])]:[['ID','Ficha / Fitxa','Motivo / Arrazoia','Fecha / Data','Enlaces / Estekak'],...Object.entries(flags).map(([k,v])=>[k,txt(byId[k]).q,tr(...reasons[v.reason]),v.date,byId[k].refs.map(([i,,h])=>ext(i,h)).join(' ')])]
 const el=document.createElement('a');el.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(c=>c.map(x=>'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));el.download=a==='validate'?'IkusMed-validacion.csv':'IkusMed-revisiones.csv';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),5000);break}
 case 'addday':if($('#holiday').value&&Number.isFinite(dateVal($('#holiday').value))&&!extraDays.includes($('#holiday').value)){extraDays.push($('#holiday').value);numbers.verified=false;render()}break
 case 'rmday':numbers.verified=false;extraDays=extraDays.filter(d=>d!==b);render();break
 case 'resetAid':answers={};render();break
 case 'wipe':if(confirm(tr('¿Borrar guardadas, preferencias del puesto, tareas de revisión y comprobaciones de este navegador?','Nabigatzaile honetako fitxa gordeak, lan-ikuspegiaren hobespenak, berrikuspenak eta egiaztapenak ezabatu?'))){checked={};saved=[];flags={};recents=[];deskWipe();cn='';statusMap={};statusLog=[];storage.set('history',[]);storage.set('control',{});storage.set('saved',[]);storage.set('flags',{});render();toast(tr('Datos locales borrados','Datu lokalak ezabatuta'))}break
 }
}
function toolChange(el){
 if(itContextChange(el))return
 const {id,value}=el
 if(page==='dir'&&tab==='osakidetza'&&['oskType','oskOSI'].includes(id)){if(id==='oskType')oskType=value;else oskOSI=value;limit=20;updateTool();return}
 if(id==='duration'){if(numbers.duration!==value)delete numbers.demo;numbers.duration=value;if(['','tiny'].includes(value))delete numbers.last;render();$('#duration').focus({preventScroll:true});return}
 if(['period','channel','homeTown','officeTown'].includes(id)){
  if(id==='period')delete numbers.amount
  numbers[id]=value
  render()
  $('#'+id).focus({preventScroll:true})
  return
 }
 if(id==='listarea'){guideArea=value;task='';currentCase='';flow=null;confirmList='';render()}
 if(id==='listid'){task=value;confirmList=checked[task]?.length?task:'';flow=null;currentCase=task;calcMemo={};render()}
 if(id==='prod'){product=value;history.replaceState(null,'','#calc/ort/'+value.replace(' ',''));render()}
 if(id==='unit'){numbers.verified=false;numbers.unit=value;render()}
 if(id==='verified'){numbers.verified=el.checked;updateTool()}
 if(el.dataset.num){numbers[id]=value;updateTool()}
 if(el.dataset.ans){answers[id]=value;render()}
 if(el.dataset.chk){let set=new Set(checked[task]);if(el.checked)set.add(+el.dataset.chk);else set.delete(+el.dataset.chk);checked[task]=[...set];$('#progress').innerHTML=progress()}
}
function updateTool(){
 if(page==='calc'&&tab==='it'){
  for(const id of ['start','asOf','last']){
   const caption=$('#date-'+id)
   if(caption)caption.textContent=writtenDate(numbers[id]??(id==='asOf'?todayES():''))
  }
  if($('#last')?.validity?.badInput){
   $('#out').innerHTML=info(tr('Completa la fecha del último parte o borra el campo.','Osatu azken agiriaren data edo garbitu eremua.'),true)
   return
  }
 }
 if(page==='dir')$('#out').innerHTML=directory()
 if(page==='catalog')$('#out').innerHTML=catalog()
 if(page==='calc'&&tab!=='aid')$('#out').innerHTML=tab==='local'?localResult():calcResult()
}
function toolView(){
 switch(page){
 case 'tools':return '<div class="toolgrid">'+toolsPanel()+'</div>'+heading(tr('Accesos directos','Lasterbideak'))+'<div class="actions">'+btn('go:aid',tr('Comprobar copago 2026','Egiaztatu 2026ko koordainketa'),'mini')+['it6','far-cima','far-bif','rei4','cen4'].map(id=>sourceBtn(id)).join('')+'</div>'
 case 'guide':return flow?flowView():quickPaths()+guide()
 case 'live':return connectionPage()
 case 'dir':return tabnav()+(tab==='osakidetza'?oskControls()+'<div id="out" aria-live="polite">'+directory()+'</div>':'<div class="actions">'+ssJump('contacto',tr('Seguridad Social y cita','Gizarte Segurantza eta hitzordua'))+jump('colegiados','colegiados')+'</div>'+'<div class="controls">'+input('filter',tab==='offices'?tr('Servicio, municipio o teléfono público','Zerbitzua, udalerria edo telefono publikoa'):tr('Establecimiento o municipio','Establezimendua edo udalerria'),filter)+(tab==='offices'?dirControls():select('territory',[['',tr('Todos los territorios','Lurralde guztiak')],['Araba','Araba / Álava'],['Bizkaia','Bizkaia'],['Gipuzkoa','Gipuzkoa']],kind))+'</div><div id="out">'+directory()+'</div>')
 case 'catalog':return tabnav()+(catalogItem?catalogEntry():catalogHeader()+'<div id="out">'+catalog()+'</div>')
 case 'calc':return tabnav()+(tab==='local'?localCalendar():tab==='aid'?aid():calculator())
 case 'aid':return aid()
 case 'lists':return checklist()
 case 'review':return reviews()
 case 'help':return help()
 }
}
function guide(){
 let group=routes[guideArea],selected=group?.[routeKey],ids=selected?.[2],choices=(items,a)=>'<div class="choices">'+items.map(([k,t])=>btn(a+':'+k,(a==='lane'?badge(k,18):'')+esc(t),'mini')).join('')+'</div>'
 let h='<div class="actions extras">'+btn('lane:',tr('Todas las áreas','Arlo guztiak'),'mini')+(group?btn('lane:'+guideArea,label(guideArea),'mini'):'')+(selected?btn('branch:'+routeKey,tr(...selected),'mini'):'')+'</div>'
 if(!group)return heading(tr('¿En qué área trabajas?','Zein arlotan ari zara?'))+choices(Object.keys(areas).map(k=>[k,label(k)]),'lane')
 if(!selected)return h+heading(tr('¿Qué gestión necesitas?','Zein izapide behar duzu?'))+choices(group.map((v,i)=>[i,tr(...v)]),'branch')
 const path={it1:'recaida',far0:'far',ort0:'ort',ort1:'ort',cen0:'centro',rei1:'via'}[guideArea+routeKey]
 if(path)h+=btn('path:'+path,icon('guide',18)+tr('Aclarar el supuesto','Argitu kasua'),'primary more')
 return h+heading(tr('Selecciona tu duda','Hautatu zure zalantza'))+rows(ids.map(id=>byId[id]))+(guideArea==='ayu'&&routeKey==='0'?btn('go:aid',tr('Revisar requisitos','Berrikusi baldintzak'),'primary more'):'')
}
const office=([town,osi,address,phone,mail])=>`<div class="box office"><div><strong>${esc(town)}</strong><small>${esc(osi)} · ${esc(address)}</small></div><div>${phone.split(' / ').map(t=>'<a href="tel:+34'+t.replaceAll(' ','')+'">'+icon('tel',16)+t+'</a>').join(' · ')}${mail?'<small>'+mail+'@euskadi.eus</small>':''}</div></div>`
const storeRow=o=>'<div class="box office"><div><strong>'+esc(o.name||o.listing)+'</strong><small>'+esc([o.address,o.zip,o.town,o.region].filter(Boolean).join(' · '))+'</small></div><b>'+esc(o.category)+'</b></div>'
function directory(){
 if(tab==='offices')return phones()
 if(tab==='osakidetza')return oskDirectory()
 if(sensitive(filter))return block()
 const q=norm(filter).replace(/\brenteria\b/g,'errenteria').replace('guipuzcoa','gipuzkoa').replace('alava','araba').replace('vizcaya','bizkaia')
 const list=stores.filter(x=>(!kind||x.region===kind)&&q.split(' ').every(w=>norm([x.town,x.name,x.address,x.listing,x.zip,x.category,x.region].join(' ')).includes(w)))
 return heading((kind||'Euskadi')+' · '+list.length,quickCard('ort-convenio',tr('Categorías','Kategoriak')))+
 '<p class="meta">'+tr('Listado del 09/12/2026. Confirma la vigencia del convenio y la categoría autorizada.','2026/12/09ko zerrenda. Egiaztatu hitzarmenaren indarraldia eta baimendutako kategoria.')+'</p>'+
 (list.length?list.slice(0,limit).map(storeRow).join('')+more(list.length):noResult())+
 originals(Object.keys(storeSources).map(id=>link(ext(id),esc(storeSources[id]||'Euskadi')+' · PDF ↗','mini')).join(''))
}
const cur=v=>v==null?tr('Sin precisar','Zehaztu gabe'):new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(v)
const pname=v=>eu?v.eu:v.name
const prodrow=v=>productLine(v)
function catalog(){
 if(sensitive(filter))return block()
 if(tab==='ort')return ortCatalog()
 return indexedCatalog()
}
const num=(id,t,type='date',defaultValue='',attrs='')=>`<label class="field"><span>${t}</span><input id="${id}" data-num="1" type="${type}" value="${esc(numbers[id]??defaultValue)}" ${attrs}></label>`
const fmt=n=>eu?keyDate(n).replaceAll('-','/'):new Intl.DateTimeFormat('es-ES',{timeZone:'UTC',day:'2-digit',month:'short',year:'numeric'}).format(n)
const dataRow=(t,v)=>'<div class="value"><span>'+esc(t)+'</span><b>'+esc(v)+'</b></div>'
const cardsBar=ids=>'<div class="actions extras">'+ids.map(id=>btn('open:'+id,esc(txt(byId[id]).q),'mini')).join('')+'</div>'
function calculator(){
 let f='',bottom=''
 if(tab==='it')return sickPage()
 if(tab==='deadline'){
 f=num('start',currentCase==='it-mutua'?tr('Recepción de la propuesta','Proposamenaren harrera'):tr('Notificación o hecho inicial','Jakinarazpena edo hasiera'))+num('days',tr('Número de días','Egun kopurua'),'number',5,'min="1" max="365"')+select('unit',[['gv',tr('Hábiles · Sede electrónica de Euskadi 2026–2027','Baliodunak · Euskadiko egoitza elektronikoa 2026–2027')],['custom',tr('Hábiles · Calendario manual','Baliodunak · Eskuzko egutegia')],['days',tr('Naturales · Sin prórroga','Naturalak · Luzapenik gabe')]],numbers.unit||'gv',tr('Cómputo desde el día siguiente','Hurrengo egunetik zenbatuta'))
 if(counts[currentCase])f=f.replace('id="days"','id="days" readonly').replace('<select id="unit"','<select disabled id="unit"')
 if(numbers.unit==='custom')f+='<div class="full actions"><label class="field">'+tr('Añadir festivo','Gehitu jaieguna')+'<input id="holiday" type="date"></label>'+btn('addday',tr('Añadir','Gehitu'),'mini')+extraDays.map(d=>btn('rmday:'+d,d+icon('x',15),'mini')).join('')+'</div>'
 if(numbers.unit==='custom')f+='<label class="verifyCalendar full"><input type="checkbox" id="verified" '+(numbers.verified?'checked':'')+'>'+tr('He contrastado los festivos aplicables a este trámite y añadido los que correspondan.','Izapideari dagozkion jaiegunak egiaztatu eta behar direnak gehitu ditut.')+'</label>'
 if(counts[currentCase])f+='<div class="full actions">'+btn('go:calc',tr('Abrir calculadora independiente','Ireki kalkulagailu independentea'),'textbtn')+'</div>'
 bottom=info(numbers.unit==='custom'?tr('Solo se excluyen sábados, domingos y los festivos que añadas. Incluye todos los festivos de la sede y del lugar de residencia que procedan.','Larunbatak, igandeak eta gehitutako jaiegunak soilik kentzen dira. Gehitu egoitzari eta bizilekuari dagozkien jaiegunak.'):numbers.unit==='days'?tr('Suma aritmética. No ajusta el último día inhábil. Comprueba el régimen específico y la posible prórroga.','Batuketa aritmetikoa. Ez du azken egun baliogabea egokitzen. Egiaztatu araubidea eta luzapena.'):tr('Sede electrónica del Gobierno Vasco · 2026–2027, incluidos festivos de Vitoria-Gasteiz. No aplicar automáticamente a la Seguridad Social ni a plazos judiciales.','Eusko Jaurlaritzaren egoitza elektronikoaren 2026–2027ko egutegia soilik, Gasteizko jaiegunak barne. Ez aplikatu automatikoki Gizarte Segurantzari edo epe judizialei.'),true)+'<div class="actions">'+sourceBtn('proc','Ley 39/2015 · Arts. 30–31','#a30')+sourceBtn('cal')+'</div>'+cardsBar(['ges-plazo','ges-reg'])
 }else{
 f='<div class="full">'+select('prod',[['',tr('Selecciona un tipo de producto','Hautatu produktu mota')],...products.map(p=>[p.code,p.code+' · '+pname(p)])],product,tr('Código y producto · Euskadi y SNS','Kodea eta produktua · Euskadi eta OSN'))+'</div>'+num('start',tr('Fecha de entrega (opcional)','Emate-data (aukerakoa)'))
 bottom=info(tr('La vida media no fija por sí sola el derecho a renovar. Contrasta el plazo vasco, la justificación clínica, las exenciones y la oferta vigente. El importe máximo incluye IVA del 10 %.','Batez besteko iraupenak ez du berritzeko eskubidea zehazten. Egiaztatu Euskadiko epea, justifikazioa, salbuespenak eta eskaintza. Gehieneko zenbatekoak % 10eko BEZa barne du.'),true)+sourceBtn('ort1','RD 1030/2006 · Anexo VI','#anvi')+cardsBar(['ort-renovar','ort-oferta','ort-aportacion'])
 }
 return '<div class="box pad"><div class="form">'+f+'</div><div id="out" aria-live="polite">'+calcResult()+'</div>'+bottom+'</div>'
}
function calcResult(){
 if(tab==='it')return sickResult()
 let start=dateVal(numbers.start)
 if(tab==='ort'){
 let v=products.find(p=>p.code===product);if(!v)return ''
 return productDetail(v,start)
 }
 if(!Number.isFinite(start))return info(tr('Introduce una fecha para ver el cálculo.','Sartu data kalkulua ikusteko.'))
 const count=+(numbers.days??5)
 if(!Number.isInteger(count)||count<1||count>365)return info(tr('Introduce un número entero de días entre 1 y 365.','Sartu 1 eta 365 arteko egun kopuru osoa.'),true)
 if(currentCase.startsWith('it-')&&(!numbers.unit||numbers.unit==='gv'))return info(tr('El calendario de la sede de Euskadi no determina los plazos del INSS. Usa el régimen aplicable y verifica sus festivos.','Euskadiko egoitzaren egutegiak ez ditu INSSren epeak zehazten. Egiaztatu araubidea eta jaiegunak.'),true)
 if(numbers.unit==='custom'&&!numbers.verified)return info(tr('Falta confirmar los festivos. El calendario manual solo excluye fines de semana y las fechas añadidas.','Jaiegunak baieztatu behar dira. Eskuzko egutegiak asteburuak eta gehitutako datak soilik kentzen ditu.'),true)
 let result=deadline(start,+(numbers.days??5),numbers.unit||'gv',extraDays)
 return result===null?info(tr('El plazo sale del calendario de la sede electrónica del Gobierno Vasco (2026–2027). No se calcula el vencimiento.','Epea Eusko Jaurlaritzaren egoitzako 2026–2027ko egutegitik kanpo dago.'),true):'<div class="results">'+dataRow(tr('Primer día contado','Zenbatutako lehen eguna'),fmt(deadline(start,1,numbers.unit||'gv',extraDays)))+dataRow(tr('Fecha orientativa','Gutxi gorabeherako data'),fmt(result))+(numbers.unit==='days'?'':dataRow(tr('Festivos excluidos','Baztertutako jaiegunak'),(numbers.unit==='custom'?extraDays:holidays).filter(d=>dateVal(d)>start&&dateVal(d)<=result).map(d=>fmt(dateVal(d))).join(' · ')||'—'))+'</div>'
}
function aid(){
 const opts=(id,t,choices)=>select(id,[['',tr('Por comprobar','Egiaztatzeko')],...choices.map(([v,s,b])=>[v,tr(s,b)])],answers[id]||'',t)
 const {group,cost,scope,low,channel}=answers
 const threshold=['pension','paro','mutual'].includes(group)
 const items=[
 opts('group',tr('Situación de la persona titular','Titularraren egoera'),[
 ['pension','Pensión de la Seguridad Social y TIS vasca','Gizarte Segurantzako pentsioa eta EAEko OTIa'],['paro','Desempleo legal y TIS vasca','Legezko langabezia eta EAEko OTIa'],['rgi','RGI complementaria del trabajo y TIS vasca','Laneko diru-sarreren osagarri den DSBE eta EAEko OTIa'],['foreign','Supuesto de extranjería acreditado de la base 2.1.e','2.1.e oinarriko atzerritartasun-egoera egiaztatua'],['mutual','Clases pasivas de mutualidad, SNS y padrón en Euskadi','Mutualitateko klase pasiboak, OSN eta EAEko errolda'],['other','Otro supuesto','Beste kasu bat']]),
 opts('cost',tr('Periodo y tipo de gasto','Gastuaren aldia eta mota'),[['dec','Diciembre de 2025 · Farmacia y accesorios','2025eko abendua · Farmazia eta osagarriak'],['year','Ene–nov de 2026 · Incluidos dietéticos','2026ko urtarrila–azaroa · Dietetikoak barne'],['other','Otros gastos o fechas','Beste gastu edo datak']]),
 opts('scope',tr('¿Prescripción del sistema vasco y financiación pública?','EAEko sistemaren preskripzioa eta finantzaketa publikoa?'),[['yes','Sí, ambas','Bai, biak'],['no','No','Ez']]),
 threshold?opts('low',tr('¿Renta inferior a 18.000 € acreditada?','18.000 €-tik beherako errenta egiaztatuta?'),[['yes','Sí','Bai'],['no','No alcanza el requisito','Ez du baldintza betetzen']]):'',
 opts('channel',tr('Comprobación del gasto','Gastuaren egiaztapena'),[['in','Verificable en el sistema vasco','EAEko sisteman egiaztagarria'],['out','Fuera del sistema vasco, dentro del SNS','EAEko sistematik kanpo, OSNren barruan']])]
 const missing=!group||!cost||!scope||threshold&&!low||!channel,other=group==='other'||cost==='other'||scope==='no'||threshold&&low==='no',ordinary=group==='mutual'||channel==='out'
 let id=other?'ayu-colectivos':group==='mutual'?'ayu-mutuas':ordinary?'ayu-ordinaria':'ayu-simplificada'
 return info(tr('Convocatoria de adherencia 2026 cerrada el 10/12/2026. Solo para revisar expedientes ya presentados. No determina el derecho ni la cuantía.','2026ko atxikimendu-deialdia 2026/12/10ean itxi zen. Aurkeztutako espedienteak berrikusteko soilik. Ez du eskubidea edo zenbatekoa zehazten.'),true)+
 '<div class="box pad"><p>'+tr('Si es beneficiario, confirma el vínculo y las condiciones de la persona titular según la base 2. Comprueba el garante de la TIS y las exclusiones.','Onuraduna bada, egiaztatu lotura eta titularraren baldintzak 2. oinarriaren arabera. Egiaztatu OTIaren bermatzailea eta salbuespenak.')+'</p><div class="form">'+items.join('')+'</div>'+
 (threshold?info(txt(byId['ayu-renta']).a):'')+
 info(other?tr('La selección no acredita los requisitos. Revisa las bases 2, 3 y 5 y las posibles situaciones de persona beneficiaria.','Hautaketak ez ditu baldintzak egiaztatzen. Berrikusi 2., 3. eta 5. oinarriak eta onuradunen egoerak.'):missing?tr('Completa los campos pendientes para orientar la revisión.','Bete falta diren eremuak berrikuspena bideratzeko.'):tr('Vía a contrastar. ','Egiaztatu beharreko bidea. ')+txt(byId[id]).a,other)+
 '<div class="actions">'+btn('resetAid',tr('Reiniciar','Berrabiarazi'),'mini')+btn('task:'+id,label('lists'),'mini')+sourceBtn('ayu1')+'</div>'+cardsBar([id,'ayu-adherencia','ayu-renta','ayu-compatibilidad'])+'</div>'
}
function checks(){
 let v=txt(byId[task])
 return [...v.steps,tr('Revisar esta cautela. ','Egiaztatu ohar hau. ')+v.warn,tr('Contrastar la versión aplicable de las fuentes y el criterio de la unidad responsable.','Egiaztatu iturrien bertsio aplikagarria eta unitate arduradunaren irizpidea.')]
}
function progress(){
 const n=checks().length,j=checked[task]?.length||0
 return '<b>'+j+' / '+n+' · '+(n>j?(n-j)+tr(' pendientes de revisar',' berrikusteko'):tr('Revisión de la lista completada','Zerrenda berrikusita'))+'</b><progress value="'+j+'" max="'+n+'"></progress>'
}
function checklist(){
 if(task&&confirmList===task)return '<div class="box pad"><h2>'+esc(txt(byId[task]).q)+'</h2>'+info(tr('Hay una comprobación anterior en esta sesión. Elige si quieres conservarla o comenzar otra vacía.','Saio honetan aurreko egiaztapen bat dago. Aukeratu jarraitu edo beste bat hutsik hasi.'))+'<div class="actions">'+btn('newcheck',tr('Nueva comprobación','Egiaztapen berria'),'primary')+btn('resumecheck',tr('Retomar','Jarraitu')+' · '+checked[task].length+'/'+checks().length,'mini')+'</div></div>'
 let list=cards.filter(c=>!guideArea||c.area===guideArea)
 return '<div class="box pad"><div class="form">'+select('listarea',[['',tr('Todas las áreas','Arlo guztiak')],...Object.keys(areas).map(k=>[k,label(k)])],guideArea,tr('Área','Arloa'))+'<div class="full">'+select('listid',[['',tr('Elige el procedimiento','Hautatu prozedura')],...list.map(c=>[c.id,txt(c).q])],task,tr('Consulta','Kontsulta'))+'</div></div>'+
 (!task?heading(tr('Listas habituales','Ohiko zerrendak'))+'<div class="choices">'+['it-mutua','far-visado','ort-ec','rei-documentos','seg-solicitud','cen-evaluacion'].map(k=>btn('task:'+k,badge(byId[k].area)+esc(txt(byId[k]).q),'mini')).join('')+'</div>':
 statusTag(byId[task])+'<h2 class="printonly">'+esc(txt(byId[task]).q)+'</h2><div id="progress">'+progress()+'</div><div class="checklist">'+checks().map((t,i)=>'<label><input type="checkbox" data-chk="'+i+'" '+(checked[task]?.includes(i)?'checked':'')+'><span>'+esc(t)+'</span></label>').join('')+'</div>'+
 info(tr('Marca cada paso después de revisarlo. El progreso se conserva hasta recargar la página. Reinicia la lista para cada supuesto.','Markatu urratsak berrikusi ondoren. Orria berriz kargatu arte gordeko da. Berrabiarazi zerrenda kasu bakoitzerako.'))+
 '<div class="actions noprint">'+btn('open:'+task,tr('Ver ficha y fuentes','Ikusi fitxa eta iturriak'),'primary')+btn('restart',tr('Nueva comprobación','Egiaztapen berria'),'mini')+btn('print',icon('print',17)+tr('Imprimir','Inprimatu'),'mini')+'</div>')+'</div>'
}
function monitors(){
 return heading(tr('Control de vigencia','Indarraldiaren kontrola'))+
 '<p class="meta">'+tr('La fecha indica cuándo se consultó el conjunto. Los enlaces abren las publicaciones actuales para cotejo manual. Ningún cambio actualiza una ficha por sí solo.','Datak bilduma noiz kontsultatu zen adierazten du. Estekek uneko argitalpenak irekitzen dituzte eskuz alderatzeko. Fitxak ez dira automatikoki eguneratzen.')+'</p>'+
 '<div class="box watches">'+[
 [tr('Farmacia y dietética · Revisar cada mes','Farmazia eta dietetika · Hilero berrikusi'),['far-gv','far-bif','nom']],
 [tr('Normativa y cartera · Revisar al publicar cambios','Araudia eta zerbitzuak · Aldaketak argitaratzean berrikusi'),['boe','bopv','norm','ort6']],
 [tr('Ayudas y calendarios · Revisar cada convocatoria y año','Laguntzak eta egutegiak · Deialdi eta urte bakoitzean berrikusi'),['ayu2','cal']],
 [tr('Centros y directorios · Confirmar antes de derivar','Zentroak eta direktorioak · Bideratu aurretik egiaztatu'),['dir','reg','cen4']]
 ].map(([t,ks])=>'<div class="watch"><b>'+t+'</b><div class="actions">'+ks.map(k=>sourceBtn(k,shortSource(k))).join('')+'</div></div>').join('')+'</div>'
}
function reviews(){
 const list=Object.keys(flags),due=cards.filter(c=>today()>calendarLimit(c)||checksFor(c).some(k=>statusMap[k]?.changed))
 return info(tr('Las tareas quedan en este navegador. Exporta el listado para trasladarlo a quien corresponda por el canal autorizado. Cerrar una tarea no modifica ni valida la ficha.','Zereginak nabigatzaile honetan gordetzen dira. Esportatu zerrenda eta helarazi arduradunari baimendutako bidea erabiliz. Zeregina ixteak ez du fitxa aldatzen edo balioztatzen.'))+
 heading(tr('Avisos de vigencia','Indarraldi-oharrak')+' · '+due.length,btn('go:live',tr('Comprobar fuentes','Egiaztatu iturriak'),'mini'))+'<div class="actions">'+btn('nw:start',tr('Panel de novedades y cambios','Berrikuntza eta aldaketen panela'),'mini')+'</div>'+
 (due.length?'<details><summary>'+tr('Ver fichas con cambios detectados o revisión vencida','Aldaketak edo berrikuspen-epea amaituta dituzten fitxak')+'</summary>'+rows(due)+'</details>':info(tr('Sin avisos registrados. Comprueba las fuentes para detectar cambios.','Ez dago oharrik. Egiaztatu iturriak aldaketak antzemateko.')))+
 heading(tr('Tareas pendientes','Egiteke daudenak')+' · '+list.length,list.length?btn('export',tr('Exportar CSV','Esportatu CSV'),'mini'):'')+
 (list.length?list.map(k=>'<div class="box review">'+row(byId[k])+'<div class="section"><span>'+tr(...reasons[flags[k].reason])+' · '+flags[k].date+'</span>'+btn('unflag:'+k,tr('Cerrar tarea','Itxi zeregina'),'mini')+'</div></div>').join(''):info(tr('Puedes señalar una respuesta incompleta desde el final de cada ficha.','Fitxa bakoitzaren amaieran jakinarazi dezakezu erantzuna osatu gabe dagoela.')))+
 heading(tr('Criterios para contrastar','Egiaztatzeko irizpideak'))+rows(['it-silencio','far-ozempic','ort-oferta','ayu-adherencia'].map(id=>byId[id]))+heading(tr('Validación del piloto','Probaren balioztapena'))+
 '<div class="box pad"><p>'+tr('Descarga todas las fichas y sus referencias en castellano y euskera para revisar el contenido técnico y la traducción por separado. El archivo incluye campos para la unidad revisora y sus observaciones.','Deskargatu fitxa guztiak eta haien erreferentziak gaztelaniaz eta euskaraz, edukia eta itzulpena bereizita berrikusteko. Fitxategiak unitatearen eta oharren eremuak ditu.')+'</p><div class="actions extras">'+btn('validate',tr('Descargar fichas para validar','Deskargatu fitxak balioztatzeko')+' · CSV','mini')+'</div></div>'+monitors()
}
function help(){
 return `<div class="box pad prose"><h2>${tr('Consultor de inspección de Gipuzkoa','Gipuzkoako ikuskaritza-tresna')}</h2><p>${tr('IkusMed es un piloto privado e independiente. Usa búsqueda local y reglas fijas, sin IA generativa. Las fichas y la traducción al euskera están pendientes de revisión profesional. No emite decisiones ni representa al Departamento de Salud.','IkusMed proba pribatu eta independentea da. Bilaketa lokala eta arau finkoak erabiltzen ditu, AA sortzailerik gabe. Fitxak eta euskarazko itzulpena profesionalek berrikusteko daude. Ez du erabakirik hartzen eta ez da Osasun Sailaren ordezkaria.')}</p>
 ${plainWords()}
 <h2>${tr('Cómo buscar','Nola bilatu')}</h2><p>${tr('Usa Ctrl + K para enfocar el buscador. Busca por materia, trámite o código. Por ejemplo, «propuesta de alta de mutua», «semaglutida», «503425» o «SRM 040A». Abre la ficha y pulsa en cada fuente para contrastar su alcance.','Erabili Ctrl + K bilatzailera joateko. Bilatu gaia, izapidea edo kodea. Adibidez, «mutuaren alta-proposamena», «semaglutida», «503425» edo «SRM 040A». Ireki fitxa eta sakatu iturriak egiaztatzeko.')}</p>
 <h2>${tr('Cobertura y vigencia','Estaldura eta indarraldia')}</h2><p>${tr('Selección de','Hautaketa ·')} ${cards.length} ${tr('fichas y','fitxa eta')} ${sources.length} ${tr('fuentes públicas, consultadas el 17, 18 y 27/12/2026. Sin actualización automática ni acceso a protocolos internos. Datos oficiales permite contrastar códigos en CIMA y BIFIMED y revisar cambios del BOE y de Euskadi. La selección de ortoprótesis es parcial. Verifica siempre la versión vigente y deriva cualquier discrepancia.','iturri publiko, 2026/12/17an, 18an eta 27an kontsultatuta. Ez dago eguneratze automatikorik edo barne-protokoloetarako sarbiderik. Datu ofizialetan CIMAko eta BIFIMEDeko kodeak eta BOEko eta Euskadiko aldaketak egiazta daitezke. Ortoprotesien hautaketa partziala da. Egiaztatu indarreko bertsioa eta bideratu desadostasunak.')}</p>
 <h2>${tr('Privacidad','Pribatutasuna')}</h2><p>${tr('Usa únicamente supuestos generales. No pegues informes ni datos de pacientes. El filtro detecta algunos identificadores, pero no anonimiza textos. La búsqueda libre y los cálculos se procesan en la página. Solo al pedir una lectura se consulta el código de producto, principio activo seleccionado o identificador documental con el servicio oficial a través del servidor. Se conserva localmente el historial de versiones de fuentes. Los marcadores, el idioma y las tareas se guardan en este navegador. Las fichas abiertas pueden aparecer en el historial del navegador. Los sitios externos tienen sus propias condiciones.','Erabili kasu orokorrak soilik. Ez itsatsi txostenik edo pazienteen daturik. Iragazkiak identifikatzaile batzuk antzematen ditu, baina ez du testua anonimizatzen. Bilaketa librea eta kalkuluak orrian egiten dira. Eskatuta soilik, zerbitzariak produktuaren edo agiriaren kodea kontsultatzen du iturri ofizialean. Iturrien bertsioak nabigatzailean gordetzen dira. Laster-markak, hizkuntza eta zereginak nabigatzailean gordetzen dira. Irekitako fitxak nabigatzailearen historian ager daitezke. Kanpoko guneek baldintza propioak dituzte.')}</p>
 <div class="actions">${btn('go:dir',label('dir'),'mini')}${btn('go:review',label('review'),'mini')}${btn('wipe',tr('Borrar datos locales','Ezabatu datu lokalak'),'mini')}</div></div>`
}
