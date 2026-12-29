'use strict'
const cardWaitIds=['ges-cirugia','ges-espera','ges-cardio','ges-cita','seg-espera','ges-demoras']
const calendarIds=['ges-meses','ges-fiestas','ges-alzada','ges-reposicion','ges-audiencia','ges-subsanar','ges-plazo','ges-reg']
const waitLink=()=>jump('espera','espera')
const calendarLink=()=>btn('territorial',icon('calendar',17)+tr('Plazos y festivos','Epeak eta jaiegunak'),'mini')
function crossLinks(c){
 if(c.area==='it')return jump('seguridad','seguridad')+ssJump('contacto',tr('Contactar con el INSS','GSINekin harremanetan jarri'))
 if(['cen-profesionales','cen-evaluacion'].includes(c.id))return jump('colegiados','colegiados')
 if(cardWaitIds.includes(c.id))return waitLink()
 if(calendarIds.includes(c.id))return calendarLink()
 if(c.area==='der')return jump('der','der')
 return ''
}
function shortcuts(q){
 if(!q||outside(q)||missingYear(q)||sensitive(q))return ''
 const n=norm(q)
 let actions=''
 if(/seguridad social|gizarte segurantza|\b(inss|gsin|tgss|caiss)\b|pago directo|cita previa|subsidio|prestacion.*baja|cuanto (cobr|pag)|zenbat kobr/.test(n)){
  actions+=/cita|telefono|llamar|contact|oficina|horario|hitzordu|tgss|caiss/.test(n)?ssJump('contacto',tr('Teléfonos y cita · Seguridad Social','Telefonoak eta hitzordua · Gizarte Segurantza')):jump('seguridad','seguridad')
  if(/cuanto|subsidio|simula|zenbat/.test(n))actions+=ssJump('subsidio',tr('Calcular subsidio','Kalkulatu subsidioa'))
 }
 if(/absentismo|prevalencia|incidencia|baja.*(provincia|zona|territorio|euskadi|gipuzkoa|alava|bizkaia|lurralde)|estadistica.*(baja|incapacidad| it)|datos.*baja|bajak.*datu/.test(n))actions+=jump('zonas','zonas')
 if(/colegia|colegio.*medic|registro.*profesional|buscar.*medic|medik.*bilatu|elkargo|icoma|cgcom|comgi|\bcmb\b/.test(n))actions+=jump('colegiados','colegiados')
 if((!area||area==='it')&&/calcula.*(baja|incapacidad| it)|dias de baja|baja medica|baja laboral|partes? de confirmacion|baja.*(kalkul|egun)|berrespen agiri/.test(n))actions+=btn('calc:it',icon('calc',17)+tr('Calcular una baja','Baja kalkulatu'),'mini')
 if((!area||area==='it')&&/cepross|osalan|salud laboral|enfermedad(es)? profesional|sospecha.*laboral|accidentes? (de trabajo|laboral)|laneko (osasun|istripu|gaixotasun)|lanbide gaixotasun/.test(n))actions+=btn('labor:'+(/accidente|istripu/.test(n)?'accidentes':/sospecha|susmo/.test(n)?'sospecha':'partes'),icon('it',17)+label('labor'),'mini')
 if((!area||area==='ges')&&/listas? (de )?espera|demora|itxaron|atzerapen|espera.*(cirug|consulta|prueba)|espera quirurg/.test(n))actions+=waitLink()
 if((!area||area==='ges')&&/festivo|inhabil|jaiegun|egun baliodun|computo|plazo.*mes|recurso.*(alzada|reposicion)|dias habiles/.test(n))actions+=calendarLink()
 return actions?'<div class="actions extras">'+actions+'</div>':''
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
 '<div class="ss-quick">'+ssJump('tramites',label('seguridad'),'textbtn')+ssJump('contacto',tr('Teléfonos y cita','Telefonoak eta hitzordua'),'textbtn')+btn('go:zonas',icon('zonas',17)+label('zonas'),'textbtn')+'</div>'+
 '<div class="desk-grid"><section>'+heading(tr('Consultas frecuentes','Ohiko kontsultak'),btn('go:all',tr('Ver todas','Ikusi guztiak')+' →','textbtn'))+rows(hot.map(k=>byId[k]))+
 (recents.length?heading(tr('Vistas en esta sesión','Saio honetan ikusitakoak'),btn('clear',tr('Limpiar','Garbitu'),'textbtn'))+rows(recents.slice(0,4).map(k=>byId[k])):'')+
 heading(tr('Guías por tema','Gaiaren araberako gidak'))+quickPaths()+'</section>'+
 '<div>'+waitTeaser()+heading(tr('Revisión de fuentes','Iturrien berrikuspena'))+'<div class="box source-status">'+
 btn('go:colegiados',icon('colegiados',21)+'<span><b>'+label('colegiados')+'</b><small>'+tr('Nombre y número de colegiación','Izena eta elkargokide-zenbakia')+'</small></span>›')+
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
   const ref=norm([s.title,s.org,t,h,boeId(k),label(c.area),c.q,c.eu.q,c.keys,lawAliases(k)].join(' '))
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
