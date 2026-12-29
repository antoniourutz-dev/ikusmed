'use strict'
// A local view preference, never authentication or authorization. Only predefined IDs are persisted.
const deskTasks=[
 ['learning','learn:path','guide','Acogida y aprendizaje','Harrera eta ikaskuntza','Casos y glosario bilingüe','Kasuak eta glosario elebiduna'],
 ['novedades','nw:start','review','Novedades y cambios','Berrikuntzak eta aldaketak','Fuentes y redacciones','Iturriak eta idazketak'],
 ['atencion','aw:start','lists','Atención administrativa','Administrazio-arreta','Guiones y trámites','Gidoiak eta izapideak'],
 ['it','calc:it','calc','Calcular una baja','Baja kalkulatu','Hitos y revisiones','Mugarriak eta berrikuspenak'],
 ['visado','visa:start','far','Visado farmacéutico','Farmazia-bisatua','CN, fuentes y documentación','KN, iturriak eta agiriak'],
 ['ort','cat:ort','ort','Ortoprótesis','Ortoprotesiak','Códigos, importes y visado','Kodeak, zenbatekoak eta bisatua'],
 ['conciertos','go:conciertos','book','Derivaciones y conciertos','Bideratzeak eta itunak','Prestación y circuito','Prestazioa eta ibilbidea'],
 ['plazos','territorial','calendar','Plazos y festivos','Epeak eta jaiegunak','Calendario y sede','Egutegia eta egoitza'],
 ['inss','ss:contacto','tel','Teléfonos y cita INSS','GSIN: telefonoak eta hitzordua','Oficina y canal oficial','Bulegoa eta bide ofiziala'],
 ['tramites','ss:tramites','seguridad','Seguridad Social','Gizarte Segurantza','Prestaciones y trámites','Prestazioak eta izapideak'],
 ['derechos','go:der','der','Derechos del paciente','Pazientearen eskubideak','Documentación y quejas','Agiriak eta kexak'],
 ['colegiados','go:colegiados','colegiados','Médicos colegiados','Mediku elkargokideak','Registro oficial','Erregistro ofiziala'],
 ['normas','go:mapa','normas','Normas y artículos','Arauak eta artikuluak','Fuentes y fichas','Iturriak eta fitxak'],
 ['labor','labor:osalan','it','Salud laboral · Euskadi','Laneko osasuna · Euskadi','Osalan 2026','Osalan 2026'],
 ['sospecha','labor:sospecha','lists','Sospecha de enfermedad profesional','Lanbide-gaixotasunaren susmoa','Comprobar el circuito','Ibilbidea egiaztatu'],
 ['guide','go:guide','guide','Consulta guiada','Kontsulta gidatua','Paso a paso','Urratsez urrats'],
 ['dir','go:dir','tel','Directorio territorial','Lurraldeko direktorioa','Oficinas y contactos','Bulegoak eta kontaktuak'],
 ['zonas','go:zonas','zonas','Bajas por territorio','Bajak lurraldeka','Incidencia y duración','Intzidentzia eta iraupena'],
 ['cn','go:live','live','Contrastar código nacional','Kode nazionala egiaztatu','CIMA y BIFIMED','CIMA eta BIFIMED'],
 ['dva','go:dva','file','Voluntades anticipadas','Aurretiazko borondateak','Registro y documentación','Erregistroa eta agiriak']
]
const deskProfiles={
 general:{label:['General','Orokorra'],tasks:['it','visado','ort','conciertos','plazos','inss'],cards:['it-mutua','far-visado','ort-renovar','seg-supuestos']},
 medicine:{label:['Medicina','Medikuntza'],tasks:['it','visado','conciertos','ort','sospecha','cn'],cards:['it-alta','it-prorroga','far-informe','rei-concertado']},
 nursing:{label:['Enfermería','Erizaintza'],tasks:['visado','ort','derechos','sospecha','conciertos','dir'],cards:['far-visado','ort-ec','der-copia','rei-concertado']},
 technical:{label:['Personal técnico','Teknikariak'],tasks:['normas','visado','ort','labor','zonas','plazos'],cards:['far-informe','ort-ec','ges-plazo','it-mutua']},
 administrative:{label:['Administración','Administrazioa'],tasks:['atencion','inss','tramites','plazos','dir','derechos'],cards:['ges-plazo','cen-profesionales','der-copia','rei-concertado']}
}
const deskTaskIDs=new Set(deskTasks.map(x=>x[0]))
const deskSafeRole=r=>typeof r==='string'&&Object.hasOwn(deskProfiles,r)?r:'general'
function deskSafeSelection(r,value){
 const valid=Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&deskTaskIDs.has(x)))].slice(0,6):[]
 return valid.length>=3?valid:[...deskProfiles[deskSafeRole(r)].tasks]
}
function deskSafePrefs(value){
 const result={}
 if(value&&typeof value==='object')for(const role of Object.keys(deskProfiles)){
  if(Object.hasOwn(value,role)&&Array.isArray(value[role]))result[role]=deskSafeSelection(role,value[role])
 }
 return result
}
let deskRole=deskSafeRole(storage.get('deskRole','general')),deskPrefs=deskSafePrefs(storage.get('deskPrefs',{}))
const deskSelected=()=>deskSafeSelection(deskRole,deskPrefs[deskRole])
function deskTaskGrid(){
 return '<div class="desk-links work-actions" id="deskTasks">'+deskSelected().map(id=>{
  const [key,action,ic,es,euskara,sub,subEu]=deskTasks.find(t=>t[0]===id)
  return btn(action,badge(ic,22)+'<span><b>'+tr(es,euskara)+'</b><small>'+tr(sub,subEu)+'</small></span><i aria-hidden="true">›</i>','box work-task','data-task="'+key+'"')
 }).join('')+'</div>'
}
function deskEdit(){
 const selected=deskSelected()
 return '<details class="desk-custom" id="deskCustom"><summary>'+tr('Personalizar accesos','Pertsonalizatu sarbideak')+'</summary><p class="meta">'+tr('Selecciona de 3 a 6 accesos. Solo se guardan IDs de preferencia en este navegador; no se registran consultas ni permisos.','Hautatu 3 eta 6 sarbide artean. Hobespenen identifikatzaileak bakarrik gordetzen dira nabigatzailean; ez da kontsultarik edo baimenik erregistratzen.')+'</p><div class="desk-picks">'+deskTasks.map(([key,,ic,es,euskara])=>'<label class="desk-pick"><input type="checkbox" class="desk-pref" value="'+key+'" id="desk-'+key+'" '+(selected.includes(key)?'checked':'')+'>'+icon(ic,17)+'<span>'+tr(es,euskara)+'</span></label>').join('')+'</div><div class="desk-custom-foot"><output id="deskCount" aria-live="polite">'+selected.length+' / 6</output>'+btn('deskreset',tr('Restablecer esta vista','Berrezarri ikuspegi hau'),'mini')+'</div></details>'
}
function deskAlerts(){
 const changed=cards.filter(c=>checksFor(c).some(k=>statusMap[k]?.changed)).length
 const checked=Object.values(statusMap).filter(v=>v?.checkedAt).length
 const marked=Object.keys(flags).length
 const title=changed?changed+' '+tr(changed===1?'ficha con posible cambio de fuente':'fichas con posible cambio de fuente',changed===1?'fitxan iturria aldatu ahal izan da':'fitxatan iturria aldatu ahal izan da'):
 !visaState.ok?tr('Catálogo de visados sin verificar','Bisatuen katalogoa egiaztatu gabe'):
 checked?tr('Sin cambios señalados en las comprobaciones guardadas','Gordetako egiaztapenetan ez da aldaketarik adierazi'):
 tr('Fuentes sin comprobar en este navegador','Nabigatzaile honetan iturriak egiaztatu gabe')
 const note=changed?tr('Revisa el documento antes de actuar.','Begiratu agiria jardun aurretik.'):tr('No acredita vigencia.','Ez du indarraldia egiaztatzen.')
 return '<section class="work-alert'+(changed||!visaState.ok?' attention':'')+'" aria-label="'+tr('Estado de fuentes','Iturrien egoera')+'">'+
 '<div class="work-alert-text">'+icon(changed||!visaState.ok?'flag':'shield',20)+'<span><b>'+esc(title)+'</b><small>'+note+'</small></span></div><div class="work-alert-actions">'+
 btn('nw:start',tr('Novedades','Berrikuntzak'),'mini')+btn('go:live',tr('Comprobar','Egiaztatu'),'mini')+
 (marked?btn('go:review',marked+' '+tr(marked===1?'revisión propia':'revisiones propias',marked===1?'norberaren berrikuspen':'norberaren berrikuspen'),'mini'):'')+'</div></section>'
}
function deskHome(){
 const profile=deskProfiles[deskRole],favorites=saved.filter(id=>byId[id]).slice(0,3),recent=recents.filter(id=>byId[id]&&!favorites.includes(id)).slice(0,3)
 const usual=[...new Set([...profile.cards,...hot])].filter(id=>byId[id]&&!favorites.includes(id)&&!recent.includes(id)).slice(0,4)
 const headingRight=select('deskRole',Object.entries(deskProfiles).map(([id,p])=>[id,tr(...p.label)]),deskRole,tr('Vista','Ikuspegia'))
 const empty=tr('Marca una ficha con el icono de guardado y aparecerá aquí.','Markatu fitxa gordetzeko ikonoarekin eta hemen agertuko da.')
 return '<div id="homebody" class="work-desk">'+deskAlerts()+
 '<section class="work-main" aria-labelledby="deskTitle"><div class="work-heading"><div><h2 id="deskTitle">'+tr('Accesos rápidos','Sarbide azkarrak')+'</h2><p>'+tr('Abre directamente la herramienta que necesitas.','Ireki zuzenean behar duzun tresna.')+'</p></div>'+headingRight+'</div>' +deskTaskGrid()+'<div class="actions desk-learn">'+btn('learn:path',icon('guide',17)+tr('Acogida y práctica profesional','Harrera eta praktika profesionala'),'mini')+'</div>'+deskEdit()+'</section>'+
 '<div class="desk-grid work-columns"><section>'+heading(tr('Consultas habituales','Ohiko kontsultak'),btn('go:all',tr('Todas las fichas','Fitxa guztiak')+' →','textbtn'))+rows(usual.map(id=>byId[id]))+'</section>'+
 '<section>'+heading(tr('Mis guardadas','Nire fitxa gordeak'),btn('go:saved',tr('Ver todas','Ikusi guztiak')+' →','textbtn'))+
 (favorites.length?rows(favorites.map(id=>byId[id])):'<div class="box work-empty">'+icon('saved',22)+'<p>'+empty+'</p></div>')+
 (recent.length?heading(tr('Vistas en esta sesión','Saio honetan ikusitakoak'),btn('clear',tr('Limpiar','Garbitu'),'textbtn'))+rows(recent.map(id=>byId[id])):'')+'</section></div>'+
 '<details class="desk-more"><summary>'+tr('Indicadores y otros recursos','Adierazleak eta bestelako baliabideak')+'</summary><div class="work-secondary">'+waitTeaser()+
 '<section>'+heading(tr('Datos y fuentes','Datuak eta iturriak'))+'<div class="box source-status">'+
 btn('go:zonas',icon('zonas',20)+'<span><b>'+label('zonas')+'</b><small>'+tr('Incidencia y duración','Intzidentzia eta iraupena')+'</small></span>›')+
 btn('labor:osalan',icon('it',20)+'<span><b>Osalan · Euskadi 2026</b><small>'+tr('Accidentes y enfermedades profesionales','Lan-istripuak eta lanbide-gaixotasunak')+'</small></span>›')+
 btn('go:mapa',icon('normas',20)+'<span><b>'+label('mapa')+'</b><small>'+tr('De cada norma a sus fichas','Arau bakoitzetik fitxetara')+'</small></span>›')+'</div></section></div>'+
 '<div class="actions">'+ssJump('tramites',label('seguridad'),'mini')+ssJump('contacto',tr('Teléfonos y cita','Telefonoak eta hitzordua'),'mini')+btn('go:guide',label('guide'),'mini')+jump('colegiados','colegiados')+'</div>'+strip()+toolsPanel()+'</details></div>'
}
function deskRefresh(open=false,focus=''){
 const previous=$('#homebody')
 if(page!=='home'||!previous||term.trim())return
 previous.outerHTML=deskHome()
 const custom=$('#deskCustom')
 if(open&&custom)custom.open=true
 if(focus)$(focus)?.focus?.({preventScroll:true})
}
function deskChange(el){
 if(el.id==='deskRole'){
  deskRole=deskSafeRole(el.value);storage.set('deskRole',deskRole)
  deskRefresh(false,'#deskRole');return true
 }
 if(el.classList?.contains?.('desk-pref')){
  const id=el.value
  if(!deskTaskIDs.has(id))return true
  const current=deskSelected(),next=el.checked?[...new Set([...current,id])]:current.filter(k=>k!==id)
  if(next.length<3||next.length>6){
   el.checked=current.includes(id)
   toast(tr('Elige entre 3 y 6 accesos.','Hautatu 3 eta 6 sarbide artean.'));return true
  }
  deskPrefs={...deskPrefs,[deskRole]:next};storage.set('deskPrefs',deskPrefs)
  const grid=$('#deskTasks'),count=$('#deskCount')
  if(grid)grid.outerHTML=deskTaskGrid()
  if(count)count.textContent=next.length+' / 6'
  return true
 }
 return false
}
function deskReset(){
 delete deskPrefs[deskRole];storage.set('deskPrefs',deskPrefs)
 deskRefresh(true,'[data-a="deskreset"]')
}
function deskWipe(){
 deskRole='general';deskPrefs={};storage.set('deskRole',deskRole);storage.set('deskPrefs',deskPrefs)
}
