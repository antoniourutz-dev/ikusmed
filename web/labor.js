'use strict'
// CEPROSS, Jan–Nov 2026. Each vector = men with leave, women with leave,
// men without leave, women without leave. Different breakdowns cannot be joined.
const laborSources={
  "13": "https://www.seg-social.es/wps/wcm/connect/wss/7d34bee3-c26c-45f2-875b-54d6bcf8d4d2/Tabla%2B13.pdf?CACHEID=ROOTWORKSPACE.Z18_2G50H38209D640QTQ57OVB2000-7d34bee3-c26c-45f2-875b-54d6bcf8d4d2-q907k7j&CONVERT_TO=linktext&MOD=AJPERES",
  "14": "https://www.seg-social.es/wps/wcm/connect/wss/0791bdfb-eec4-48e0-958d-de2be943b201/Tabla%2B14.pdf?CACHEID=ROOTWORKSPACE.Z18_2G50H38209D640QTQ57OVB2000-0791bdfb-eec4-48e0-958d-de2be943b201-q907yhz&CONVERT_TO=linktext&MOD=AJPERES",
  "15": "https://www.seg-social.es/wps/wcm/connect/wss/6acdd5ea-5812-4510-a5f6-2658fde75f3d/Tabla%2B15.pdf?CACHEID=ROOTWORKSPACE.Z18_2G50H38209D640QTQ57OVB2000-6acdd5ea-5812-4510-a5f6-2658fde75f3d-q907JNE&CONVERT_TO=linktext&MOD=AJPERES",
  "16": "https://www.seg-social.es/wps/wcm/connect/wss/1f6619bc-eef2-48da-a0f9-7c812cbf37e2/Tabla%2B16.pdf?CACHEID=ROOTWORKSPACE.Z18_2G50H38209D640QTQ57OVB2000-1f6619bc-eef2-48da-a0f9-7c812cbf37e2-q908IUJ&CONVERT_TO=linktext&MOD=AJPERES",
  "18": "https://www.seg-social.es/wps/wcm/connect/wss/cdec7e8c-0090-4d69-86dd-3ed1fc61b7d3/Tabla%2B18.pdf?CACHEID=ROOTWORKSPACE.Z18_2G50H38209D640QTQ57OVB2000-cdec7e8c-0090-4d69-86dd-3ed1fc61b7d3-q909xcI&CONVERT_TO=linktext&MOD=AJPERES",
  "atr": "https://www.mites.gob.es/estadisticas/eat/eat26_10/ATR_10_2026_Resumen.pdf",
  "osalan": "https://www.osalan.euskadi.eus/mt-epidemiologia-y-sistemas-de-informacion/webosa00-contdp/es/",
  "protocol": "https://www.osalan.euskadi.eus/contenidos/informacion/mt_epidemiologia/es_def/adjuntos/instruccion-01-20071226-osakidetza-sanidad-osalanEEPPdefinitiva.pdf",
  "boe": "https://www.boe.es/buscar/act.php?id=BOE-A-2006-22169"
}
const partRows={
 territory:[['Araba / Álava',125,108,93,97],['Bizkaia',646,373,466,518],['Gipuzkoa',305,193,366,364]],
 group:[['1',45,9,27,12],['2',961,597,769,622],['3',5,17,8,94],['4',26,3,31,3],['5',34,48,69,245],['6',5,0,21,3]],
 age:[['< 20',0,1,0,2],['20–24',23,11,15,29],['25–29',35,19,34,61],['30–34',67,24,37,57],['35–39',93,47,69,88],['40–44',141,86,93,122],['45–49',207,144,158,166],['50–54',233,148,177,192],['55–59',179,128,186,155],['60–64',92,59,119,96],['65 +',6,7,37,11]]
}
// ATR advance, Jan–Oct 2026, pp. 6 and 10. Numbers and monthly rates per 100,000.
const accidentRows=[
 ['Cataluña',76137,75,196.8,0.19],['Andalucía',75763,90,228.7,0.27],['Madrid',58584,84,158.3,0.23],
 ['Comunitat Valenciana',46624,55,210.2,0.25],['Galicia',23578,34,217.8,0.31],['Euskadi',23319,18,226.6,0.18],
 ['Castilla y León',22280,36,229.6,0.37],['Castilla-La Mancha',20479,40,258.9,0.51],['Canarias',19475,18,206.7,0.19],
 ['Illes Balears',19198,8,314.9,0.13],['Murcia',16128,12,242.5,0.18],['Aragón',15804,20,251.8,0.32],
 ['Navarra',10432,13,333.4,0.42],['Asturias',9434,12,242.4,0.31],['Extremadura',9011,19,231.7,0.49],
 ['Cantabria',5429,15,232.9,0.64],['La Rioja',3796,4,272.4,0.29],['Ceuta',538,0,222.1,0],['Melilla',381,0,153.6,0]
]
const atrTotal=[456390,553,213.9,0.26]
const workTabs=()=>[['partes',tr('Enfermedades profesionales','Lanbide-gaixotasunak')],['accidentes',tr('Accidentes de trabajo','Lan-istripuak')],['osalan',tr('Osalan · Euskadi 2026','Osalan · Euskadi 2026')],['sospecha',tr('Comunicar una sospecha','Susmo bat jakinarazi')]]
let labor={}
function resetLabor(k){
 labor={tab:workTabs().find(x=>x[0]===k)?.[0]||'partes',laborDim:'territory',laborSex:'all',laborMetric:'3',laborArea:'Euskadi',laborVia:'sps',laborOaMode:'summary',laborOaMonth:String(osalan2026.months.at(-1)),laborOaRegion:'3',laborOaKind:'0',laborOaSex:'all',done:new Set()}
}
const dimLabels=()=>[['territory',tr('Territorio','Lurraldea')],['group',tr('Grupo de enfermedad','Gaixotasun-taldea')],['age',tr('Edad en años','Adina urtetan')]]
const sexLabels=()=>[['all',tr('Ambos sexos','Bi sexuak')],['w',tr('Mujeres','Emakumeak')],['m',tr('Hombres','Gizonak')]]
const risks=()=>[tr('Agentes químicos','Agente kimikoak'),tr('Agentes físicos','Agente fisikoak'),tr('Agentes biológicos','Agente biologikoak'),tr('Inhalación de otras sustancias','Beste substantzia batzuk arnastea'),tr('Piel · otras sustancias','Azala · beste substantzia batzuk'),tr('Agentes carcinógenos','Agente kartzinogenoak')]
const metricLabels=()=>[['3',tr('Con baja · tasa mensual','Bajarekin · hileko tasa')],['1',tr('Con baja · número','Bajarekin · kopurua')],['4',tr('Mortales · tasa mensual','Hilgarriak · hileko tasa')],['2',tr('Mortales · número','Hilgarriak · kopurua')]]
const labelFor=(opts,val)=>opts.find(x=>x[0]===val)[1]
const statBlock=items=>'<div class="labor-kpis">'+items.map(([t,n])=>'<div><small>'+esc(t)+'</small><strong>'+esc(n)+'</strong></div>').join('')+'</div>'
function occupationData(dim,sex){
 return partRows[dim].map(([key,m,w,a,b])=>{
  const yes=sex==='m'?m:sex==='w'?w:m+w,no=sex==='m'?a:sex==='w'?b:a+b
  return [dim==='group'?key+' · '+risks()[+key-1]:key,yes,no,yes+no]
 })
}
const workPdf=i=>link(laborSources[i],'CEPROSS '+i+' ↗','mini')
const workHelp=()=>'<div class="actions extras noprint">'+jump('zonas','zonas')+btn('labor:sospecha',icon('lists',17)+tr('Revisar una sospecha','Susmo bat aztertu'),'mini')+quickCard('it-contingencia',tr('Determinar la contingencia','Kontingentzia zehaztea'))+btn('calc:it',icon('calc',17)+tr('Calcular una baja','Baja kalkulatu'),'mini')+'</div>'
function partsView(){
 const dim=labor.laborDim,sex=labor.laborSex
 const rows=occupationData(dim,sex),sums=[1,2,3].map(i=>rows.reduce((s,r)=>s+r[i],0))
 const total=sums[2],yes=tr('Con baja','Bajarekin'),no=tr('Sin baja','Bajarik gabe')
 return '<div class="labor-card box"><div class="eyebrow">CEPROSS · EUSKADI · '+tr('ENERO – NOVIEMBRE 2026','2026ko URTARRILA – AZAROA')+'</div><h2>'+tr('Partes de enfermedad profesional','Lanbide-gaixotasunen agiriak')+'</h2>'+
 '<p>'+tr('Cuenta comunicaciones registradas. Una persona puede tener varios partes.','Erregistratutako jakinarazpenak zenbatzen dira. Pertsona batek hainbat agiri izan ditzake.')+'</p>'+
 '<div class="labor-options">'+select('laborDim',dimLabels(),dim,tr('Desglosar por','Banakapena'))+select('laborSex',sexLabels(),sex,tr('Sexo','Sexua'))+'</div>'+
 statBlock([[tr('Partes en Euskadi','Agiriak Euskadin'),waitNumber(total)],[yes,waitNumber(sums[0])],[no,waitNumber(sums[1])]])+
 '<table class="parts-table"><caption>Euskadi · '+labelFor(sexLabels(),sex)+'</caption><thead><tr><th>'+labelFor(dimLabels(),dim)+'</th><th>'+yes+'</th><th>'+no+'</th><th>'+tr('Total','Guztira')+'</th></tr></thead><tbody>'+
 rows.map(([t,y,n,all])=>'<tr><th scope="row">'+esc(t)+'<div class="share" aria-hidden="true"><i style="width:'+100*y/total+'%"></i><i style="width:'+100*n/total+'%"></i></div></th><td>'+waitNumber(y)+'</td><td>'+waitNumber(n)+'</td><td><b>'+waitNumber(all)+'</b></td></tr>').join('')+'</tbody></table>'+
 '<p class="meta">'+tr('Las barras comparan el volumen de cada fila con el total vasco seleccionado. Los grupos y las edades solo se muestran para todo Euskadi.','Barrek errenkada bakoitza hautatutako EAEko guztizkoarekin alderatzen dute. Taldeak eta adinak EAE osorako soilik erakusten dira.')+'</p>'+
 '<div class="actions extras">'+(dim==='age'?[14,15,16]:[dim==='territory'?13:18]).map(workPdf).join('')+btn('labor:csv',tr('Descargar tabla','Taula deskargatu')+' · CSV','mini noprint')+'</div></div>'+workHelp()
}
function accidentView(){
 const i=+labor.laborMetric,region=labor.laborArea,asRate=i>2
 const printVal=n=>waitNumber(n,i===3?1:i===4?2:0)
 const rows=accidentRows.slice().sort((a,b)=>b[i]-a[i])
 const highest=rows[0][i],v=rows.find(x=>x[0]===region)[i]
 const metric=labelFor(metricLabels(),String(i))
 const population=tr('Accidentes al mes por cada 100.000 trabajadores.','Hileko istripuak 100.000 langileko.')
 return '<div class="labor-card box"><div class="eyebrow">MITES · '+tr('AVANCE ENERO – OCTUBRE 2026','2026ko URTARRILA – URRIA · AURRERAPENA')+'</div><h2>'+tr('Accidentes durante la jornada','Lanaldi barruko istripuak')+'</h2>'+
 '<p>'+tr('Se excluyen los desplazamientos de ida y vuelta al trabajo. Para comparar territorios de distinto tamaño utiliza las tasas.','Lanera joateko eta handik itzultzeko ibilbideak kanpo geratzen dira. Tamaina ezberdineko lurraldeak alderatzeko, erabili tasak.')+'</p>'+
 '<div class="labor-options">'+select('laborMetric',metricLabels(),String(i),tr('Indicador','Adierazlea'))+select('laborArea',accidentRows.map(r=>[r[0],r[0]]).sort((a,b)=>a[0].localeCompare(b[0])),region,tr('Territorio destacado','Nabarmendutako lurraldea'))+'</div>'+
 statBlock([[region,printVal(v)],[tr('España','Espainia'),printVal(atrTotal[i-1])],asRate?[tr('Diferencia de tasas','Tasen aldea'),(v>atrTotal[i-1]?'+':'')+printVal(v-atrTotal[i-1])]:[tr('Peso en España','Espainian duen pisua'),waitNumber(100*v/atrTotal[i-1],1)+' %']])+
 '<h3>'+metric+'</h3><p class="meta">'+(asRate?population:tr('Total acumulado del periodo.','Aldian metatutako guztizkoa.'))+'</p>'+
 '<div class="rank-table">'+rows.map(([t,...vals])=>'<div class="'+(t===region?'regional':'')+'"><span>'+esc(t)+'</span><div aria-hidden="true"><i style="width:'+vals[i-1]*100/highest+'%"></i></div><b>'+printVal(vals[i-1])+'</b></div>').join('')+'</div>'+
 '<p class="meta">'+tr('Las tasas proceden del Ministerio y excluyen las prácticas formativas no remuneradas. Los datos son provisionales.','Ministerioaren tasek ordaindu gabeko prestakuntza-praktikak kanpoan uzten dituzte. Datuak behin-behinekoak dira.')+'</p>'+
 '<div class="actions extras">'+link(laborSources.atr+'#page='+(asRate?10:6),'MITES · PDF · '+(asRate?10:6)+' ↗','mini')+btn('labor:csv',tr('Descargar tabla','Taula deskargatu')+' · CSV','mini noprint')+'</div></div>'+workHelp()
}
function suspectSteps(){
 const sps=labor.laborVia==='sps'
 return [tr('Contrasta la actividad y la exposición con los anexos 1 y 2 del RD 1299/2006.','Alderatu jarduera eta esposizioa 1299/2006 EDaren 1. eta 2. eranskinekin.'),
 sps?tr('Identifica la Inspección Médica de la zona y revisa la interconsulta de Osakidetza.','Identifikatu eremuko Ikuskaritza Medikoa eta berrikusi Osakidetzaren kontsulta arteko agiria.'):tr('Comprueba el conjunto mínimo de datos del servicio de prevención en el canal autorizado de Osalan.','Egiaztatu prebentzio-zerbitzuaren gutxieneko datu multzoa Osalanen kanal baimenduan.'),
 sps?tr('Si faltan datos, pídelos al profesional que comunica la sospecha por el circuito autorizado.','Datuak falta badira, eskatu susmoa jakinarazi duen profesionalari baimendutako bidea erabiliz.'):tr('Verifica que se ha dirigido a la Unidad de Salud Laboral de Osalan.','Egiaztatu Osalaneko Laneko Osasun Unitatera bideratu dela.'),
 sps?tr('Si Inspección mantiene la sospecha, completa la documentación para Osalan. Si la descarta, comunica los motivos por escrito al profesional remitente.','Ikuskaritzak susmoari eusten badio, osatu Osalanerako dokumentazioa. Baztertuz gero, jakinarazi arrazoiak idatziz igorleari.'):tr('Revisa la petición de información adicional y el seguimiento por el circuito profesional.','Berrikusi informazio osagarriaren eskaera eta jarraipena laneko bide baimenduan.')]
}
function suspectView(){
 return '<div class="labor-card box"><div class="eyebrow">EUSKADI · OSALAN</div><h2>'+tr('¿Quién comunica la sospecha?','Nork jakinarazten du susmoa?')+'</h2><p>'+tr('Esta lista ayuda a revisar el circuito. La entidad gestora decide la calificación. Confirma la instrucción vigente antes de tramitar.','Zerrenda honek bidea berrikusten laguntzen du. Erakunde kudeatzaileak erabakitzen du kalifikazioa. Egiaztatu indarreko jarraibidea izapidea egin aurretik.')+'</p>'+
 select('laborVia',[['sps','Osakidetza'],['prevention',tr('Servicio de prevención','Prebentzio-zerbitzua')]],labor.laborVia,tr('Origen','Jatorria'))+
 '<p class="meta">'+tr('Las marcas son temporales. No se envía ninguna comunicación.','Markak aldi baterakoak dira. Ez da jakinarazpenik bidaltzen.')+'</p>'+
 '<div class="checklist">'+suspectSteps().map((t,i)=>'<label><input id="laborStep'+i+'" type="checkbox" '+(labor.done.has(i)?'checked':'')+'>'+t+'</label>').join('')+'</div><div class="sick-top"><b id="laborProgress" role="status">'+reviewCount()+'</b>'+btn('labor:clear',tr('Reiniciar lista','Zerrenda berrabiarazi'),'textbtn')+'</div>'+
 '<div class="actions extras">'+link(laborSources.boe+'#a5','RD 1299/2006 · Art. 5 ↗','mini')+link(laborSources.boe+'#a3','Art. 3 ↗','mini')+link(laborSources.osalan,'Osalan ↗','mini')+link(laborSources.protocol,tr('Instrucción · PDF','Jarraibidea · PDF')+' ↗','mini')+'</div></div><div class="actions extras">'+btn('go:dir',icon('tel',18)+label('dir'),'mini')+quickCard('it-contingencia')+'</div>'
}
function reviewCount(){return labor.done.size+' / '+suspectSteps().length+tr(' revisados',' berrikusita')}
function laborPage(){
 return '<div class="tabs labor-tabs">'+workTabs().map(([k,t])=>btn('labor:'+k,t,labor.tab===k?'sel':'','aria-pressed="'+(labor.tab===k)+'"')).join('')+'</div><div id="laborContent">'+(labor.tab==='sospecha'?suspectView():labor.tab==='accidentes'?accidentView():labor.tab==='osalan'?oaView():partsView())+'</div>'
}
function laborChange(el){
 if(el.id.startsWith('laborStep')){
  labor.done[el.checked?'add':'delete'](Number(el.id.slice(9)))
  $('#laborProgress').textContent=reviewCount()
  return
 }
 labor[el.id]=el.value
 if(el.id==='laborVia')labor.done.clear()
 if(el.id==='laborOaMode')labor.laborOaKind='0'
 render()
 $('#'+el.id).focus({preventScroll:true})
}
function laborCSV(){
 if(labor.tab==='osalan')return oaCSV()
 if(labor.tab==='accidentes'){
  const i=+labor.laborMetric,source=laborSources.atr+'#page='+(i>2?10:6)
  return [['ATR · MITES',tr('Periodo','Aldia'),tr('Indicador','Adierazlea'),i>2?'100 000 / mes':'n','URL'],...accidentRows.slice().sort((a,b)=>b[i]-a[i]).map(row=>[row[0],'2026-01 / 2026-10',labelFor(metricLabels(),labor.laborMetric),String(row[i]).replace('.',','),source])]
 }
 const dim=labor.laborDim,sex=labor.laborSex
 const url=(dim==='age'?[15,16]:[dim==='group'?18:13]).map(k=>laborSources[k]).join(' | ')
 return [['CEPROSS · '+labelFor(dimLabels(),dim),tr('Con baja','Bajarekin'),tr('Sin baja','Bajarik gabe'),tr('Total','Guztira'),tr('Sexo','Sexua'),tr('Periodo','Aldia'),'URL'],...occupationData(dim,sex).map(row=>[...row,labelFor(sexLabels(),sex),'Euskadi · 2026-01 / 2026-11',url])]
}
function laborAction(k){
 if(k==='clear'){labor.done.clear();render();return}
 if(k==='csv'){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+laborCSV().map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  a.download=labor.tab==='osalan'?'IkusMed-Osalan-'+labor.laborOaMode+'-2026-'+labor.laborOaMonth.padStart(2,'0')+'.csv':'IkusMed-'+labor.tab+'-2026.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  return
 }
 if(k===labor.tab&&page==='labor')return
 go('labor',{tab:k})
}
