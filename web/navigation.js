'use strict'
const essential=['home','guide','calc','saved']
const sectionsNav=[
 ['it','Bajas y ayudas','Bajak eta laguntzak',['it','seguridad','ayu','rei']],
 ['der','Derechos y trámites','Eskubideak eta izapideak',['der','seg','dva','ges','atencion','lists','all']],
 ['services','Centros y productos','Zentroak eta produktuak',['dir','colegiados','services','cen','conciertos','derivaciones','catalog','visado','far','ort','ortocircuito','pro']],
 ['espera','Datos de salud','Osasun-datuak',['zonas','labor','espera','live']],
 ['book','Normas y recursos','Arauak eta baliabideak',['novedades','aprendizaje','mapa','normas','sources','tools','review']]
]
const menuNames={novedades:['Novedades y cambios','Berrikuntzak eta aldaketak'],atencion:['Atención administrativa','Administrazio-arreta'],derivaciones:['Circuito de derivaciones','Deribazioen ibilbidea'],ortocircuito:['Circuito de ortoprótesis','Ortoprotesien ibilbidea'],visado:['Circuito de visado','Bisatuaren ibilbidea'],it:['Bajas y altas médicas','Bajak eta altak'],ayu:['Ayudas y copago','Laguntzak eta koordainketa'],live:['Verificar fuentes','Iturriak egiaztatu'],dir:['Teléfonos y oficinas','Telefonoak eta bulegoak'],review:['Fichas para revisar','Berrikusteko fitxak'],lists:['Qué documentos pedir','Eskatu beharreko agiriak']}
const tags={aprendizaje:'acogida aprendizaje formacion casos ficticios practica glosario evaluacion termino harrera ikaskuntza prestakuntza alegiazko kasuak praktika glosarioa',novedades:'novedades cambios normativa fuente version redaccion comparador articulo vigencia berrikuntzak aldaketak araudia iturria alderatu',atencion:'atencion administrativa telefono mostrador consultas guiones formulario orientacion ciudadano administrazio arreta telefonoa inprimakia',derivaciones:'derivacion concierto centro concertado orden asistencia autorizacion previa osi reintegro logopedia deribazio itunpeko zentro baimen',ortocircuito:'ortoprotesis equivalencias codigo anterior actual renovacion visado imf aportacion ortoprotesiak baliokidetasun kode berritzea',visado:'visado circuito medicamento codigo nacional cn cima bifimed prescripcion bisatu ibilbide farmazia kn kode nazionala',seguridad:'inss gsin cita telefono contactar seguridad social tgss tesoreria subsidio pension cobro pago baja alta formularios certificado recaida reclamacion medico prestaciones hitzordua baja gizarte segurantza kotizazioa',zonas:'estadistica datos bajas medicas por zonas territorios provincias incidencia prevalencia duracion absentismo mutuas gipuzkoa bizkaia alava araba euskadi indicadores it abe lurraldeak estatistikak datuak iraupena',colegiados:'colegio colegiacion colegiada colegiadas medica numero nombre apellido registro profesionales habilitacion icoma cgcom comgi cmb elkargokide elkargoa medikua zenbakia izena abizena araba alava bizkaia gipuzkoa',it:'it abe recaida inss mutua partes confirmacion',calc:'baja fecha it epe baja alta plazo dia dias calendarios festivos jaiegun copago contar',der:'historia queja kexa reclamacion consentimiento',labor:'partes accidentes trabajo enfermedades profesionales istripu lanbide gaixotasun cepross osalan estadistica',mapa:'boe ley legislacion articulos lege',far:'farmacia receta bisatu',dir:'telefono contacto ortopedia direccion oficinas helbidea osakidetza sapu peaz centros salud ospitale osasun zentro',conciertos:'derivaciones',espera:'demora cirugia itxaron citas',saved:'favoritos gogokoak',guide:'duda como empiezo paso a paso laguntza',catalog:'visado productos dieteticos ortoprotesis',lists:'lista requisitos papeles agiriak',ges:'recurso alzada administracion'}
function menuMatches(q){
 const words=searchWords(q)
 return [...essential,...sectionsNav.flatMap(g=>g[3])].filter(k=>{
  const n=norm([...(areas[k]||labels[k]||[]),...(menuNames[k]||[]),tags[k]||''].join(' '))
  return words.every(w=>n.includes(w))
 })
}
function compactNav(){
 const title=tr('Buscar en el menú','Bilatu menuan')
 return '<nav aria-label="'+tr('Menú principal','Menu nagusia')+'"><label class="jump-search">'+icon('search',17)+'<input type="search" id="sectionQuery" maxlength="60" autocomplete="off" spellcheck="false" aria-label="'+title+'" placeholder="'+title+'"></label>'+
 '<div id="jumpFound" hidden></div><div id="jumpMain">'+essential.map(nav).join('')+'<h3>'+tr('Explorar','Arakatu')+'</h3>'+
 sectionsNav.map(([id,es,basque,links])=>'<details name="browse" class="jump-group" '+(links.includes(page)?'open':'')+'><summary>'+icon(id,19)+'<span>'+tr(es,basque)+'</span>'+icon('down',16)+'</summary><div>'+links.map(nav).join('')+'</div></details>').join('')+'</div></nav>'
}
function findDestination(value){
 const found=$('#jumpFound'),hidden=!value.trim()
 $('#jumpMain').hidden=!hidden
 found.hidden=hidden
 found.innerHTML=hidden?'':menuMatches(value).map(nav).join('')||'<p>'+tr('Prueba con «baja» o «teléfonos».','Probatu «baja» edo «telefonoak».')+'</p>'+nav('guide')
}
function menuState(open,restore=false){
 document.body.classList[open?'add':'remove']('menu')
 $('#workspace').inert=open
 const trigger=$('header [data-a="menu"]')
 if(trigger)trigger.setAttribute?.('aria-expanded',String(innerWidth<960?open:!document.body.classList.contains?.('collapse')))
 if(open)$('#side .brand .ib').focus({preventScroll:true})
 if(!open&&restore)trigger?.focus({preventScroll:true})
}
function toggleMenu(){
 if(innerWidth>=960){document.body.classList.toggle('collapse');menuState(false);return}
 menuState(!document.body.classList.contains('menu'),true)
}
window.addEventListener('resize',()=>{if(innerWidth>=960||!document.body.classList.contains('menu'))menuState(false)})
document.addEventListener('keydown',e=>{
 if(e.target.id==='sectionQuery'&&e.key==='Enter'){e.preventDefault();$('#jumpFound button')?.click()}
 if(e.key==='Tab'&&document.body.classList.contains('menu')){
  const els=$$('#side button,#side input,#side summary').filter(x=>x.getClientRects().length)
  if(e.shiftKey&&e.target===els[0]){e.preventDefault();els.at(-1)?.focus()}
  else if(!e.shiftKey&&e.target===els.at(-1)){e.preventDefault();els[0]?.focus()}
 }
})
function frontDoor(){return deskTaskGrid()}
