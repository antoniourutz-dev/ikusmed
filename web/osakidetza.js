'use strict'
// Public institutional contacts only. Centre snapshot + explicitly attributed supplemental channels.
const oskBase='https://www.osakidetza.euskadi.eus/'
const oskContact=oskBase+'contacta-con-osakidetza/webosk00-oskcon/es/'
const oskSapu=oskBase+'servicio-de-atencion-al-paciente-y-usuario/webosk00-cercon/es/'
const oskSearch=oskBase+'buscador-de-centros-sanitarios-y-hospitales/webosk00-cercon/es/'
const oskPhoneInfo=oskBase+'informacion/atencion-telefonica-y-on-line/webosk00-sercon/es/'
const oskCategories={
 'Centro de Salud':['Centro de salud','Osasun-zentroa'],'Consultorio':['Consultorio','Kontsultategia'],'Ambulatorio':['Ambulatorio','Anbulatorioa'],'Hospital':['Hospital','Ospitalea'],'PAC':['Punto de atención continuada (PAC)','Etengabeko Arreta Gunea (EAG)'],'Centro de Salud Mental':['Centro de salud mental','Osasun mentaleko zentroa'],'Hospital de Día':['Hospital de día','Eguneko ospitalea'],'Guardia localizada':['Guardia localizada','Guardiako lokalizazioa'],'Otros':['Otros centros','Beste zentro batzuk'],sapu:['Atención al paciente (SAPU)','Pazienteen eta Erabiltzaileen Arreta Zerbitzua (PEAZ)'],service:['Servicios generales y programas','Zerbitzu orokorrak eta programak']
}
const oskFixes={
 entity77F4110C:['944668680','',oskBase+'centro-de-salud-de-abadino-matiena/webosk00-cercon/es/'],
 entity478E2E21:['944006700','',oskBase+'osi-barakaldo-sestao-hospital-san-eloy-presentacion/webosk00-basescon/es/'],
 entity5D083EE5:['944007000','',oskBase+'osi-barrualde-galdakao-hospital-presentacion/webosk00-bagalcon/es/'],
 entity8DEFBADE:['944006000','',oskBase+'osi-bilbao-basurto-hospital-universitario-presentacion/webosk00-bibascon/es/'],
 entity9DEAE583:['946006000','',oskBase+'osi-ezkerraldea-enkarterri-cruces-hospital-universitario-presentacion/webosk00-ezenccon/es/'],
 entity40B2B456:['','citacionconsultasexternas.osiaraba@osakidetza.eus',oskBase+'osi-araba-hospital-universitario-informacion-util/webosk00-arabacon/es/']
}
const oskCentreRows=oskRaw.map(([id,name,type,region,town,osi,address,alias,tel,mail,badTel,badMail])=>{
 const fix=oskFixes[id]
 return {id,name,type,region,town,osi,address,alias,nums:[fix?.[0]||tel].filter(Boolean),mail:fix?.[1]||mail,badTel,badMail,fix,source:oskMeta.dataset,origin:'centre'}
})
// Complete SAPU list from the central official directory (last modification 05/11/2026).
const oskSapuRows=[
 ['Araba','OSI Araba','HUA Txagorritxu','945007312','sapu.hospitaltxagorritxu@osakidetza.eus'],
 ['Araba','OSI Araba','HUA Santiago','945007660','buzonsapu.hospitalsantiago@osakidetza.eus'],
 ['Araba','OSI Araba','HUA Consultas Externas','945007517','buzonsapuccee.hospitalhua@osakidetza.eus'],
 ['Araba','OSI Rioja Alavesa','Hospital de Leza','945006885','hospital.deleza@osakidetza.eus'],
 ['Araba','Red de Salud Mental de Araba','Hospital Psiquiátrico de Álava','945006555','sapu.rsma@osakidetza.eus'],
 ['Bizkaia','','Hospital Gorliz','944006607','hospitalgorliz.sapu@osakidetza.eus'],
 ['Bizkaia','','Hospital Santa Marina','944006900','sapu.hospitalsantamarina@osakidetza.eus'],
 ['Bizkaia','OSI Barakaldo-Sestao','Hospital San Eloy','944006700','atencionalciudadano.osibarakaldo-sestao@osakidetza.eus'],
 ['Bizkaia','OSI Barrualde-Galdakao','Hospital Galdakao-Usansolo','944007104 944007235','sapu.hospitalgaldakao-usansolo@osakidetza.eus'],
 ['Bizkaia','OSI Bilbao-Basurto','Hospital Universitario Basurto','944006099','sapu.bilbobasurtu@osakidetza.eus'],
 ['Bizkaia','OSI Bilbao-Basurto','Centro Administrativo de Gran Vía, 62','944007732','sapu.bilbobasurtu@osakidetza.eus'],
 ['Bizkaia','OSI Ezkerraldea-Enkarterri-Cruces','Hospital Universitario Cruces','946006334 946006390','sapucruces@osakidetza.eus'],
 ['Bizkaia','OSI Uribe','Hospital Urduliz','946134800','sapu.osiuribe@osakidetza.eus'],
 ['Bizkaia','Red de Salud Mental de Bizkaia','Red de Salud Mental de Bizkaia','944705246','rsmb.sapu@osakidetza.eus'],
 ['Gipuzkoa','OSI Debagoiena','Hospital Alto Deba','943035302','sapu.debagoienekoesi@osakidetza.eus'],
 ['Gipuzkoa','OSI Bidasoa','Hospital Bidasoa','943007718','sapu.osibidasoa@osakidetza.eus'],
 ['Gipuzkoa','OSI Debabarrena','Hospital Mendaro','943032837','sapu.osidebabarrena@osakidetza.eus'],
 ['Gipuzkoa','OSI Donostialdea','Hospital Universitario Donostialdea','943007072 943006413 943007170','osid.sapu@osakidetza.eus'],
 ['Gipuzkoa','OSI Goierri-Alto Urola','Hospital Zumarraga','943035009','sapu.hospitalzumarraga@osakidetza.eus'],
 ['Gipuzkoa','OSI Tolosaldea','OSI Tolosaldea','943006801','tolosaldeaesi.sapu@osakidetza.eus'],
 ['Gipuzkoa','Red de Salud Mental de Gipuzkoa','Red de Salud Mental de Gipuzkoa','610494436','salud.mentalsapu@osakidetza.eus'],
 ['Euskadi','','Emergencias · SAPU (no urgencias)','945064043 944063353 943461511','sapu.emergentziak@osakidetza.eus','Emergentziak · PEAZ (ez larrialdietarako)'],
 ['Euskadi','','Centro Vasco de Transfusión y Tejidos Humanos','944007141','sapu.cvtth@osakidetza.eus','Transfusio eta Giza Ehunen Euskal Zentroa']
].map(([region,osi,name,tels,mail,nameEu],i)=>({id:'sapu'+i,region,osi,name,nameEu,type:'sapu',nums:tels.split(' '),mail,source:oskSapu,origin:'sapu'}))
const oskServiceRows=[
 ['Euskadi','Consejo sanitario · 24 horas','Osasun-aholkua · 24 ordu','900203050','',oskPhoneInfo],
 ['Euskadi','Cita previa general','Hitzordu orokorra','900203050','',oskBase+'centro-de-salud-de-abetxuko/webosk00-cercon/es/'],
 ['Araba','Organización Central · sede de Vitoria-Gasteiz','Erakunde Zentrala · Gasteizko egoitza','945006000','',oskBase+'contenidos/informacion/osk_servic_para_empresas/es_def/adjuntos/LIBRO-DE-TARIFAS-2026_es.pdf#page=6','C/ Álava, 45 · 01006 Vitoria-Gasteiz'],
 ['Euskadi','Cribado de cáncer de mama','Bularreko minbiziaren baheketa','900123412'],
 ['Euskadi','Cribado de cáncer colorrectal','Kolon-ondesteko minbiziaren baheketa','900840070','prevencionccr@osakidetza.eus'],
 ['Euskadi','Cribado de cáncer de cérvix','Umetoki-lepoko minbiziaren baheketa','900222002','programacervix@osakidetza.eus'],
 ['Araba','PADI · Atención dental infantil','PADI · Haurren hortz-arreta','945016651','padi.araba@osakidetza.eus'],
 ['Bizkaia','PADI · Atención dental infantil','PADI · Haurren hortz-arreta','944033609 944033608 944033607','padi.bizkaia@osakidetza.eus'],
 ['Gipuzkoa','PADI · Atención dental infantil','PADI · Haurren hortz-arreta','943006465','padi.gipuzkoa@osakidetza.eus'],
 ['Euskadi','Información al donante de sangre','Odol-emaileentzako informazioa','900303404'],
 ['Araba','Donación de sangre','Odol-ematea','945007627'],
 ['Bizkaia','Donación de sangre','Odol-ematea','944007141'],
 ['Gipuzkoa','Donación de sangre','Odol-ematea','943317091'],
 ['Araba','Coordinación de trasplantes · donación de médula','Transplanteen koordinazioa · muin-ematea','945006291'],
 ['Bizkaia','Coordinación de trasplantes · donación de médula','Transplanteen koordinazioa · muin-ematea','944033601'],
 ['Gipuzkoa','Coordinación de trasplantes · donación de médula','Transplanteen koordinazioa · muin-ematea','943007000'],
 ['Euskadi','Información de donación de médula','Muin-emateari buruzko informazioa','900303404','infodmo@osakidetza.eus'],
 ['Araba','Donación de cordón umbilical','Zilbor-hestearen ematea','945006291','infoscu@osakidetza.eus'],
 ['Bizkaia','Donación de cordón umbilical','Zilbor-hestearen ematea','944033604','infoscu@osakidetza.eus'],
 ['Gipuzkoa','Donación de cordón umbilical','Zilbor-hestearen ematea','943007016','infoscu@osakidetza.eus'],
 ['Euskadi','Banco de leche materna','Ama-esnearen bankua','944579375','bancolecheeuskadi@osakidetza.eus'],
 ['Euskadi','Ayuda para dejar de fumar','Erretzeari uzteko laguntza','944007573']
].map(([region,name,nameEu,tels,mail='',source=oskContact,address=''],i)=>({id:'service'+i,region,name,nameEu,type:'service',osi:'',nums:tels.split(' '),mail,source,address,origin:'service'}))
const oskRows=[...oskServiceRows,...oskSapuRows,...oskCentreRows]
const oskPublicNumbers=new Set(oskRows.flatMap(c=>c.nums))
const oskPublicTel=s=>oskPublicNumbers.has(telDigits(s.trim()))
const oskCategory=c=>tr(...oskCategories[c.type]||[c.type,c.type])
const oskName=c=>eu&&c.nameEu?c.nameEu:c.name
// Search-only vocabulary, pinned to public centre IDs. Gasteiz names supplied by the user;
// the original published name and all separate service records remain intact.
const oskCentreAliases={
 entity143AF7BC:'Abetxukoko Osasun Zentroa',
 entityCF3D9474:'Alde Zaharreko Osasun Zentroa',
 entity8EF8E0FB:'Aranbizkarra-1 Osasun Zentroa',
 entity6CC0FCD8:'Aranbizkarra-2 Osasun Zentroa',
 entity4D7C5ABC:'Gazalbide-Txagorritxuko Osasun Zentroa',
 entity26F1138F:'Habana-Kubako Osasun Zentroa',
 entityC0F7033F:'Lakua-Arriagako Osasun Zentroa',
 entity3D518E95:'Lakuabizkarreko Osasun Zentroa',
 entity4DD74EAD:'Olagibelgo Osasun Zentroa',
 entity6D0B746B:'Olarizuko Osasun Zentroa',
 entity788E51BF:'Salburuko Osasun Zentroa',
 entityF2C45C9A:'San Martingo Osasun Zentroa',
 entity3BD7DC8B:'Sansomendiko Osasun Zentroa',
 entity38376517:'Zabalganeko Osasun Zentroa',
 entity4BE0C389:'Zaramagako Osasun Zentroa'
}
const oskAranbizkarraBranches={'1':'entity8EF8E0FB','2':'entity6CC0FCD8'}
const oskNorm=s=>norm(s).replace(/\balava\b/g,'araba').replace(/\bguipuzcoa\b/g,'gipuzkoa').replace(/\bvizcaya\b/g,'bizkaia').replace(/\bolaguibel\b/g,'olagibel').replace(/\barambizkarra\b/g,'aranbizkarra').replace(/\b(?:casco viejo|alde zaharreko)\b/g,'alde zaharra').replace(/\baranbizkarra\s*(ii|i|\d{1,2})\b/g,(_,n)=>'aranbizkarra '+(n==='i'?'1':n==='ii'?'2':n)).replace(/\bdonostia san sebastian\b/g,'donostia').replace(/\bvitoria(?: gasteiz)?\b/g,'gasteiz').replace(/\besi\b/g,'osi').replace(/\bosasun zentro(?:a|ak|ko|etan|an)?\b/g,'osasun zentro').replace(/\bospital(?:e|ea|eak|eko)\b/g,'ospitale')
const oskWords=s=>oskNorm(s).split(' ').filter(w=>w&&!/^(de|del|la|las|los|el|en|al|para|con|a|osakidetza|telefono\w*|tel|telefonikoa|telefonoa|correo|email|contacto\w*|kontaktu\w*|numero|direccion|helbidea|llamar|donde|cual|que|busco|necesito)$/.test(w))
for(const c of oskRows)c.search=oskNorm([c.name,c.nameEu,oskCentreAliases[c.id],c.region,c.town,c.osi,c.address,...(oskCategories[c.type]||[]),...c.nums,c.type==='sapu'?'PEAZ SAPU queja reclamacion kexa erreklamazioa':'',c.type==='Centro de Salud'?'osasun zentroa centro salud osasun zentro':''].join(' '))
let oskType='',oskOSI=''
function oskMatch(s,region='',type='',osi=''){
 const words=oskWords(s), digits=telDigits(s.trim()),branch=oskNorm(s).match(/\baranbizkarra (\d{1,2})\b/)
 if(branch&&!Object.hasOwn(oskAranbizkarraBranches,branch[1]))return []
 return oskRows.filter(c=>(!region||c.region===region)&&(!type||c.type===type)&&(!osi||c.osi===osi)&&(/^\d+$/.test(digits)?c.nums.includes(digits):(!branch||c.id===oskAranbizkarraBranches[branch[1]])&&words.every(w=>c.search.includes(w))))
}
function oskGlobalMatch(s){
 if(publicTel(s))return oskMatch(s)
 if(sensitive(s))return []
 const q=oskNorm(s)
 if(/\b(osakidetza|sapu|peaz|ospital\w*|hospital\w*|consultorio\w*|ambulatorio\w*|centro (?:de )?salud|osasun zentro\w*|pac|eag|padi|cribado|consejo sanitario|osasun aholkua)\b/.test(q))return oskMatch(s)
 return []
}
const oskJump=(action='open')=>btn('osk:'+action,icon('tel',17)+tr('Contactos de Osakidetza','Osakidetzako kontaktuak'),'mini')
function oskBox(c){
 const centre=c.origin==='centre',numberRole=c.origin==='sapu'?tr('Atención al paciente','Pazienteen arreta'):tr('Teléfono publicado','Argitaratutako telefonoa')
 const centreLink=centre?link(oskBase+c.alias+'webosk00-cercon/es/',tr('Ficha del centro','Zentroaren fitxa')+' ↗'):''
 const type=oskCategory(c),sourceLabel=centre?tr('Datos abiertos · 27/12/2026','Datu irekiak · 2026/12/27'):c.origin==='sapu'?tr('Directorio SAPU · 05/11/2026','PEAZ direktorioa · 2026/11/05'):tr('Fuente oficial','Iturri ofiziala')
 return '<section class="contact box osk-card"><small>'+esc(c.region+(c.town?' · '+c.town:'')+(c.osi?' · '+c.osi:''))+'</small><h3>'+esc(oskName(c))+'</h3><span class="osk-type">'+esc(type)+'</span>'+
 (c.address?'<div>'+esc(c.address)+'</div>':'')+
 (c.nums.length?'<div class="osk-role">'+numberRole+'</div><div class="tele">'+c.nums.map(n=>'<span><a href="tel:+34'+n+'">'+icon('tel',16)+n.replace(/(\d{3})(\d\d)(\d\d)(\d\d)/,'$1 $2 $3 $4')+'</a>'+ib('telcopy:'+n,'copy',tr('Copiar teléfono ','Kopiatu telefonoa ')+n,16)+'</span>').join('')+'</div>':'<p class="meta">'+tr('Sin teléfono directo publicado en la exportación.','Ez dago zuzeneko telefonorik argitaratuta esportazioan.')+'</p>')+
 (c.mail?'<a class="mail" href="mailto:'+esc(c.mail)+'">'+esc(c.mail)+'</a>':'')+
 (c.badTel&&!c.fix?.[0]||c.badMail&&!c.fix?.[1]?'<p class="meta">'+tr('Dato de origen inválido; omitido sin inferir su valor.','Jatorrizko datua baliogabea; balioa ondorioztatu gabe kendu da.')+'</p>':'')+
 (c.fix?'<p class="meta">'+tr('Contacto complementario comprobado el 29/12/2026.','Kontaktu osagarria 2026/12/29an egiaztatu da.')+' '+link(c.fix[2],tr('Fuente del centro','Zentroaren iturria')+' ↗')+'</p>':'')+
 '<div class="contactfoot">'+centreLink+link(c.source,sourceLabel+' ↗')+'</div></section>'
}
const oskGrid=cs=>'<div class="contactgrid osk-grid">'+cs.map(oskBox).join('')+'</div>'
function oskControls(){
 const osis=[...new Set(oskRows.map(c=>c.osi).filter(Boolean))].sort((a,b)=>a.localeCompare(b))
 return '<div class="osk-intro box pad"><div><h2>'+tr('Osakidetza · centros y servicios','Osakidetza · zentroak eta zerbitzuak')+'</h2><p>'+tr('Centros de salud, hospitales, PAC, atención al paciente y servicios de contacto.','Osasun-zentroak, ospitaleak, EAGak, pazienteen arreta eta harremanetarako zerbitzuak.')+'</p><div class="actions">'+link(oskSearch,tr('Buscador oficial de centros','Zentroen bilatzaile ofiziala')+' ↗','mini')+link(oskSapu,tr('Directorio oficial SAPU','PEAZ direktorio ofiziala')+' ↗','mini')+'</div></div><div class="osk-emergency"><b>'+tr('Emergencia vital','Bizitza arriskuan')+'</b><a href="tel:112">112</a><small>'+tr('No es un teléfono de cita o de información.','Ez da hitzordu edo informazio telefonoa.')+'</small></div></div>'+
 '<div class="controls osk-controls">'+input('filter',tr('Centro, municipio, OSI o teléfono público','Zentroa, udalerria, ESIa edo telefono publikoa'),filter)+select('territory',[['',tr('Todos los territorios','Lurralde guztiak')],['Araba','Araba / Álava'],['Bizkaia','Bizkaia'],['Gipuzkoa','Gipuzkoa'],['Euskadi',tr('Servicios de Euskadi','Euskadiko zerbitzuak')]],kind,tr('Territorio del contacto','Kontaktuaren lurraldea'))+select('oskType',[['',tr('Todos los tipos','Mota guztiak')],...Object.entries(oskCategories).map(([k,v])=>[k,tr(...v)])],oskType,tr('Tipo de contacto','Kontaktu mota'))+select('oskOSI',[['',tr('Todas las OSI / redes','ESI / sare guztiak')],...osis.map(o=>[o,o])],oskOSI,tr('Organización o red','Erakundea edo sarea'))+'</div>'
}
function oskDirectory(){
 if(sensitive(filter)&&!publicTel(filter))return block()
 const cs=oskMatch(filter,kind,oskType,oskOSI)
 return heading(cs.length+' '+tr('registros de contacto','kontaktu-erregistro'),filter||kind||oskType||oskOSI?btn('osk:open',tr('Quitar filtros','Kendu iragazkiak'),'textbtn'):'')+
 (cs.length?oskGrid(cs.slice(0,limit))+more(cs.length):info(tr('Sin coincidencias. Cambia los filtros o busca en la web oficial.','Ez dago bat datorrenik. Aldatu iragazkiak edo bilatu webgune ofizialean.')))+
 '<p class="meta">'+tr('Fuente de centros: Departamento de Salud / Gobierno Vasco, Open Data Euskadi: ','Zentroen iturria: Osasun Saila / Eusko Jaurlaritza, Open Data Euskadi: ')+link(oskMeta.dataset,tr('528 registros, edición 27/12/2026','528 erregistro, 2026/12/27ko edizioa')+' ↗')+'. '+tr('Contactos adicionales consultados el 29/12/2026. Los teléfonos sin publicar no se deducen ni se completan con otros servicios. Confirma la vigencia en la ficha oficial.','Kontaktu osagarriak 2026/12/29an kontsultatu dira. Argitaratu gabeko telefonoak ez dira ondorioztatzen edo beste zerbitzuekin osatzen. Egiaztatu indarraldia fitxa ofizialean.')+'</p>'+
 info(tr('No envíes datos clínicos ni identificadores al correo general. Usa el canal autorizado del centro o de la OSI.','Ez bidali datu klinikorik edo identifikatzailerik posta orokorrera. Erabili zentroaren edo ESIaren baimendutako bidea.'))
}
function oskResults(s){
 const cs=oskGlobalMatch(s)
 return cs.length?heading(tr('Osakidetza · contactos públicos','Osakidetza · kontaktu publikoak')+' · '+cs.length,oskJump('results'))+oskGrid(cs.slice(0,3)):''
}
