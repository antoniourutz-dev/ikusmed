'use strict'
// DGOSS. Nota de septiembre de 2026, publicada el 21 de diciembre.
// Anexo pp. 24–25. Incidencia, duración, vigentes, prevalencia y jornadas.
// A continuación, sus variaciones interanuales relativas (no puntos porcentuales).
const itReport='https://www.seg-social.es/wps/wcm/connect/wss/58b9d12f-0ba7-415a-8b96-9aad11e5f17e/20261221%2BNota%2Bmensual%2BIT%2B202609.pdf?CACHEID=ROOTWORKSPACE.Z18_81D21J401P5L40QTIT61G41000-58b9d12f-0ba7-415a-8b96-9aad11e5f17e-qaoDRgM&CONVERT_TO=linktext&MOD=AJPERES'
const itPortal='https://www.seg-social.es/wps/portal/wss/internet/EstadisticasPresupuestosEstudios/Estadisticas/EST45/e7077d9a-8057-465a-909d-c3354c74bffd?changeLanguage=es'
const itRegions=[
 ['Euskadi',48.6,53.9,120012,115.87,7.17,3.0,0.1,4.1,1.9,-0.3],
 ['España',39,50.7,2132566,98.24,6.17,3.3,-6.3,5.6,2.3,0.6],
 ['Andalucía',32.1,56.7,297324,89.27,5.92,1.6,-13.7,4.8,0.9,0.1],
 ['Aragón',36.8,52.4,59392,92.51,5.85,2.8,-16.1,2.8,-0.8,-3.8],
 ['Asturias',26.9,81.8,39121,98.81,7.35,-3.2,6.6,5.6,3.7,5.2],
 ['Illes Balears',48.3,31.4,69015,102.77,5.65,7.7,7.9,14.4,9.6,8.3],
 ['Canarias',47.2,50.7,122462,128.42,8.37,7.8,-19,6.5,3.5,1.1],
 ['Cantabria',34.1,60.5,24557,103.08,7.07,0.2,-9.6,2.2,0.1,-0.2],
 ['Castilla-La Mancha',35.8,55.4,75961,93.33,5.98,3.1,-1.1,6.1,3.4,2.6],
 ['Castilla y León',29.7,67.1,86710,87.02,5.93,1.4,-1.9,3,1,0.9],
 ['Cataluña',49.4,37.9,423830,107.43,6.06,2.1,7.1,7.4,3.8,2.7],
 ['Comunitat Valenciana',28.9,65.8,198977,88.68,6.16,0.6,null,4.6,0.1,-0.7],
 ['Extremadura',22.2,96.6,36474,91.43,7.08,1,4.7,5.6,4.3,5.3],
 ['Galicia',28.6,99.3,113842,103.21,7.68,2.3,8.5,0.3,-1.6,-3.3],
 ['Madrid',43.2,39.9,341766,90.89,5.08,6.9,-14.4,7.7,4.1,0.4],
 ['Murcia',35,66.9,68842,103.87,7.06,0.9,-3,1.1,-1.9,-3.8],
 ['Navarra',57.7,39.3,36940,115.13,6.09,2.5,-1.5,6.4,3.4,0.3],
 ['La Rioja',34.4,45.1,11924,82.15,5,3.4,-9.9,3.1,0.5,-1.2],
 ['Ceuta',36.3,69,2451,98.52,6.68,3.4,25.1,7.9,-0.1,0.9],
 ['Melilla',42.5,57.5,2966,118.13,7.76,6.9,6.4,1.9,0,-5.4]
]
// Mutuas colaboradoras, cuadros 11–13. Valores publicados para cada agregado.
// Araba, Bizkaia, Gipuzkoa, Euskadi, España. Duración, incidencia mensual, prevalencia.
const itMutuas={
 2024:[
  [[38.03,49.90,59.95],[48.05,40.20,64.15],[35.63,40.44,51.35],[42.26,42.09,59.58],[39.01,36.47,50.57]],
  [[103.88,13.94,47.33],[119.06,14.18,53.52],[81.86,13.76,42.05],[104.06,14,48.58],[108.45,10.58,39.73]],
  [[46.37,3.82,5.35],[47.84,3.53,5.08],[39.89,3.24,3.98],[45.15,3.49,4.77],[44.64,2.89,4.22]]
 ],
 2023:[
  [[33.25,48.01,57.71],[44.10,37.91,60.33],[36.73,38.88,48.04],[39.56,40.07,56.23],[34.73,35.07,47.18]],
  [[87.87,13.15,47.25],[107.18,14.21,57.69],[83,13.67,42.88],[96.16,13.87,50.97],[98.26,10.60,41.30]],
  [[43.84,3.64,5.14],[44.12,3.57,4.82],[39.57,3.25,3.91],[42.68,3.48,4.57],[43.12,2.86,3.96]]
 ]
}
// Osalan / Eustat 0009599. Total, en jornada, in itinere, leves, graves, mortales.
const itAccidents={
 2025:[[6603,5673,930,6567,29,7],[17502,15570,1932,17409,80,13],[11020,9664,1356,10951,60,9],[35125,30907,4218,34927,169,29]],
 2024:[[6577,5722,855,6535,37,5],[18252,16245,2007,18153,90,9],[11325,9960,1365,11255,59,11],[36154,31927,4227,35943,186,25]]
}
const itAreaNames=['Araba / Álava','Bizkaia','Gipuzkoa','Euskadi','España']
const itAreaSources={
 m24:'https://www.seg-social.es/descarga/es/311025MEFGMCCLSS24',
 m23:'https://www.seg-social.es/descarga/es/251024MEFGMCCLSS23',
 e25:'https://es.eustat.eus/elementos/ele0009500/accidentes-de-trabajo-con-baja-en-la-ca-de-euskadi-por-tipo-y-gravedad-segun-territorio-historico/tbl0009599_c.html',
 e24:'https://es.eustat.eus/elementos/ele0009500/ti_accidentes-de-trabajo-con-baja-en-la-ca-de-euskadi-por-tipo-y-gravedad-segun-territorio-historico-2024/tbl0009599_c.html',
 osalan:'https://www.osalan.euskadi.eus/accidentes-de-trabajo-con-baja-traumaticos-y-no-traumaticos-acumulados-en-el-periodo-por-gravedad-territorio-y-sector-en-el-2026/webosa00-contqso/es/',
 annual:'https://www.seg-social.es/wps/portal/wss/internet/EstadisticasPresupuestosEstudios/PresupuestosEstudios/24658/1725/061126mefgmccss25?changeLanguage=es'
}
// España, contingencias comunes, tablas 3, 4, 7, 8, 11 y 12. Desgloses independientes.
const itProfiles=[
 [[7.77,80.97,583075,26.86,1.96],[5.52,8.08,143894,6.63,0.14],[3.39,4.98,82405,3.80,0.05],[4.14,20.38,143484,6.61,0.27],[3.88,104.97,354867,16.35,1.27],[2.43,69.35,172050,7.93,0.56],[8.07,52,446104,20.55,1.31],[0.36,87.70,23085,1.06,0.07],[0.38,73.10,26801,1.23,0.09]],
 [[52.99,16.18,128038,81.60,3.02],[44.37,28.55,346647,82.98,4.10],[36.37,45.28,415770,84.61,5.07],[30.51,62.18,535053,86.48,5.81],[30.56,90.67,493440,112.96,8.47],[22.37,154.38,56816,115.50,9.31]],
 [[29.65,49.68,868183,75.40,4.74],[43.07,52.26,1107582,108.66,6.85]]
]
// Tabla 13, p. 22. CNAE 2025, prevalencia y jornadas con variación anual.
const itSectors=[["A",71.47,5.66,-4.7,-5.7],["B",83.65,6,5.4,5.5],["C",96.97,5.81,5.7,4.9],["D",58.41,3.61,4.1,6],["E",129.3,8.54,4.4,3],["F",72.44,4.98,0.1,-1.1],["G",87.03,5.49,4.7,2.8],["H",100.96,6.3,5.9,4.7],["I",92.21,5.91,2.5,1.4],["J",54.26,3.12,7.6,3.8],["K",46.19,2.6,7.2,6.3],["L",61.54,3.72,4.4,2.3],["M",48.57,3.27,4.1,1.5],["N",46.02,2.76,4.8,4],["O",130.96,8.27,1.9,1.2],["P",121.04,7.61,2.9,1.3],["Q",66.38,3.48,6.5,2.5],["R",128.25,7.64,4.5,2.5],["S",59.8,3.57,3.9,2.3],["T",70.71,4.64,3,1.9],["U",53.63,3.63,-4.3,-7.6],["V",90.59,4.51,6.9,-2.7]]
const sectorTitles=()=>tr(
 ['Agricultura, silvicultura y pesca','Industrias extractivas','Industria manufacturera','Energía','Agua, residuos y saneamiento','Construcción','Comercio','Transporte y almacenamiento','Hostelería','Edición y audiovisual','Telecomunicaciones e informática','Finanzas y seguros','Inmobiliarias','Profesionales, científicas y técnicas','Administración y servicios auxiliares','Administración pública, defensa y Seguridad Social','Educación','Sanidad y servicios sociales','Arte, deporte y ocio','Otros servicios','Hogares como empleadores','Organismos extraterritoriales'],
 ['Nekazaritza, basogintza eta arrantza','Erauzketa-industriak','Manufaktura-industria','Energia','Ura, hondakinak eta saneamendua','Eraikuntza','Merkataritza','Garraioa eta biltegiratzea','Ostalaritza','Argitalpena eta ikus-entzunezkoak','Telekomunikazioak eta informatika','Finantzak eta aseguruak','Higiezinak','Lanbide-, zientzia- eta teknika-jarduerak','Administrazioa eta zerbitzu osagarriak','Administrazio publikoa, defentsa eta Gizarte Segurantza','Hezkuntza','Osasuna eta gizarte-zerbitzuak','Artea, kirola eta aisia','Beste zerbitzu batzuk','Etxeak enplegatzaile gisa','Lurraldez kanpoko erakundeak'])
