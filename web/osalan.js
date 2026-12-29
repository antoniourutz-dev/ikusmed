'use strict'
// OSALAN 2026: separate source cuts, no pooling with the IT or CEPROSS series.
const oaModes=()=>[['summary',tr('Resumen comparado','Laburpen alderatua')],['sector',tr('Territorio y sector','Lurraldea eta sektorea')],['cnae',tr('Actividad (CNAE)','Jarduera (JESN)')],['eepp',tr('Enfermedades por grupo y sexo','Gaixotasunak talde eta sexuaren arabera')]]
const oaRegions=()=>['Araba / Álava','Bizkaia','Gipuzkoa','Euskadi']
const oaSectors=()=>tr(['Agricultura, ganadería y pesca','Industria','Construcción','Servicios','Total publicado'],['Nekazaritza, abeltzaintza eta arrantza','Industria','Eraikuntza','Zerbitzuak','Argitaratutako guztizkoa'])
const oaGroup=()=>tr(['Agentes químicos','Agentes físicos','Infecciosas y parasitarias','Inhalación','De la piel','Agentes cancerígenos'],['Agente kimikoak','Agente fisikoak','Infekziosoak eta parasitoek eragindakoak','Arnastearen ondoriozkoak','Azalekoak','Agente kartzinogenoak'])
const oaSummaryLabels=()=>tr(
 ['Accidentes con baja (incluye recaídas)','Nuevos accidentes con baja','Recaídas','Nuevos en jornada','Nuevos in itinere','Araba: nuevos en jornada','Bizkaia: nuevos en jornada','Gipuzkoa: nuevos en jornada','Accidentes sin baja','Enfermedades profesionales con baja','Enfermedades profesionales sin baja','Partes de enfermedad profesional (total)'],
 ['Bajadun istripuak (berrerortzeak barne)','Bajadun istripu berriak','Berrerortzeak','Lanaldiko berriak','In itinere berriak','Araba: lanaldiko berriak','Bizkaia: lanaldiko berriak','Gipuzkoa: lanaldiko berriak','Bajarik gabeko istripuak','Bajadun lanbide-gaixotasunak','Bajarik gabeko lanbide-gaixotasunak','Lanbide-gaixotasunen agiriak (guztira)'])
