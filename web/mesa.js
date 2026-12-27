'use strict'
const cardWaitIds=['ges-cirugia','ges-espera','ges-cardio','ges-cita','seg-espera','ges-demoras']
const calendarIds=['ges-meses','ges-fiestas','ges-alzada','ges-reposicion','ges-audiencia','ges-subsanar','ges-plazo','ges-reg']
const waitLink=()=>jump('espera','espera')
const calendarLink=()=>btn('territorial',icon('calendar',17)+tr('Plazos y festivos','Epeak eta jaiegunak'),'mini')
function crossLinks(c){
 if(cardWaitIds.includes(c.id))return waitLink()
 if(calendarIds.includes(c.id))return calendarLink()
 if(c.area==='der')return jump('der','der')
 return ''
}
function shortcuts(q){
 if(!q||outside(q)||missingYear(q)||sensitive(q))return ''
 const n=norm(q)
 let actions=''
 if((!area||area==='ges')&&/listas? (de )?espera|demora|itxaron|atzerapen|espera.*(cirug|consulta|prueba)|espera quirurg/.test(n))actions+=waitLink()
 if((!area||area==='ges')&&/festivo|inhabil|jaiegun|egun baliodun|computo|plazo.*mes|recurso.*(alzada|reposicion)|dias habiles/.test(n))actions+=calendarLink()
 return actions?'<div class="actions extras">'+actions+'</div>':''
}
function frontDoor(){
 const tasks=[
  ['go:guide','guide',label('guide'),tr('Elegir el trámite','Izapidea aukeratu')],
  ['territorial','calendar',tr('Plazos y festivos','Epeak eta jaiegunak'),tr('Gipuzkoa y sede vasca','Gipuzkoa eta EAEko egoitza')],
  ['go:catalog','book',label('catalog'),tr('Visados y productos','Bisatuak eta produktuak')],
  ['go:der','der',label('der'),tr('Documentación y quejas','Agiriak eta kexak')]
 ]
 return '<div class="desk-links">'+tasks.map(([a,i,t,s])=>btn(a,badge(i,22)+'<span><b>'+t+'</b><small>'+s+'</small></span>','box')).join('')+'</div>'
}
function waitTeaser(){
 const r=waitingSeries.at(-1),points=waitingSeries.map(x=>x.parts[0][0])
 return '<section>'+heading(label('espera'),btn('go:espera',tr('Comparar','Alderatu')+' →','textbtn'))+
 '<div class="box teaser"><small>OSAKIDETZA · '+waitDate(latestWait)+'</small><h3>'+tr('Demora quirúrgica media','Kirurgiako batez besteko atzerapena')+'</h3>'+
 '<div class="teaser-flex"><strong>'+waitNumber(r.parts[0][0][2],2)+' <small>'+tr('días','egun')+'</small></strong>'+waitSpark(points,latestWait)+'</div>'+
 '<div>'+[0,3,5].map((t,i)=>btn('waittab:'+waitTabs[i],'<span>'+waitType(i)+'</span><b>'+waitNumber(r.parts[t][0][1])+' '+(i?tr('citas','hitzordu'):tr('pacientes','paziente'))+' ›</b>','stat-link')).join('')+'</div></div></section>'
}
function homeBody(){
 const changes=cards.filter(c=>checksFor(c).some(k=>statusMap[k]?.changed))
 return '<div id="homebody">'+frontDoor()+
 '<div class="desk-grid"><section>'+heading(tr('Consultas frecuentes','Ohiko kontsultak'),btn('go:all',tr('Ver todas','Ikusi guztiak')+' →','textbtn'))+rows(hot.map(k=>byId[k]))+
 (recents.length?heading(tr('Vistas en esta sesión','Saio honetan ikusitakoak'),btn('clear',tr('Limpiar','Garbitu'),'textbtn'))+rows(recents.slice(0,4).map(k=>byId[k])):'')+
 heading(tr('Guías por tema','Gaiaren araberako gidak'))+quickPaths()+'</section>'+
 '<div>'+waitTeaser()+heading(tr('Revisión de fuentes','Iturrien berrikuspena'))+'<div class="box source-status">'+
 btn('go:live',icon('live',21)+'<span><b>'+tr('Contrastar con el organismo','Erakundearekin egiaztatu')+'</b><small>BOE · Euskadi · CIMA · BIFIMED</small></span>›')+
 btn('go:mapa',icon('normas',21)+'<span><b>'+label('mapa')+'</b><small>'+tr('De cada norma a sus fichas','Arau bakoitzetik fitxetara')+'</small></span>›')+
 (changes.length?btn('go:live',icon('flag',20)+changes.length+tr(' fichas con posible cambio',' fitxa, balizko aldaketekin'),'urgent'):'')+
 '</div></div></div><details class="desk-more"><summary>'+tr('Más herramientas y accesos profesionales','Tresna gehiago eta profesionalentzako sarbideak')+'</summary>'+strip()+toolsPanel()+'</details></div>'
}
function indexNorms(){
 const words=searchWords(filter).map(w=>w==='articulo'||w==='artikulua'?'art':w)
 if(sensitive(filter))return block()
 const grouped=new Map()
 for(const c of cards){
  if(area&&area!==c.area)continue
  for(const [k,t,h] of c.refs){
   const s=src[k]
   if(s.kind!=='norma')continue
   const ref=norm([s.title,s.org,t,h,boeId(k),label(c.area),c.q,c.eu.q,c.keys,({it1:'LGSS',proc:'lpac lpacap',cen8:'lpac lpacap',hc:'autonomía',lopd:'lopdgdd',it4:'lrjs'})[k]].join(' '))
   if(!words.every(w=>/^\d+$/.test(w)?ref.split(' ').includes(w):ref.includes(w)))continue
   if(!grouped.has(s.url))grouped.set(s.url,{s,items:new Map(),arts:new Map(),change:false})
   const g=grouped.get(s.url)
   g.items.set(c.id,c)
   if(boeId(k)&&/^#a\d+(?:-\d+)?$/.test(h))g.arts.set(h,k)
   if(statusMap['boe/'+canonical(k)]?.changed)g.change=true
  }
 }
 const list=[...grouped.values()].sort((a,b)=>Number(b.change)-Number(a.change)||b.items.size-a.items.size||a.s.title.localeCompare(b.s.title))
 return heading(list.length+tr(' normas con fichas',' arau fitxekin'))+(list.length?list.map(({s,items,arts,change})=>
 '<details class="law-map box" '+(list.length===1?'open':'')+'><summary><span>'+esc(s.title)+'<small>'+esc(s.org)+' · '+items.size+tr(' fichas',' fitxa')+(change?' · '+tr('Posible cambio','Balizko aldaketa'):'')+'</small></span></summary>'+
 '<div class="actions extras">'+link(ext(s.id),tr('Abrir fuente','Ireki iturria')+' ↗','mini')+(volumes.some(v=>v.id===s.id)?btn('volume:'+s.id,label('normas'),'mini'):'')+'</div>'+
 (arts.size?'<details><summary>'+tr('Consultar artículos del BOE','Kontsultatu BOEko artikuluak')+' · '+arts.size+'</summary>'+[...arts].sort((a,b)=>Number(a[0].slice(2))-Number(b[0].slice(2))).map(([h,id])=>remoteArticle(id,h)).join('')+'</details>':'')+
 rows([...items.values()])+'</details>').join(''):info(tr('Sin coincidencias en las referencias seleccionadas.','Ez dago emaitzarik hautatutako erreferentzietan.')))
}
function mapPage(){
 return '<div class="actions">'+jump('normas','book')+jump('sources','sources')+jump('live','live')+'</div>'+
 info(tr('Busca por norma, artículo o tema. Abre una norma para ver las fichas que la citan. Los avisos del BOE reflejan comprobaciones manuales en este navegador.','Bilatu araua, artikulua edo gaia. Ireki araua zein fitxatan aipatzen den ikusteko. BOEko oharrak nabigatzaile honetan eskatutako egiaztapenei dagozkie.'))+
 '<div class="controls">'+input('filter',tr('Ej. Ley 39/2015, LGSS, consentimiento','Adib. 39/2015, LGSS, baimena'),filter)+areaSelect()+'</div><div id="out">'+indexNorms()+'</div>'
}