const profileNames=()=>[
 tr(['Musculoesqueléticos','Respiratorias','Infecciosas','Digestivas','Salud mental y conducta','Lesiones y traumatismos','Otros diagnósticos','No aplica','Sin información'],['Muskulu eta eskeletoetakoak','Arnas aparatukoak','Infekziosoak','Digestio aparatukoak','Osasun mentala eta portaera','Lesioak eta traumatismoak','Beste diagnostikoak','Ez dagokio','Daturik gabe']),
 ['16–24','25–34','35–44','45–54','55–64','65+'],tr(['Hombres','Mujeres'],['Gizonak','Emakumeak'])
]
const zoneMetrics=()=>[
 [tr('Bajas nuevas','Baja berriak'),'‰',tr('Procesos iniciados en el mes por cada 1.000 afiliaciones con cobertura de incapacidad temporal (IT).','Hilean hasitako prozesuak, aldi baterako ezintasuneko (ABE) estaldura duten 1.000 afiliazioko.')],
 [tr('Duración media','Batez besteko iraupena'),tr('días','egun'),tr('Media de días de los procesos que terminaron en el mes. La duración de cada baja depende de la valoración individual.','Hilean amaitutako prozesuen batez besteko egun kopurua. Baja bakoitzaren iraupena banakako balorazioaren araberakoa da.')],
 [tr('Procesos en vigor','Indarreko prozesuak'),'',tr('Procesos activos al menos un día del mes. Una persona puede tener varios procesos.','Hilean gutxienez egun batez indarrean egondako prozesuak. Pertsona batek hainbat izan ditzake.')],
 [tr('Prevalencia','Prebalentzia'),'‰',tr('Procesos en vigor en algún momento del mes por cada 1.000 afiliaciones cubiertas.','Hileko uneren batean indarrean egondako prozesuak, estaldura duten 1.000 afiliazioko.')],
 [tr('Jornadas en IT','ABEko lanaldiak'),'%',tr('Porcentaje de jornadas en IT sobre las jornadas en alta laboral.','ABEko lanaldien ehunekoa laneko altan emandako lanaldi guztiekiko.')]
]
const zoneNum=(n,d=0)=>n==null?'—':Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:true})
const zoneName=k=>k==='España'?tr('España','Espainia'):k
const zoneMetricOpts=arr=>arr.map(([k,u],i)=>[String(i),k+(u?' · '+u:'')])
const zoneUrl=(url,title)=>link(url,title+' ↗','mini')
const zoneItDate=()=>tr('Septiembre de 2026','2026ko iraila')
function zoneState(){
 return {kind:'0',metric:'0',row:'0'}
}
let zones=zoneState()
function zoneDataset(mode=tab,kind=Number(zones.kind)){
 const months=zoneItDate(),common=tr('Contingencias comunes','Kontingentzia arruntak')
 const origin=tr('Seguridad Social · Publicado el 21/12/2026','Gizarte Segurantza · 2026/12/21ean argitaratua')
 if(mode==='territorios'){
  const groups=tr(['Comunes · salvo autónomos','Comunes · autónomos','Accidente de trabajo y enfermedad profesional','Accidentes con baja · Osalan'],['Arruntak · autonomoak izan ezik','Arruntak · autonomoak','Lan-istripuak eta lanbide-gaixotasunak','Bajadun istripuak · Osalan'])
  const acc=kind===3,period=acc?'2025':'2024',oldPeriod=acc?'2024':'2023'
  const metrics=acc?tr(['Total con baja','En jornada','Al ir o volver del trabajo','Leves','Graves','Mortales'],['Bajadunak guztira','Lanaldian','Lanerako bidean edo itzuleran','Arinak','Larriak','Hilgarriak']).map(t=>[t,'',tr('Accidentes de trabajo con baja. El total se desglosa por momento y, por separado, por gravedad.','Baja eragin duten lan-istripuak. Guztizkoa unearen eta, bereiz, larritasunaren arabera banatzen da.')]):[
   [tr('Duración media','Batez besteko iraupena'),tr('días','egun'),tr('Días de los procesos con alta en el año, en promedio.','Urtean alta izan duten prozesuen egun kopurua, batez beste.')],
   [tr('Incidencia mensual','Hileko intzidentzia'),'‰',tr('Inicios al mes de media por cada 1.000 personas trabajadoras protegidas.','Hilean hasitako prozesuak batez beste, babestutako 1.000 langileko.')],
   [tr('Prevalencia','Prebalentzia'),'‰',tr('Procesos en vigor al cierre por cada 1.000 personas trabajadoras protegidas.','Itxieran indarrean ziren prozesuak, babestutako 1.000 langileko.')]
  ]
  const rows=y=>(acc?itAccidents[y]:itMutuas[y][kind]).map((v,i)=>[itAreaNames[i],...v])
  return {title:acc?groups[kind]:tr('Solo mutuas · ','Mutuak soilik · ')+groups[kind],groups,period,oldPeriod,rows:rows(period),prior:rows(oldPeriod),metrics,decimals:metrics.map(()=>acc?0:2),
   origin:acc?'Osalan · Eustat · 0009599':tr('Solo mutuas colaboradoras · Cuadro ','Mutua laguntzaileak soilik · Taula ')+[12,13,11][kind],
   sources:acc?[[itAreaSources.e25,'Eustat 2025'],[itAreaSources.e24,'Eustat 2024'],[itAreaSources.osalan,'Osalan 2026']]:[[itAreaSources.m24,'Mutuas 2024'],[itAreaSources.m23,'Mutuas 2023'],[itAreaSources.annual,tr('Otras memorias','Beste memoriak')]],
   note:acc?tr('Son recuentos. Para comparar riesgos se necesita la población expuesta de cada territorio.','Kopuruak dira. Arriskuak konparatzeko lurralde bakoitzeko biztanleria esposiziopean zenbatekoa den jakin behar da.'):tr('Solo incluye la cobertura de las mutuas. No representa todas las bajas del territorio. La metodología difiere de la serie estatal revisada en diciembre de 2026. En 2023 cambió la clasificación de las bajas por COVID-19.','Mutuen estaldura soilik hartzen du. Ez dira lurraldeko baja guztiak. Metodologia 2026ko abenduan berrikusitako estatuko seriearen desberdina da. 2023an COVID-19agatiko bajen sailkapena aldatu zen.')}
 }
 if(mode==='perfil'){
  const groups=tr(['Diagnóstico','Edad','Sexo','Sector · CNAE 2025'],['Diagnostikoa','Adina','Sexua','Sektorea · JESN 2025'])
  if(kind===3)return {groups,title:common+' · '+groups[kind],period:months,origin,annual:true,
   rows:itSectors.map(([code,...v],i)=>[code+' · '+sectorTitles()[i],...v]),metrics:zoneMetrics().slice(3),decimals:[2,2],
   sources:[[itReport+'#page=22',tr('Tabla 13 · Sector','13. taula · Sektorea')]],
   note:tr('Variación relativa frente a septiembre de 2025. Datos de España por actividad económica. Las diferencias entre sectores no demuestran un origen laboral.','2025eko irailarekiko aldaketa erlatiboa. Espainiako datuak jarduera ekonomikoaren arabera. Sektoreen arteko aldeek ez dute laneko jatorria frogatzen.')}
  return {groups,title:tr('España','Espainia')+' · '+common+' · '+groups[kind],period:months,origin,
   rows:itProfiles[kind].map((r,i)=>[profileNames()[kind][i],...r]),metrics:zoneMetrics(),decimals:[2,2,0,2,2],
   sources:[[itReport+'#page='+(kind?7:6),tr('Inicios','Hasierak')],[itReport+'#page='+(kind?13:12),tr('Altas','Altak')],[itReport+'#page='+(kind?20:19),tr('Vigentes','Indarrean')]],
   note:tr('Ámbito estatal. Los desgloses son independientes. No permiten atribuir a una provincia un diagnóstico, inferir causas ni fijar la duración de una baja.','Estatu osoko datuak. Banaketak independenteak dira. Ezin da diagnostikorik probintzia bati esleitu, kausarik ondorioztatu edo baja baten iraupena ezarri.')+(kind===1?tr(' La tabla 12 suma un proceso menos por edad que en su total. Se mantienen los valores publicados.',' 12. taulako adin-tarteen baturak guztizkoak baino prozesu bat gutxiago du. Argitaratutako balioak mantendu dira.'):'')}
 }
 return {title:tr('Todas las contingencias','Kontingentzia guztiak'),period:months,origin,rows:itRegions,annual:true,metrics:zoneMetrics(),decimals:[1,1,0,2,2],
  sources:[[itReport+'#page=24',tr('Anexo · pp. 24–25','Eranskina · 24–25 or.')],[itPortal,tr('Estadística de IT','ABEren estatistika')],['https://w6.seg-social.es/PXWeb_DGOSS/pxweb/es/',tr('Series desde 2018','2018tik aurrerako serieak')]],
  note:tr('Variación relativa frente a septiembre de 2025. La Seguridad Social revisó su metodología el 21/12/2026.','2025eko irailarekiko aldaketa erlatiboa. Gizarte Segurantzak 2026/12/21ean berrikusi zuen metodologia.')+(zones.metric==='1'||zones.row==='11'?tr(' La variación de la duración en la Comunitat Valenciana está tapada en el gráfico original.',' Valentziako Erkidegoko iraupenaren aldaketa estalita dago jatorrizko grafikoan.'):'')}
}

