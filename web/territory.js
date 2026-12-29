'use strict'
// Public service directory. Only an exact public number can bypass the personal-data filter.
const isVA=c=>c.id==='ayu-voluntades'||c.id.startsWith('dva-')
const edition=c=>c.edition||2
const reviewed=c=>edition(c)===4?'27/12/2026':edition(c)===3?'18/12/2026':'17/12/2026'
const official=()=>link(ext(eu?'insEU':'dir'),icon('book',17)+tr('Inspección médica · Euskadi.eus','Ikuskaritza medikoa · Euskadi.eus')+' ↗','official')
const jump=(k,i,t)=>btn('go:'+k,icon(i,17)+(t||label(k)),'mini')
const toOrth=()=>btn('cat:ort',icon('ort',18)+tr('Catálogo ortoprotésico','Ortoprotesien katalogoa'),'mini')
const cexsilLink=()=>link('https://cexsilweb.portal.ss/cexsil.html?ClientDebugLevel=1&USUARIO=REINICIAR','CEXSIL · '+tr('Red interna','Barne-sarea')+' ↗','mini')
const strip=()=>'<div class="territory noprint">'+official()+jump('dir','tel')+toOrth()+jump('conciertos','book')+jump('dva','file')+cexsilLink()+'</div>'
const links=ks=>'<div class="actions">'+ks.map(k=>Array.isArray(k)?sourceBtn(...k):sourceBtn(k)).join('')+'</div>'
const quickCard=(id,title)=>btn('open:'+id,esc(title||txt(byId[id]).q),'mini')
const contactTypes={
 ss:['Seguridad Social','Gizarte Segurantza','seguridad social estatales prestazioak'],
 ort:['Ortoprótesis','Ortoprotesiak','ortopedia ortoprotésica ortoprotesis protesis visado material'],
 rei:['Autorizaciones y reintegros','Baimenak eta itzulketak','autorizacion previa reintegros gastos desplazamientos asistencia sanitaria prestaciones reintegro derivaciones viajes'],
 auth:['Autorización previa','Aurretiko baimena','autorizaciones asistencia previa'],
 refund:['Reintegro de gastos','Gastuak itzultzea','reintegros desplazamientos'],
 va:['Voluntades anticipadas · Cita','Aurretiazko borondateak · Hitzordua','dva registro voluntades testamento vital instrucciones previas'],
 office:['Inspección médica','Ikuskaritza medikoa','baja laboral it permanente incapacidad visado farmaceutico medicamento tarjeta aparcamiento volante concertado'],
 main:['Delegación territorial','Lurralde ordezkaritza','centralita delegacion general'],
 reg:['Registro Vasco · DVA','Euskal Erregistroa · ABA','voluntades anticipadas registro erregistroa central correo postal']
}
const gip='Gipuzkoa',ara='Araba',biz='Bizkaia'
const addresses={[gip]:'Sancho el Sabio 35 · 20010 Donostia / San Sebastián',[ara]:'Olagibel 38 · 01004 Vitoria-Gasteiz',[biz]:'Alameda Rekalde 39 A · 48008 Bilbao'}
const emails={g:'asistenciasanitaria-g',a:'reintegrosaraba'}
const contacts=[
 [gip,'ort','943023020 943023028 943023029',emails.g],
 [gip,'rei','943023027 943023071',emails.g],
 [gip,'va','943023006',''],
 ...offices.map(([town,osi,address,phone,mail],i)=>[gip,i===7?'main':'office',phone.replaceAll(' ','').replace('/',' '),mail,address,town,i===7?'':osi]),
 [ara,'ort','945017124',emails.a],[ara,'refund','945017124',emails.a],[ara,'auth','945017111 945016662','asistenciasanitaria-A'],[ara,'va','945017148',''],
 [ara,'main','945017100','dtsaraba'],[ara,'office','945062222','','Motxotekale 6 · 01400','Laudio / Llodio'],
 [biz,'ort','944031500','ortoprotesis-bi'],[biz,'rei','944031500','imPrestacionesBizkaia'],[biz,'va','944031500','','Alameda Rekalde 39 · 48008 Bilbao'],
 [biz,'main','944032400','imedicaBilbao'],[biz,'office','946007720','imedicaEzkerraldea','Lurkizaga 6 · 48902','Barakaldo','Ezkerraldea'],
 [biz,'office','944032900','ImedicaUribe','Alango 30 · 48993','Getxo','Uribe'],
 ['Euskadi','reg','','registrodevoluntadesanticipadas-san','Donostia / San Sebastián 1 · 01010 Vitoria-Gasteiz'],
 ...ssPhoneData().map(([n,,,,keys])=>['INSS / TGSS','ss',n,'','','',keys])
].map(([region,type,tels,mail,address=addresses[region],town='',osi=''])=>({
 region,type,nums:tels.split(' ').filter(Boolean),mail:mail?mail+'@euskadi.eus':'',address,town,osi,
 search:norm([type==='ss'?'':region,...contactTypes[type],address,town,osi,mail?.startsWith('im')?mail:'',tels].join(' '))
}))
const telDigits=t=>t.trim().replace(/^(?:\+34|0034)/,'').replace(/[ .-]/g,'')
const publicTel=s=>/^([+0-9 .-]+)$/.test(s)&&(contacts.some(c=>c.nums.includes(telDigits(s.trim())))||oskPublicTel(s))
function matchContacts(s,region=''){
 const query=norm(s).replace(/\brenteria\b/g,'errenteria').replace('guipuzcoa','gipuzkoa').replace('alava','araba').replace('vizcaya','bizkaia')
 const words=query.replace(/voluntades anticipadas/g,'dva').split(' ').filter(w=>w.length>1&&!/^(del?|la|para|con|los|las|un|una|es|el|en|debo|al|telefono\w*|tel|telefonico|correo|electronico|contacto\w*|directorio|numero|direccion|oficina\w*|horario|llamar|donde|cual|que|bulego\w*|helbide\w*|inspeccion|medica|ikuskaritza|medikoa|busco|necesito)$/.test(w))
 const digits=telDigits(s.trim())
 const hits=contacts.filter(c=>(!region||region===c.region)&&(/^\d+$/.test(digits)?c.nums.some(n=>n.includes(digits)):words.every(w=>c.search.includes(w))))
 if(query&&/inspeccion|ikuskaritza|delegacion|centralita/.test(query)&&!words.some(w=>!['gipuzkoa','araba','bizkaia','euskadi'].includes(w)))hits.sort((a,b)=>Number(b.type==='main')-Number(a.type==='main'))
 return hits
}
function contactBox(c){
 if(c.type==='ss')return ssPhoneCard(c)
 const [es,eus]=contactTypes[c.type],t=tr(es,eus)
 const srcId=['va','reg'].includes(c.type)?'ayu6':'dir'
 return '<section class="contact box"><small>'+esc(c.region+(c.osi?' · '+c.osi:''))+'</small><h3>'+esc(c.town||t)+'</h3><div>'+esc(c.address)+'</div>'+
 (c.type==='va'?'<div>'+tr('Lunes a viernes · 9:00–14:00','Astelehenetik ostiralera · 9:00–14:00')+'</div>':'')+
 '<div class="tele">'+c.nums.map(n=>'<span><a href="tel:+34'+n+'">'+icon('tel',16)+n.replace(/(\d{3})(\d\d)(\d\d)(\d\d)/,'$1 $2 $3 $4')+'</a>'+ib('telcopy:'+n,'copy',tr('Copiar teléfono ','Kopiatu telefonoa ')+n,16)+'</span>').join('')+'</div>'+
 (c.mail?'<a class="mail" href="mailto:'+c.mail+'">'+c.mail+'</a>':'')+
 '<div class="contactfoot">'+link(ext(srcId),tr('Fuente oficial','Iturri ofiziala')+' ↗')+
 ({va:sourceBtn('va-cita',tr('Pedir cita','Hitzordua hartu')),ort:toOrth(),rei:jump('rei','rei',tr('Trámites','Izapideak'))}[c.type]||'')+'</div></section>'
}
const grid=cs=>'<div class="contactgrid">'+cs.map(contactBox).join('')+'</div>'
const dirControls=()=>select('territory',[['',tr('Todos los territorios','Lurralde guztiak')],[gip,gip],[ara,'Araba / Álava'],[biz,biz],['INSS / TGSS',label('seguridad')],['Euskadi',tr('Registro central','Erregistro nagusia')]],kind)
function phones(){
 if(sensitive(filter)&&!publicTel(filter))return block()
 const cs=matchContacts(filter,kind)
 return '<div class="actions">'+official()+sourceBtn('ayu6',tr('Contactos del Registro','Erregistroko kontaktuak'))+'</div>'+
 heading(cs.length+' '+tr('contactos','kontaktu'),filter||kind?btn('go:dir',tr('Quitar filtros','Kendu iragazkiak'),'textbtn'):'')+
 (cs.length?grid(cs.slice(0,limit))+more(cs.length):info(tr('Sin coincidencias. Prueba otro municipio, territorio o servicio.','Emaitzarik gabe. Saiatu beste udalerri, lurralde edo zerbitzu batekin.')))+
 info(tr('Contactos públicos de Euskadi consultados el 18/12/2026 y de la Seguridad Social el 29/12/2026. Confirma la oficina competente y el canal de entrega antes de enviar documentación. Evita datos de salud en el correo general.','Euskadiko kontaktuak 2026/12/18an eta Gizarte Segurantzakoak 2026/12/29an kontsultatu dira. Egiaztatu bulego eskuduna eta agiriak aurkezteko bidea. Ez bidali osasun daturik postontzi orokorrera.'))
}
const isPhoneQuery=s=>publicTel(s)||/\b(telefono\w*|tel|llamar|contacto\w*|direccion|correo|centralita|directorio|horario|bulego\w*|helbide\w*)\b/.test(norm(s))
function phoneResults(s){
 const cs=oskGlobalMatch(s).length&&!publicTel(s)?[]:matchContacts(s)
 return (cs.length?heading(label('dir'),btn('go:dir',tr('Todos los contactos','Kontaktu guztiak'),'textbtn'))+grid(cs.slice(0,3)):'')+oskResults(s)
}
const vaQuery=s=>/\b(dva|voluntades|testamento vital|instrucciones previas|aurretiazko borondate\w*)\b/.test(norm(s))
function vaPage(){
 return grid(contacts.filter(c=>c.type==='reg'||c.type==='va'&&c.region===gip))+
 heading(tr('Otorgamiento e inscripción','Agiria egitea eta inskribatzea'))+
 '<div class="actions">'+link(ext('va-cita'),tr('Pedir cita previa','Hartu hitzordua')+' ↗','primary')+sourceBtn('va-model',tr('Modelo orientativo · DOCX','Orientazio eredua · DOCX'))+sourceBtn('va-online',tr('Tramitación electrónica','Izapide elektronikoak'))+sourceBtn('ayu6',tr('Guía oficial','Gida ofiziala'))+'</div>'+
 info(tr('Puedes otorgar el documento ante el Registro, ante tres testigos válidos o ante notario. Al hacerlo ante el Registro, su personal tramita también la inscripción. Utiliza los servicios oficiales para identificarte y presentar documentos.','Agiria Erregistroaren, hiru lekuko egokiren edo notarioaren aurrean egin daiteke. Erregistroko langileak inskripzioa ere egiten du. Identifikatzeko eta agiriak aurkezteko erabili zerbitzu ofizialak.'))+
 heading(tr('Solicitudes y consulta ciudadana','Eskaerak eta herritarren kontsulta'))+links([['va-first',tr('Primera inscripción','Lehen inskripzioa')],['va-edit',tr('Modificar, sustituir o revocar','Aldatu, ordeztu edo ezeztatu')],['va-update',tr('Cambio de datos','Datuak aldatu')],['va-copy',tr('Pedir copia','Kopia eskatu')],['va-citizen',tr('Consultar DVA','Agiria kontsultatu')],['va-manual',tr('Manual de ciudadanía','Herritarrentzako eskuliburua')],['va-reflex',tr('Guía de reflexión','Hausnarketa gida')],['va-rnip','RNIP'],['va-carpeta',tr('Carpeta de Salud','Osasun Karpeta')]])+
 heading(tr('Acceso profesional','Profesionalentzako sarbidea'))+
 links([['va-prof',tr('Consulta asistencial','Arreta kontsulta')],['va-med',tr('Manual profesional','Eskuliburu profesionala')],['va-habil',tr('Solicitar habilitación','Gaikuntza eskatu')],['va-decreto',tr('Decreto 9/2024','9/2024 Dekretua')]])+
 info(tr('Acceso reservado a profesionales autorizados con finalidad asistencial. IkusMed no accede al Registro ni gestiona citas.','Baimendutako profesionalen arreta jarduerarako sarbidea. IkusMed ez da Erregistroan sartzen eta ez du hitzordurik kudeatzen.'))+
 heading(tr('Criterios y documentación','Irizpideak eta agiriak'))+rows(cards.filter(isVA))+controlLine('gv/dva')
}
function servicePage(){
 const groups=[
 [tr('Asistencia sanitaria y desplazamientos','Osasun laguntza eta joan-etorriak'),jump('rei','rei')+sourceBtn('rei2',tr('Autorización previa','Aurretiko baimena'))+sourceBtn('rei3',tr('Reintegro','Itzulketa'))+sourceBtn('rei4',tr('Solicitud de prestación','Prestazio eskaera'))+sourceBtn('rei5',tr('Directriz 1/2026','1/2026 Jarraibidea'))],
 [label('ort'),toOrth()+jump('ort','ort',tr('Criterios y visado','Irizpideak eta bisatua'))+btn('storetown:',tr('Establecimientos con convenio','Itunpeko establezimenduak'),'mini')],
 [tr('Incapacidad temporal y permanente','Aldi baterako ezintasuna eta ezintasun iraunkorra'),jump('it','it')+btn('calc:it',label('calc'),'mini')+jump('dir','tel')],
 [tr('Visado farmacéutico','Farmazia bisatua'),jump('far','far')+sourceBtn('pf',tr('Prestaciones farmacéuticas','Farmazia prestazioak'))+jump('live','live')],
 [tr('Tarjeta provisional de aparcamiento','Behin-behineko aparkatze txartela'),quickCard('ayu-tarjeta')+sourceBtn('ayu5',tr('Decreto 50/2016','50/2016 Dekretua'))],
 [label('dva'),jump('dva','file',tr('Guías y solicitudes','Gidak eta eskaerak'))+sourceBtn('va-cita',tr('Cita previa','Hitzordua'))],
 [tr('Volantes para centros concertados','Itunpeko zentroetarako bolanteak'),jump('conciertos','book')+quickCard('rei-concertado')+jump('dir','tel')],
 [tr('Normativa de referencia','Erreferentziazko araudia'),[['ley16','Ley 16/2003'],['ort1','RD 1030/2006'],['ort9','RD 1506/2012'],['ort2','D 9/1997'],['baremo','29/03/2007'],['ayu5','D 50/2016'],['ley40','Ley 40/2015'],['ort8','SCB/45/2019'],['snd44','SND/44/2022']].map(x=>sourceBtn(...x)).join('')],
 [tr('Delegaciones y oficinas','Ordezkaritzak eta bulegoak'),jump('dir','tel')]]
 return '<div class="actions">'+official()+cexsilLink()+'</div><div class="contactgrid services">'+groups.map(([t,h])=>'<section class="box contact"><h3>'+t+'</h3><div class="actions">'+h+'</div></section>').join('')+'</div>'
}
const pdfGroups={
 adapt:['Adaptación y equivalencias','Egokitzapena eta baliokidetzak',43],
 linf:['Linfedema y presoterapia','Linfedema eta presoterapia',2],
 mi:['Miembro inferior','Beheko gorputz-adarra',9],
 ms:['Miembro superior','Goiko gorputz-adarra',12]
}
const pdfName=k=>tr(...pdfGroups[k])
let productFamily='',catalogMemory=null
const idxProduct=v=>({...v,codePart:norm(v.code).replaceAll(' ',''),search:norm([v.name,v.eu,v.code,v.section,...v.family,v.make,...v.local.map(r=>r.old)].join(' '))})
function ortMatch(v,q,words){
 const token=q.replaceAll(' ','')
 if(!q)return false
 if(token.length>=3&&(token.includes(v.codePart)||v.codePart.startsWith(token)))return true
 if(/^\d{3,4}( \d{1,2})?$/.test(q))return v.local.some(r=>r.old.split(' / ').some(s=>norm(s)===q||s.split(/[.-]/).includes(q)))
 return words.length>0&&words.every(w=>v.search.includes(w))
}
const life=v=>v.months?v.months+tr(' meses',' hilabete'):tr('Sin plazo numérico','Zenbakizko eperik gabe')
const ceiling=v=>v.source!=='ort1'?tr('Reparación','Konponketa'):v.max==null?'SP':cur(v.max)
const productLine=v=>btn('product:'+v.code,icon('ort',22)+'<span>'+esc(v.code+' · '+pname(v))+'<small>'+esc(tr(...v.family))+' · '+(v.local.length?'Euskadi · '+[...new Set(v.local.map(r=>r.old).filter(Boolean))].join(' / '):'SNS')+'</small></span><b>'+ceiling(v)+'</b>','indexrow')
const tableNotes={
 1:['Control especial. Antes de dispensar, tramita el visado con el documento de prestación, el presupuesto y el soporte clínico requerido.', 'Kontrol berezia. Eman aurretik izapidetu bisatua prestazio agiriarekin, aurrekontuarekin eta eskatutako dokumentazio klinikoarekin.'],
 2:['Posible reutilización. Puede solicitarse la devolución al terminar el uso.','Berrerabil daiteke. Erabilera amaitzean itzultzeko eska daiteke.'],
 3:['Verifica qué especialista corresponde al producto entre Traumatología y Cirugía Ortopédica, Neurología, Neurocirugía y Rehabilitación.','Egiaztatu dagokion espezialitatea Traumatologia eta Kirurgia Ortopedikoa, Neurologia, Neurokirurgia eta Errehabilitazioaren artean.'],
 5:['Comprueba el visado y todos los requisitos del protocolo o del informe de prescripción específico.','Egiaztatu bisatua eta protokoloaren edo preskripzio txostenaren baldintza guztiak.'],
 6:['La especialidad prescriptora depende del proceso de origen. Comprueba la lista de la nota 6.','Jatorrizko prozesuak zehazten du espezialitatea. Begiratu 6. oharreko zerrenda.'],
 7:['Exige desglose de componentes, duración y garantía en el presupuesto, junto con informe clínico. Revisa uso y crecimiento para la renovación.','Egiaztatu osagaiak, iraupena eta bermea aurrekontuan, baita txosten klinikoa ere. Berritzeko aztertu erabilera eta hazkundea.'],
 8:['Control especial e informe clínico específico. Contrasta los requisitos de edad y audición en la norma aplicable.','Kontrol berezia eta txosten kliniko espezifikoa. Egiaztatu adin eta entzumen baldintzak arau aplikagarrian.'],
 10:['Puede contemplarse el uso durante la hospitalización según el proceso.','Prozesuaren arabera ospitaleratzean erabil daiteke.']
}
function notePanel(r){
 if(r.doc!=='adapt'||!r.notes)return ''
 const list=r.notes.split(/, */).filter(n=>tableNotes[n])
 return info(list.map(n=>'<b>'+n+' · </b>'+tr(...tableNotes[n])).join('<br>'))
}
