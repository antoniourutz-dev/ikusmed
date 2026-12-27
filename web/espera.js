'use strict'
// Separate series by table. No hospital-by-specialty intersections in these reports.
const waitTabs=['cirugia','consultas','pruebas']
const waitTables=[[0,1,2],[3,4],[5,6]]
const waitPages=[3,4,4,5,6,7,7]
const waitType=i=>[tr('Cirugía','Kirurgia'),tr('Consultas externas','Kanpo-kontsultak'),tr('Pruebas','Probak')][i]
const waitGroup=i=>[0,3,5].includes(i)?tr('Organización','Erakundea'):i===2?tr('Proceso','Prozesua'):i===6?tr('Tipo de prueba','Proba mota'):tr('Servicio','Zerbitzua')
const latestWait=waitingSeries.length-1
const waitState={section:0,table:0,period:latestWait,scope:'all',name:'Osakidetza',order:'source'}
const inGip=name=>/^(DONOSTI|ZUMARRAGA|BIDASOA|MENDARO|ALTO DEBA|OSI (BIDASOA|DONOSTIALDEA|DEBA(BARRENA|GOIENA)|GOIERRI-UROLA GARAIA)|RED DE SALUD MENTAL GIPUZKOA)$/.test(name)
const waitNumber=(v,d=0)=>new Intl.NumberFormat('es-ES',{useGrouping:'always',minimumFractionDigits:d,maximumFractionDigits:d}).format(v)
const waitDate=n=>fmt(dateVal(waitingSeries[n].date))
const waitDiff=(file,table)=>file.parts[table][0][1]-file.parts[table].slice(1).reduce((s,x)=>s+x[1],0)
const waitUnit=()=>waitState.section?tr('Citas','Hitzorduak'):tr('Pacientes','Pazienteak')
function waitName(s){
 if(['Osakidetza','HUA','TAC'].includes(s))return s
 if(/^(OSI |HOSPITAL |ALTO DEBA|SAN ELOY|RED DE SALUD MENTAL)/.test(s))
  return s.replace(/\p{L}+/gu,w=>w==='OSI'?w:w==='DE'?'de':w[0]+w.slice(1).toLowerCase())
 return s[0]+s.slice(1).toLowerCase().replace(/\bmmii\b/g,'MMII')
}
function resetWait(tabId,part){
 const section=Math.max(0,waitTabs.indexOf(tabId))
 const table=waitTables[section].find(i=>String(i)===part)??waitTables[section][0]
 Object.assign(waitState,{section,table,period:latestWait,scope:'all',name:'Osakidetza',order:'source'})
}
function waitRows(){
 const {period,table,scope,order}=waitState
 const rows=waitingSeries[period].parts[table].slice(1).filter(([n])=>scope==='all'||inGip(n))
 if(order==='delay'||order==='volume'){
  const c=order==='delay'?2:1
  rows.sort((a,b)=>b[c]-a[c])
 }
 return rows
}
function waitSpark(rows,period=waitState.period){
 const max=Math.max(1,...rows.map(row=>row?.[2]||0))
 return '<div class="wait-bars">'+rows.map((r,i)=>'<div class="'+(i===period?'current':'')+'"><b>'+(r?waitNumber(r[2],2):'—')+'</b><div><i style="height:'+(r?100*r[2]/max:0)+'%"></i></div><small>'+waitingSeries[i].date.slice(5,7)+'/'+waitingSeries[i].date.slice(2,4)+'</small></div>').join('')+'</div>'
}
function waitChart(){
 const {name,period,table}=waitState
 const series=waitingSeries.map(s=>s.parts[table].find(row=>row[0]===name))
 const point=series[period],prev=series[period-1]
 const delta=prev?Math.round((point[2]-prev[2])*100)/100:null
 const unit=waitState.section?tr(point[1]===1?'cita':'citas','hitzordu'):tr(point[1]===1?'paciente':'pacientes','paziente')
 return '<div class="wait-chart"><div><small>'+waitDate(period)+'</small><h2>'+esc(waitName(name))+'</h2><strong>'+waitNumber(point[2],2)+' <small>'+tr('días','egun')+'</small></strong><p>'+tr('Demora media','Batez besteko atzerapena')+' · '+waitNumber(point[1])+' '+unit+'</p>'+
 (delta===null?'':'<p class="diff">'+(delta>0?'+':'')+waitNumber(delta,2)+tr(' días desde ',' egun · ')+waitDate(period-1)+'</p>')+
 (name==='Osakidetza'?'':btn('waitrow:0',tr('Volver a Osakidetza','Itzuli Osakidetzara'),'textbtn'))+'</div><div><small>'+tr('Evolución de la demora media en días','Batez besteko atzerapenaren bilakaera egunetan')+'</small>'+waitSpark(series)+'</div></div>'+
 (series.some(r=>!r)?info(tr('La raya indica que esta categoría no aparece desglosada en ese informe.','Marrak adierazten du kategoria hori ez dela bereizita agertzen txosten horretan.')):'')+
 (/^RESTO |^Otras /i.test(name)?info(tr('Las categorías agrupadas pueden cambiar de composición entre informes.','Multzoen osaera alda daiteke txosten batetik bestera.')):'')
}
function waitTable(){
 const {period,table,name,scope}=waitState,report=waitingSeries[period]
 const diff=waitDiff(report,table),all=report.parts[table],list=waitRows()
 const max=Math.max(1,...list.map(x=>x[2]))
 return (diff?info(tr('En esta tabla del PDF, las filas suman ','PDFko taula honetako errenkaden batura ')+waitNumber(all[0][1]-diff)+tr(' y el total publicado es ',' da eta argitaratutako guztizkoa ')+waitNumber(all[0][1])+tr('. Diferencia de ','. Aldea ')+waitNumber(diff)+tr('. Se conservan ambas cifras.',' da. Bi zifrak mantendu dira.'),true):'')+
 '<table class="wait-table"><caption>'+waitGroup(table)+' · '+(scope==='gip'?'Gipuzkoa':'Euskadi')+' · '+waitDate(period)+'</caption><thead><tr><th scope="col">'+tr('Ver evolución','Ikusi bilakaera')+'</th><th scope="col">'+waitUnit()+'</th><th scope="col">'+tr('Días de media','Egunak batez beste')+'</th></tr></thead><tbody>'+
 list.map(r=>'<tr><th scope="row">'+btn('waitrow:'+all.indexOf(r),esc(waitName(r[0])),'','aria-pressed="'+(name===r[0])+'"')+'</th><td>'+waitNumber(r[1])+'</td><td><span><i style="width:'+100*r[2]/max+'%"></i></span>'+waitNumber(r[2],2)+'</td></tr>').join('')+'</tbody></table>'
}
function waitPage(){
 const {section,table,period,scope,order}=waitState
 const file=waitingSeries[period],pageNo=waitPages[table]
 const options=waitTables[section].map(i=>[i+'',waitGroup(i)])
 const byOrg=waitTables[section][0]===table
 return '<div class="tabs">'+waitTabs.map((t,i)=>btn('waittab:'+t,waitType(i),section===i?'sel':'','aria-pressed="'+(section===i)+'"')).join('')+'</div>'+
 '<div class="wait-select noprint">'+select('waitperiod',waitingSeries.map((r,i)=>[i+'',waitDate(i)]).reverse(),period+'',tr('Corte','Data'))+select('waittable',options,table+'',tr('Desglose','Banakapena'))+
 (byOrg?select('waitscope',[['all',tr('Todo Euskadi','Euskadi osoa')],['gip','Gipuzkoa']],scope,tr('Organizaciones','Erakundeak')):'')+select('waitorder',[['source',tr('Orden del PDF','PDFaren ordena')],['delay',tr('Mayor demora','Atzerapen handiena')],['volume',waitUnit()+' ↓']],order,tr('Ordenar','Ordenatu'))+'</div>'+
 '<div id="waitdetail" tabindex="-1" aria-live="polite">'+waitChart()+'</div>'+
 '<div class="actions extras">'+link(ext(file.id,'#page='+pageNo),'Osakidetza · PDF · '+tr('p. ','or. ')+pageNo+' ↗','mini')+btn('waitcsv',tr('Exportar tabla · CSV','Esportatu taula · CSV'),'mini')+quickCard('ges-demoras',tr('Cómo interpretar los datos','Datuak nola interpretatu'))+'</div>'+
 '<p class="meta">'+tr('Cada fila abre su evolución. Los servicios y procesos corresponden a todo Euskadi. Las medias no determinan la espera individual ni un derecho a reintegro.','Errenkada bakoitzak bere bilakaera erakusten du. Zerbitzu eta prozesuak Euskadi osokoak dira. Batezbestekoek ez dute banakako itxaronaldia edo itzulketarako eskubidea zehazten.')+'</p>'+
 (section===0?'<details><summary>'+tr('Pacientes por encima de los umbrales · Osakidetza','Mugak gainditu dituzten pazienteak · Osakidetza')+'</summary><div class="results">'+file.over.map((n,i)=>dataRow([tr('Más de 180 días','180 egun baino gehiago'),tr('Oncología · más de 30 días','Onkologia · 30 egun baino gehiago'),tr('Cardiaca · más de 90 días','Bihotzekoa · 90 egun baino gehiago')][i],waitNumber(n))).join('')+'</div>'+link(ext(file.id,'#page=3'),'PDF · 3 ↗','mini')+'</details>':'')+
 waitTable()+heading(tr('Garantías y trámites','Bermeak eta izapideak'))+rows((section?['ges-cardio','ges-cita']:['ges-cirugia','ges-espera','seg-espera']).map(k=>byId[k]))+
 heading(tr('Informes y actualizaciones','Txostenak eta eguneratzeak'))+info(tr('Cuatro informes incorporados manualmente. Comprueba en Osakidetza si hay una edición posterior.','Lau txosten eskuz sartu dira. Egiaztatu Osakidetzan edizio berriagoa dagoen.'))+controlLine('gv/wait')+'<div class="actions">'+waitingSeries.map((v,i)=>link(ext(v.id,'#page='+pageNo),waitDate(i)+' ↗','mini')).join('')+'</div>'
}
function waitAction(a,b){
 if(a==='waittab')return go('espera',{tab:b})
 if(a==='waitrow'){
  const s=waitState
  s.name=waitingSeries[s.period].parts[s.table][+b][0]
  render()
  const pane=$('#waitdetail')
  pane.focus({preventScroll:true})
  pane.scrollIntoView({block:'nearest'})
 }
 if(a==='waitcsv'){
  const {period,table,section,scope}=waitState,file=waitingSeries[period]
  const data=[['Fecha','Lista','Ámbito',waitGroup(table),waitUnit(),'Demora media (días)','Fuente','Diferencia total menos filas (tabla completa)'],...waitRows().map(r=>[file.date,waitType(section),scope==='gip'?'Gipuzkoa':'Euskadi',r[0],r[1],r[2].toFixed(2).replace('.',','),ext(file.id,'#page='+waitPages[table]),waitDiff(file,table)])]
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  a.download='IkusMed-'+waitTabs[section]+'-'+table+'-'+scope+'-'+file.date+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
function waitChange(id,value){
 const s=waitState
 if(id==='waitperiod')s.period=+value
 if(id==='waitorder')s.order=value
 if(id==='waittable'){s.table=+value;s.scope='all';s.name='Osakidetza';history.replaceState(null,'','#espera/'+waitTabs[s.section]+'/'+s.table)}
 if(id==='waitscope')s.scope=value
 if(s.name!=='Osakidetza'&&!waitRows().some(r=>r[0]===s.name))s.name='Osakidetza'
 if(id==='waitscope'&&s.scope==='gip'&&s.name==='Osakidetza')s.name=waitRows().find(r=>r[0].includes('DONOSTI'))[0]
 render()
 $('#'+id).focus({preventScroll:true})
}