function zoneCSV(d=zoneDataset()){
 const meta=[tr('Serie','Seriea'),tr('Periodo','Aldia'),tr('Grupo','Taldea'),tr('Indicador','Adierazlea'),tr('Unidad','Unitatea'),tr('Valor','Balioa'),tr('Variación anual (%)','Urteko aldaketa (%)'),tr('Fuente','Iturria'),'URL']
 const result=[meta]
 for(const [year,set] of [[d.period,d.rows],[d.oldPeriod,d.prior]]){
  if(!set)continue
  set.forEach(row=>d.metrics.forEach(([m,u],i)=>{
   const source=d.prior?d.sources[year===d.period?0:1][0]:d.sources.map(s=>s[0]).join(' | ')
   result.push([d.title,year,zoneName(row[0]),m,u||'n',row[1+i].toFixed(d.decimals[i]).replace('.',','),d.annual&&row[1+d.metrics.length+i]!=null?row[1+d.metrics.length+i].toFixed(1).replace('.',','):'',d.origin,source])
  }))
 }
 return result
}
function zoneAction(k){
 if(k==='csv'){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+zoneCSV().map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  a.download='IkusMed-IT-'+tab+'-'+zones.kind+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  return
 }
 if(/^\d+$/.test(k)&&zoneDataset().rows[+k]){
  zones.row=k
  refreshZones()
  $('#zoneFocus').focus()
 }
}
function refreshZones(){
 $('#zoneBody').innerHTML=zoneBody()
}
function zonePage(){
 return '<section class="zone-page">'+tabnav()+'<div id="zoneBody">'+zoneBody()+'</div>'+
 '<div class="actions noprint">'+jump('seguridad','seguridad')+btn('calc:it',icon('calc',17)+tr('Calcular una baja','Baja kalkulatu'),'mini')+btn('labor:osalan',icon('it',17)+'Osalan · Euskadi 2026','mini')+jump('labor','it')+'</div></section>'
}
function zoneBody(){
 const d=zoneDataset(),m=+zones.metric,selected=+zones.row,r=d.rows[selected]
 const [metric,unit,desc]=d.metrics[m],val=(row,i=m)=>zoneNum(row[i+1],d.decimals[i])+(d.metrics[i][1]?' '+d.metrics[i][1]:'')
 const title=tab==='perfil'?tr('Grupo','Taldea'):tr('Territorio','Lurraldea')
 const controls=(d.groups?select('zoneKind',d.groups.map((g,i)=>[String(i),g]),zones.kind,tr('Desglose','Banakapena')):'')+
 select('zoneRow',d.rows.map((v,i)=>[String(i),zoneName(v[0])]),zones.row,title)+select('zoneMetric',zoneMetricOpts(d.metrics),zones.metric,tr('Comparar por','Alderatzeko adierazlea'))
 const change=(x,i=m)=>x[1+d.metrics.length+i]==null?'—':(x[1+d.metrics.length+i]>0?'+':'')+zoneNum(x[1+d.metrics.length+i],1)+' %'
 const compare=(i,x,index)=>d.annual?tr('Interanual ','Urte artekoa ')+change(x,i):d.prior?d.oldPeriod+' · '+val(d.prior[index],i):''
 const max=Math.max(...d.rows.map(row=>row[m+1]),1)
 const group=tab==='ccaa'?tr('Comunidades y ciudades autónomas','Autonomia-erkidegoak eta hiri autonomoak'):tab==='perfil'?tr('España · Contingencias comunes','Espainia · Kontingentzia arruntak'):tr('Territorios históricos','Lurralde historikoak')
 const chart=d.rows.map((row,i)=>({row,i})).sort((a,b)=>b.row[m+1]-a.row[m+1]).map(({row,i})=>{
  const selectedRow=selected===i,extra=compare(m,row,i)
  return btn('zone:'+i,'<span>'+esc(zoneName(row[0]))+'</span><span class="zone-track" aria-hidden="true"><i style="width:'+(100*row[m+1]/max).toFixed(3)+'%"></i></span><b>'+val(row)+'</b>'+(extra?'<small>'+esc(extra)+'</small>':''),'zone-bar'+(selectedRow?' chosen':''),'aria-pressed="'+selectedRow+'"')
 }).join('')
 return '<div class="zone-control">'+controls+'</div>'+
 '<div class="zone-top" id="zoneFocus" tabindex="-1" aria-live="polite"><div class="zone-tag">'+esc(group)+' · '+d.period+'</div><h2>'+esc(zoneName(r[0]))+'</h2><p>'+esc(d.title)+'</p><div class="zone-numbers">'+
 d.metrics.map(([t],i)=>'<div'+(m===i?' class="current"':'')+'><span>'+t+'</span><strong>'+val(r,i)+'</strong><small>'+compare(i,r,selected)+'</small></div>').join('')+
 '</div></div><div class="zone-info">'+icon('info',19)+'<div><b>'+metric+'</b> · '+desc+' '+d.note+'</div></div>'+
 '<div class="box zone-graph"><div class="zone-head"><div><h2>'+metric+'</h2><p>'+esc(d.origin)+' · '+d.period+'</p></div>'+
 btn('zone:csv',tr('Descargar datos','Deskargatu datuak')+' · CSV','mini noprint')+'</div>'+
 '<p class="meta">'+tr('Selecciona una fila para ver sus cifras.','Hautatu lerro bat haren datuak ikusteko.')+'</p>'+
 '<div class="zone-bars'+(d.prior||d.annual?' with-year':'')+'">'+chart+'</div></div>'+
 '<div class="actions extras">'+d.sources.map(([u,t])=>zoneUrl(u,t)).join('')+'</div>'+
 (tab==='territorios'?'<p class="meta">'+tr('Estas series no desglosan por comarca, municipio ni centro de salud. Para enfermedades profesionales consulta Salud laboral.','Serie hauek ez dituzte eskualdeak, udalerriak edo osasun-zentroak bereizten. Lanbide-gaixotasunetarako, ikusi Laneko osasuna.')+'</p>':'')
}
document.addEventListener('change',e=>{
 const el=e.target
 if(page!=='zonas'||!['zoneKind','zoneRow','zoneMetric'].includes(el.id))return
 if(el.id==='zoneKind'){
  const prev=zones.row
  zones=zoneState();zones.kind=el.value
  if(tab==='territorios')zones.row=+prev<zoneDataset().rows.length?prev:'2'
  if(tab==='perfil'&&el.value==='3')zones.row='17'
 }
 else if(el.id==='zoneRow')zones.row=el.value
 else zones.metric=el.value
 refreshZones()
 $('#'+el.id).focus({preventScroll:true})
})