const oaMonths=()=>tr(['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],['Urtarrila','Otsaila','Martxoa','Apirila','Maiatza','Ekaina','Uztaila','Abuztua','Iraila','Urria','Azaroa','Abendua'])
const oaSource=k=>osalan2026.sources[k].url
const oaMethod='https://www.osalan.euskadi.eus/contenidos/recurso_tecnico/osalan_comun/es_def/adjuntos/nota_metodologica.pdf'
const oaPeriod=(m,mode)=>mode==='cnae'?oaMonths()[m-1]:m===1?oaMonths()[0]:oaMonths()[0]+' – '+oaMonths()[m-1]
const oaValue=x=>x==null?'—':typeof x==='number'?waitNumber(x):String(x)
const oaWarn=t=>t?'<p class="oa-warning" role="note">'+esc(t)+'</p>':''
function oaWarning(mode,d){
 if(mode==='eepp'&&d.issues.eepp.length){
  const n=d.eepp.filter(Boolean).reduce((s,v)=>s+v[5],0)
  return tr('Control editorial: la suma de las filas acumuladas publicadas ('+waitNumber(n)+') no coincide con el resumen ('+waitNumber(d.summary[11][0])+') o falta algún grupo. Conservamos ambos cortes; «—» significa que no hay fila publicada, no cero.','Argitalpen-kontrola: argitaratutako errenkada metatuen batura ('+waitNumber(n)+') ez dator bat laburpenarekin ('+waitNumber(d.summary[11][0])+') edo talderen bat falta da. Bi iturriak bereiz mantentzen dira; «—» ez da zeroa, ez dago argitaratutako errenkadarik.')
 }
 if(['sector','cnae'].includes(mode)&&d.issues[mode].length)return tr('Control editorial: la tabla de este mes contiene discrepancias de suma o concordancia en origen. Las filas afectadas para el territorio seleccionado llevan *; se muestran tal como se publicaron. Contrasta el original antes de utilizar el dato.','Argitalpen-kontrola: hilabete honetako jatorrizko taulan batura edo bat-etortze desadostasunak daude. Hautatutako lurraldeko errenkada eragindunek * dute; argitaratu bezala erakusten dira. Egiaztatu jatorrizkoa datua erabili aurretik.')
 return ''
}
function oaMatrix(){
 const m=+labor.laborOaMonth,mode=labor.laborOaMode,where=+labor.laborOaRegion
 const d=osalan2026.data[m],period=oaPeriod(m,mode)
 const title=oaModes().find(x=>x[0]===mode)[1]
 if(mode==='summary'){
  const labels=oaSummaryLabels()
  return {title,period,where:'Euskadi',headers:[tr('Indicador','Adierazlea'),'2026','2025',tr('Variación','Aldaketa')],
   rows:d.summary.map(([a,b],i)=>[labels[i],a,b,b===0?'—':(a>b?'+':'')+(100*(a-b)/b).toFixed(1).replace('.',',')+' %']),
   count:d.summary[0][0],note:tr('Acumulados comparables del mismo periodo. Los nuevos se desglosan por jornada e in itinere; las recaídas se cuentan aparte. Los partes de enfermedad profesional con baja excluyen los recalificados al cierre como enfermedad común o accidente de trabajo.','Aldi bereko metatu alderagarriak. Berriak lanaldikoak eta in itinere bereizten dira; berrerortzeak aparte zenbatzen dira. Bajadun lanbide-gaixotasunen agiriek itxieran gaixotasun arrunt edo lan-istripu gisa birkalifikatutakoak baztertzen dituzte.')}
 }
 if(mode==='eepp'){
  const sex=labor.laborOaSex,idx=sex==='m'?0:sex==='w'?1:2
  const rows=d.eepp.map((v,i)=>[oaGroup()[i],v?.[idx]??null,v?.[idx+3]??null])
  return {title,period,where:'Euskadi · '+labelFor(sexLabels(),sex),headers:[tr('Grupo de enfermedad','Gaixotasun-taldea'),tr('Mes','Hilabetea'),tr('Acumulado','Metatua')],rows,
   note:tr('Partes comunicados, no personas. La tabla de grupos aplica la exclusión indicada por Osalan y no separa con/sin baja. No se suma a la serie CEPROSS del Ministerio.','Jakinarazitako agiriak dira, ez pertsonak. Taldeen taulak Osalanek adierazitako bazterketa aplikatzen du eta ez du bajarekin/bajarik gabe bereizten. Ez da Ministerioko CEPROSS serieari gehitzen.')}
 }
 const selected=+labor.laborOaKind, labels=mode==='sector'?oaSectors():osalan2026.cnaeLabels.map(([code,label])=>code.padStart(2,'0')+' · '+label).concat([tr('Total publicado','Argitaratutako guztizkoa')])
 const types=mode==='sector'?tr(['Traumáticos','No traumáticos'],['Traumatikoak','Ez-traumatikoak']):tr(['En jornada','In itinere'],['Lanaldian','In itinere'])
 const entries=d[mode][where].map((v,i)=>({i,values:[labels[i],...v.slice(selected*4,selected*4+4)],issues:d.issues[mode].filter(x=>x[0]===where&&x[1]===i)}))
 const total=entries.pop()
 if(mode==='cnae')entries.sort((a,b)=>b.values[4]-a.values[4]||a.i-b.i)
 entries.push(total)
 return {title:title+' · '+types[selected],period,where:oaRegions()[where],headers:[mode==='sector'?tr('Sector','Sektorea'):'CNAE / JESN',tr('Leves','Arinak'),tr('Graves','Larriak'),tr('Mortales','Hilgarriak'),tr('Total publicado','Argitaratutako guztizkoa')],
   rows:entries.map(x=>x.issues.length?[x.values[0]+' *',...x.values.slice(1)]:x.values),count:total.values[4],
   note:mode==='sector'?tr('Accidentes nuevos acumulados, incluidos los in itinere. La clasificación traumático/no traumático es independiente de la distinción jornada/in itinere. No incluye recaídas.','Metatutako istripu berriak, in itinere barne. Traumatiko/ez-traumatiko sailkapena lanaldiko/in itinere bereizketatik independentea da. Berrerortzerik ez.'):tr('Accidentes nuevos registrados durante el mes elegido. No incluye recaídas. Volúmenes, no tasas de riesgo.','Hautatutako hilabetean erregistratutako istripu berriak. Berrerortzerik ez. Kopuruak dira, ez arrisku-tasak.')+(eu?' Iturriaren gaztelaniazko deskribapenak ageri dira, euskarazko CSVko izenak hutsik daudelako.':'')}
}
function oaView(){
 const mode=labor.laborOaMode,m=+labor.laborOaMonth, d=osalan2026.data[m],table=oaMatrix()
 const controls=select('laborOaMode',oaModes(),mode,tr('Vista','Ikuspegia'))+select('laborOaMonth',osalan2026.months.map(n=>[String(n),oaMonths()[n-1]+' '+osalan2026.year]),String(m),tr('Mes de referencia','Erreferentziazko hilabetea'))+
 (['sector','cnae'].includes(mode)?select('laborOaRegion',oaRegions().map((n,i)=>[String(i),n]),labor.laborOaRegion,tr('Territorio','Lurraldea'))+select('laborOaKind',(mode==='sector'?tr(['Traumáticos','No traumáticos'],['Traumatikoak','Ez-traumatikoak']):tr(['En jornada','In itinere'],['Lanaldian','In itinere'])).map((n,i)=>[String(i),n]),labor.laborOaKind,tr('Tipo de accidente','Istripu mota')):mode==='eepp'?select('laborOaSex',sexLabels(),labor.laborOaSex,tr('Sexo','Sexua')):'')
 const warning=oaWarn(oaWarning(mode,d))
 const kpis=mode==='summary'?statBlock([[tr('Accidentes con baja','Bajadun istripuak'),waitNumber(d.summary[0][0])],[tr('Nuevos accidentes','Istripu berriak'),waitNumber(d.summary[1][0])],[tr('Partes EP','LG agiriak'),waitNumber(d.summary[11][0])]]):''
 const summary=mode==='summary'?'<details class="oa-trend"><summary>'+tr('Evolución mensual acumulada (2026 y 2025)','Hileko bilakaera metatua (2026 eta 2025)')+'</summary><table class="parts-table oa-table"><caption>'+tr('Nuevos accidentes con baja · acumulados','Bajadun istripu berriak · metatuak')+'</caption><thead><tr><th scope="col">'+tr('Mes','Hilabetea')+'</th><th scope="col">2026</th><th scope="col">2025</th></tr></thead><tbody>'+osalan2026.months.map(n=>'<tr><th scope="row">'+oaMonths()[n-1]+'</th>'+osalan2026.data[n].summary[1].map(x=>'<td>'+waitNumber(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>':''
 return '<section class="labor-card box oa-panel"><div class="eyebrow">OSALAN · OPEN DATA EUSKADI · '+tr('AVANCE 2026','2026 · AURRERAPENA')+'</div><h2>'+tr('Salud laboral en Euskadi · datos de 2026','Laneko osasuna Euskadin · 2026ko datuak')+'</h2><p>'+tr('Edición de las tablas: 12/12/2026. Datos registrados, no diagnósticos individuales; no equivalen a todas las bajas médicas.','Taulen edizioa: 2026/12/12. Erregistratutako datuak dira, ez banakako diagnostikoak; ez dira baja mediko guztiak.')+'</p><div class="labor-options">'+controls+'</div>'+kpis+
 '<h3>'+esc(table.title+' · '+table.where+' · '+table.period)+'</h3>'+warning+'<p class="meta">'+table.note+'</p><div class="oa-table-region" tabindex="0" role="region" aria-label="'+esc(table.title)+'"><table class="parts-table oa-table"><thead><tr>'+table.headers.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+table.rows.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+esc(oaValue(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+summary+
 '<div class="actions extras">'+link(oaSource(mode),tr('Tabla oficial · Osalan','Taula ofiziala · Osalan')+' ↗','mini')+link(oaMethod,tr('Metodología','Metodologia')+' ↗','mini')+btn('labor:csv',tr('Descargar tabla','Taula deskargatu')+' · CSV','mini noprint')+'</div></section>'+workHelp()
}
function oaCSV(){
 const t=oaMatrix(),mode=labor.laborOaMode,d=osalan2026.data[+labor.laborOaMonth]
 return [[...t.headers,tr('Territorio y selección','Lurraldea eta hautapena'),tr('Periodo','Aldia'),tr('Serie','Seriea'),tr('Estado','Egoera'),tr('Nota metodológica','Ohar metodologikoa'),tr('Edición de las tablas','Taulen edizioa'),'URL'],...t.rows.map(r=>[...r.map(v=>v==null?'':v),t.where,t.period+' 2026',t.title,d.issues[mode].length?tr('Revisar discrepancias de origen','Jatorrizko desadostasunak berrikusi'):tr('Avance','Aurrerapena'),t.note+' '+oaWarning(mode,d),osalan2026.sourceEdition,oaSource(mode)])]
}
