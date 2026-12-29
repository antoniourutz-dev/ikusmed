'use strict'
// Memory-only learning state. No clinical free text, no scores, identities, or timings in storage.
const learnPaths={
 general:[
 ['Identificar el problema','Arazoa identifikatu','Distingue trámites, criterios y contactos antes de seleccionar una herramienta.','Izapideak, irizpideak eta kontaktuak bereizi, tresna hautatu aurretik.','go:guide','guide'],
 ['Contrastar la fuente','Iturria egiaztatu','La ficha es una orientación documental; abre la edición oficial aplicable.','Fitxa dokumentu-orientazioa da; ireki edizio ofizial aplikagarria.','nw:start','review'],
 ['Encontrar la unidad competente','Unitate eskuduna aurkitu','Los contactos públicos sirven para orientar, no para enviar expedientes.','Kontaktu publikoek orientatzeko balio dute, ez espedienteak bidaltzeko.','osk:open','tel'],
 ['Practicar sin expedientes','Espedienterik gabe praktikatu','Los supuestos ficticios permiten ensayar decisiones y saber cuándo detenerse.','Alegiazko kasuekin erabakiak eta noiz gelditu landu daitezke.','learn:practice','lists']
 ],
 medicine:[
 ['IT: fase y competencia','ABE: fasea eta eskumena','Separa los hitos de 365 y 545 días, recaídas y procedimientos especiales.','Bereizi 365 eta 545 eguneko mugarriak, berrerortzeak eta prozedura bereziak.','calc:it','it'],
 ['Visado: presentación e indicación','Bisatua: aurkezpena eta indikazioa','Contrasta el código nacional y documentación; una coincidencia de nombre no decide financiación.','KN eta agiriak alderatu; izenaren bat-etortzeak ez du finantzaketa erabakitzen.','visa:start','far'],
 ['Ortoprótesis: variantes y prescripción','Ortoprotesia: aldaerak eta preskripzioa','Revisa producto, código y control previo antes de orientar una renovación.','Produktua, kodea eta aurretiazko kontrola berrikusi, berritzeaz orientatu aurretik.','ow:start','ort'],
 ['Derivaciones: vía y requisitos','Deribazioak: bidea eta baldintzak','Diferencia orden, autorización y reintegro; no presupongas cobertura.','Bereizi agindua, baimena eta gastuen itzulketa; ez aurresuposatu estaldura.','dw:start','conciertos']
 ],
 nursing:[
 ['Documentación de visado','Bisatuaren agiriak','Identifica qué consta y qué falta; no emitas una decisión de financiación.','Identifikatu zer dagoen jasota eta zer falta den; ez eman finantzaketa-erabakirik.','visa:start','far'],
 ['Productos y renovación','Produktuak eta berritzea','Distingue vida media, necesidad actual y control previo.','Bereizi batez besteko iraupena, egungo beharra eta aurretiazko kontrola.','ow:start','ort'],
 ['Derechos y representación','Eskubideak eta ordezkaritza','Protege la confidencialidad y orienta hacia el canal competente.','Babestu konfidentzialtasuna eta dagokion bidea adierazi.','go:der','der'],
 ['Derivación y continuidad','Deribazioa eta jarraipena','Revisa la vía aplicable y las alternativas antes de dar orientación.','Bide aplikagarria eta aukerak berrikusi, orientazioa eman aurretik.','dw:start','conciertos']
 ],
 technical:[
 ['Fuentes y versiones','Iturriak eta bertsioak','Una alerta de metadatos inicia una revisión: no actualiza automáticamente un criterio.','Metadatuen alertak berrikuspena hasten du: ez du irizpidea automatikoki eguneratzen.','nw:start','review'],
 ['Catálogos y equivalencias','Katalogoak eta baliokidetasunak','Distingue códigos históricos, oferta vigente y variantes.','Bereizi kode historikoak, indarreko eskaintza eta aldaerak.','ow:start','ort'],
 ['Plazos y calendario','Epeak eta egutegia','Comprueba norma, acto y calendario procedimental aplicable.','Araua, egintza eta prozeduraren egutegi aplikagarria egiaztatu.','territorial','calendar'],
 ['Datos de salud laboral','Lan-osasuneko datuak','Revisa denominador, periodo y nivel territorial antes de interpretar una cifra.','Izendatzailea, aldia eta lurralde-maila berrikusi, zifra interpretatu aurretik.','labor:osalan','it']
 ],
 administrative:[
 ['Atención y límites de información','Arreta eta informazioaren mugak','Diferencia orientación general de consulta de expediente e identidad.','Bereizi orientazio orokorra eta espedientearen nahiz identitatearen egiaztapena.','aw:start','lists'],
 ['Plazos y notificaciones','Epeak eta jakinarazpenak','Identifica el acto y la vía; no confundas aviso, registro y notificación.','Identifikatu egintza eta bidea; ez nahastu abisua, erregistroa eta jakinarazpena.','territorial','calendar'],
 ['Contactos y SAPU','Kontaktuak eta PEAZ','Localiza centro, OSI o unidad apropiada y evita divulgar información personal.','Aurkitu zentroa, ESIa edo dagokion unitatea eta ez zabaldu datu pertsonalik.','osk:open','tel'],
 ['INSS y otros trámites','GSIN eta bestelako izapideak','Deriva al canal oficial sin asumir competencia ni prometer una resolución.','Bideratu kanal ofizialera, eskumena aurresuposatu edo ebazpena agindu gabe.','ss:tramites','seguridad']
 ]
}
const learnSections=['path','practice','glossary','quality']
let learning=null
const learnRole=r=>Object.hasOwn(learnPaths,r)?r:'general'
const learnNew=(view='path',role='general')=>({view:learnSections.includes(view)?view:'path',role:learnRole(role),optIn:false,session:null,query:''})
function resetLearning(options={}){learning=learnNew(options.tab||'path',deskRole)}
const learnPool=r=>r==='general'?learnCases:learnCases.filter(c=>c.roles.includes(r))
function learnSession(role,metrics=false){
 const pool=learnPool(learnRole(role))
 return {ids:pool.map(c=>c.id),at:0,answer:null,sourceOpened:false,revealed:false,metrics:metrics===true,started:metrics===true?Date.now():null,summary:{attempts:0,correct:0,skipped:0,unsafe:0,safeStop:0,stopTotal:0,opened:0,times:[]}}
}
const learnCurrent=s=>s&&learnCases.find(c=>c.id===s.ids[s.at])||null
function learnSubmit(s,answer,now=Date.now()){
 const c=learnCurrent(s)
 if(!c||s.answer!==null||!(answer==='skip'||Number.isInteger(answer)&&answer>=0&&answer<c.choices.length))return false
 s.answer=answer;s.revealed=true
 const m=s.summary
 m.attempts++;if(answer===c.correct)m.correct++;if(answer==='skip')m.skipped++;if(c.risk.includes(answer))m.unsafe++
 if(c.abstain){m.stopTotal++;if(answer===c.correct)m.safeStop++}
 if(s.metrics){
  if(s.sourceOpened)m.opened++
  const seconds=(now-s.started)/1000
  if(Number.isFinite(seconds)&&seconds>=0&&seconds<=900)m.times.push(Math.round(seconds))
 }
 return true
}
function learnNext(s,now=Date.now()){
 if(!learnCurrent(s)||s.answer===null)return false
 s.at++;s.answer=null;s.revealed=false;s.sourceOpened=false;s.started=s.metrics?now:null
 return true
}
function learnStats(s){
 const m=s.summary,t=[...m.times].sort((a,b)=>a-b),mid=t.length?Math.round((t[Math.floor((t.length-1)/2)]+t[Math.floor(t.length/2)])/2):null
 return {attempts:m.attempts,correct:m.correct,skipped:m.skipped,unsafe:m.unsafe,safeStop:m.safeStop,stopTotal:m.stopTotal,opened:s.metrics?m.opened:null,time:s.metrics?mid:null,timed:s.metrics?t.length:null,total:s.ids.length}
}
function learnGlossaryMatches(q){
 if(sensitive(q))return []
 const words=norm(q).split(' ').filter(Boolean)
 return learnGlossary.filter(x=>words.every(w=>norm(x.join(' ')).includes(w)))
}
const learnText=p=>esc(tr(...p))
const learnTabTitle=k=>tr(...{path:['Acogida','Harrera'],practice:['Casos ficticios','Alegiazko kasuak'],glossary:['Glosario ES/EU','ES/EU glosarioa'],quality:['Calidad y evaluación','Kalitatea eta ebaluazioa']}[k])
function learnTabs(){
 return '<div class="tabs learn-tabs" aria-label="'+tr('Secciones de aprendizaje','Ikaskuntzaren atalak')+'">'+learnSections.map(k=>btn('learn:'+k,learnTabTitle(k),learning.view===k?'sel':'','aria-pressed="'+(learning.view===k)+'"')).join('')+'</div>'
}
function learnRoleSelect(){
 if(learning.session)return '<p class="meta">'+tr('Recorrido activo: ','Ibilbide aktiboa: ')+tr(...deskProfiles[learning.role].label)+'. '+tr('Borra la sesión para cambiar de función.','Ezabatu saioa eginkizuna aldatzeko.')+'</p>'+btn('learn:reset',tr('Borrar sesión','Ezabatu saioa'),'mini')
 return select('learnRole',Object.keys(learnPaths).map(k=>[k,tr(...deskProfiles[k].label)]),learning.role,tr('Recorrido por función','Eginkizunaren araberako ibilbidea'))
}
function learnPathPage(){
 return '<section class="box pad learn-intro"><div><h2>'+tr('Tu primera jornada con IkusMed','Zure lehen laneguna IkusMedekin')+'</h2><p>'+tr('Elige un recorrido, localiza una fuente y practica con casos que no representan a ninguna persona real. No es una habilitación profesional.','Hautatu ibilbidea, aurkitu iturria eta praktikatu benetako inor ordezkatzen ez duten kasuekin. Ez da lanbide-gaikuntza.')+'</p></div>'+learnRoleSelect()+'</section>'+
 '<div class="learn-steps">'+learnPaths[learning.role].map(([a,b,c,d,action,ic],i)=>'<section class="box pad learn-step"><div class="learn-stepnum">'+(i+1)+'</div><div><h3>'+tr(a,b)+'</h3><p>'+tr(c,d)+'</p>'+btn(action,icon(ic,17)+tr('Abrir recorrido','Ireki ibilbidea'),'mini')+'</div></section>').join('')+'</div>'+
 '<section class="box pad learn-start"><h3>'+tr('Pon a prueba el recorrido','Probatu ibilbidea')+'</h3><p>'+learnPool(learning.role).length+' '+tr('casos sintéticos con explicación y fuentes oficiales.','kasu sintetiko, azalpen eta iturri ofizialekin.')+'</p><div class="actions">'+btn('learn:practice',tr('Practicar con casos','Kasuak landu'),'primary')+btn('learn:glossary',tr('Consultar glosario','Glosarioa kontsultatu'),'mini')+'</div></section>'
}
function learnGlossaryResults(){
 if(sensitive(learning.query))return block()
 const cs=learnGlossaryMatches(learning.query)
 return heading(cs.length+' '+tr('términos','termino'))+(cs.length?'<div class="learn-glossary">'+cs.map(([es,basque,a,b,card])=>'<article class="box pad learn-term"><div lang="es"><small>ES</small><h3>'+esc(es)+'</h3><p>'+esc(a)+'</p></div><div lang="eu"><small>EU</small><h3>'+esc(basque)+'</h3><p>'+esc(b)+'</p></div><div class="actions">'+quickCard(card,tr('Ver ficha y fuentes','Ikusi fitxa eta iturriak'))+'</div></article>').join('')+'</div>':info(tr('No hay coincidencias. Busca en castellano o euskera.','Ez dago emaitzarik. Bilatu gaztelaniaz edo euskaraz.')))
}
function learnGlossaryPage(){
 return '<section class="box pad"><h2>'+tr('Un vocabulario compartido','Hiztegi partekatua')+'</h2><p>'+tr('Parejas terminológicas de trabajo con explicación y ficha de referencia. No son traducciones jurídicas certificadas; revisión lingüística profesional pendiente.','Laneko termino-bikoteak, azalpen eta erreferentzia-fitxarekin. Ez dira itzulpen juridiko ziurtatuak; hizkuntza-berrikuspen profesionala egiteke.')+'</p>'+input('learnQuery',tr('Buscar en castellano o euskera','Bilatu gaztelaniaz edo euskaraz'),learning.query)+'</section><div id="learnGlossaryOut" aria-live="polite">'+learnGlossaryResults()+'</div>'
}
function learnMetricRows(s){
 const m=learnStats(s),rows=[
 [tr('Casos contestados o saltados','Erantzundako edo saltatutako kasuak'),m.attempts+' / '+m.total],
 [tr('Circuitos correctos','Ibilbide zuzenak'),m.correct+' / '+m.attempts],
 [tr('Sin respuesta (saltados)','Erantzunik gabe (saltatuta)'),String(m.skipped)],
 [tr('Elecciones potencialmente inseguras','Arriskutsuak izan daitezkeen hautuak'),String(m.unsafe)],
 [tr('Detención segura ante información insuficiente','Informazio eskasaren aurreko geldialdi segurua'),m.stopTotal?m.safeStop+' / '+m.stopTotal:'—']
 ]
 if(s.metrics)rows.push([tr('Documentación abierta antes de responder','Erantzun aurretik irekitako agiriak'),m.opened+' / '+m.attempts],[tr('Mediana de tiempo aproximado','Gutxi gorabeherako denboraren mediana'),m.time===null?'—':m.time+' s · '+m.timed+' '+tr('casos','kasu')])
 return rows
}
function learnSummary(s){
 return '<section class="box pad learn-summary"><div class="eyebrow">'+tr('RESULTADO DE PRÁCTICA','PRAKTIKAREN EMAITZA')+'</div><h2>'+tr('Sesión completada','Saioa osatuta')+'</h2><p>'+tr('Estos resultados describen únicamente este ejercicio sintético. No miden competencia clínica ni acreditan validación profesional.','Emaitza hauek ariketa sintetiko hau soilik deskribatzen dute. Ez dute gaitasun klinikoa neurtzen edo lanbide-balioztapena egiaztatzen.')+'</p><div class="results">'+learnMetricRows(s).map(x=>dataRow(...x)).join('')+'</div>'+
 (s.metrics?'<p class="meta">'+tr('Tiempo desde que se muestra el caso hasta la respuesta, incluidas pausas y consultas; se omiten intervalos superiores a 15 minutos. Abrir la documentación no demuestra su lectura.','Kasua agertzen denetik erantzun arteko denbora, etenaldi eta kontsultak barne; 15 minututik gorako tarteak ez dira zenbatzen. Agiriak irekitzeak ez du irakurketa frogatzen.')+'</p>':'<p class="meta">'+tr('No activaste la medición voluntaria; no se han medido tiempos ni acceso a fuentes.','Ez duzu aukerako neurketa aktibatu; ez da denborarik edo iturrietarako sarbiderik neurtu.')+'</p>')+
 '<div class="actions">'+(s.metrics?btn('learn:export',tr('Descargar resumen agregado','Deskargatu laburpen agregatua'),'mini'):'')+btn('learn:reset',tr('Borrar sesión y volver','Ezabatu saioa eta itzuli'),'primary')+btn('learn:path',tr('Volver a la acogida','Itzuli harrerara'),'mini')+'</div></section>'
}
function learnCasePage(s,c){
 const n=s.at+1,done=s.answer!==null,card=byId[c.card]
 const options=c.choices.map((v,i)=>btn('learn:answer-'+i,'<span class="learn-letter">'+String.fromCharCode(65+i)+'</span><span>'+learnText(v)+'</span>','learn-option'+(done&&i===c.correct?' right':done&&i===s.answer?' wrong':''),(done?'disabled ':'')+'aria-pressed="'+(s.answer===i)+'"')).join('')
 const result=done?'<section class="learn-feedback '+(s.answer===c.correct?'right':'caution')+'" id="learnFeedback" role="status"><h3>'+tr(s.answer===c.correct?'Circuito adecuado':s.answer==='skip'?'Caso sin respuesta':'Revisa el circuito',s.answer===c.correct?'Ibilbide egokia':s.answer==='skip'?'Kasua erantzun gabe':'Berrikusi ibilbidea')+'</h3><p>'+learnText(c.why)+'</p><p><b>'+tr('Opción adecuada:','Aukera egokia:')+'</b> '+learnText(c.choices[c.correct])+'</p><p class="meta">'+tr('Contrasta la fuente antes de actuar en una situación real. Abrir el circuito de trabajo termina esta sesión de práctica.','Egiaztatu iturria benetako egoeran jardun aurretik. Lan-ibilbidea irekitzeak praktika-saioa amaitzen du.')+'</p><div class="actions">'+quickCard(c.card,tr('Ver ficha y referencias','Ikusi fitxa eta erreferentziak'))+btn(c.action,tr('Abrir circuito de trabajo','Ireki lan-ibilbidea'),'mini')+'</div>'+btn('learn:next',n===s.ids.length?tr('Ver resumen','Ikusi laburpena'):tr('Siguiente caso','Hurrengo kasua'),'primary')+'</section>':''
 return '<section class="box pad learn-case"><div class="learn-progress"><span class="eyebrow">'+tr('CASO FICTICIO','ALEGIAZKO KASUA')+' '+n+' / '+s.ids.length+'</span><progress max="'+s.ids.length+'" value="'+(s.at+(done?1:0))+'" aria-label="'+tr('Progreso','Aurrerapena')+'"></progress></div><h2>'+learnText(c.title)+'</h2><p class="learn-scenario">'+learnText(c.scenario)+'</p>'+
 '<div class="learn-options" aria-label="'+tr('Elige el circuito adecuado','Hautatu ibilbide egokia')+'">'+options+'</div>'+
 (!done?'<div class="actions">'+btn('learn:skip',tr('No sé / saltar','Ez dakit / saltatu'),'mini')+btn('learn:source',s.sourceOpened?tr('Ocultar documentación','Ezkutatu agiriak'):tr('Consultar documentación','Kontsultatu agiriak'),'mini','aria-expanded="'+s.sourceOpened+'"')+'</div>':'')+
 ((s.sourceOpened||done)?'<div class="learn-source"><h3>'+tr('Referencia del ejercicio','Ariketaren erreferentzia')+'</h3><p>'+esc(txt(card).q)+'</p><div class="actions">'+card.refs.map(([id,part,h])=>link(ext(id,h),esc(cleanTitle(src[id].title))+' · '+esc(part)+' ↗','mini')).join('')+'</div><small>'+tr('Texto oficial según idioma de origen; puede no estar traducido.','Jatorrizko hizkuntzako testu ofiziala; baliteke itzulpenik ez egotea.')+'</small></div>':'')+
 result+'</section><div class="actions">'+btn('learn:reset',tr('Borrar sesión','Ezabatu saioa'),'textbtn')+'</div>'
}
function learnPracticePage(){
 const s=learning.session
 if(s){const c=learnCurrent(s);return c?learnCasePage(s,c):learnSummary(s)}
 return '<section class="box pad learn-intro"><div><h2>'+tr('Ensaya decisiones, no diagnósticos','Erabakiak landu, ez diagnostikoak')+'</h2><p>'+tr('Casos inventados con tres opciones. La respuesta puede ser detenerse y comprobar. Puedes consultar documentos, saltar o salir en cualquier momento.','Hiru aukera dituzten asmatutako kasuak. Erantzuna gelditu eta egiaztatzea izan daiteke. Agiriak kontsultatu, saltatu edo edozein unetan irten zaitezke.')+'</p></div>'+learnRoleSelect()+'</section><section class="box pad learn-start"><h3>'+learnPool(learning.role).length+' '+tr('casos disponibles','kasu eskuragarri')+'</h3><label class="learn-consent"><input type="checkbox" id="learnMetrics" '+(learning.optIn?'checked':'')+'><span><b>'+tr('Evaluación voluntaria de utilidad','Erabilgarritasunaren aukerako ebaluazioa')+'</b><small>'+tr('Además del resultado, mide tiempo aproximado y documentación abierta. Solo durante esta sesión; puedes descargar el resumen agregado, sin identidad ni datos de pacientes. Nada se envía al servidor.','Emaitzaz gain, gutxi gorabeherako denbora eta irekitako agiriak neurtzen ditu. Saio honetan soilik; laburpen agregatua deskarga dezakezu, identitaterik edo pazienteen daturik gabe. Ez da ezer zerbitzarira bidaltzen.')+'</small></span></label>'+btn('learn:start',tr('Empezar práctica','Hasi praktika'),'primary')+'</section>'
}
function learnQualityPage(){
 const count=cards.filter(c=>['q','a','warn'].every(k=>typeof c[k]==='string'&&c[k].trim()&&typeof c.eu?.[k]==='string'&&c.eu[k].trim())&&Array.isArray(c.eu.steps)&&c.steps.length===c.eu.steps.length&&c.eu.steps.every(x=>typeof x==='string'&&x.trim())).length
 return '<section class="box pad"><h2>'+tr('Calidad bilingüe y evaluación del piloto','Kalitate elebiduna eta probaren ebaluazioa')+'</h2><p>'+tr('Las búsquedas de fichas combinan contenido ES/EU y el selector de idioma conserva la consulta y las respuestas del ejercicio activo.','Fitxen bilaketek ES/EU edukia uztartzen dute, eta hizkuntza-hautagailuak kontsulta eta ariketa aktiboaren erantzunak mantentzen ditu.')+'</p><div class="results">'+dataRow(tr('Fichas con campos bilingües completos (control estructural)','Eremu elebidun osoak dituzten fitxak (egiturazko kontrola)'),count+' / '+cards.length)+dataRow(tr('Revisión lingüística profesional acreditada','Hizkuntza-berrikuspen profesional egiaztatua'),tr('Pendiente','Egiteke'))+dataRow(tr('Términos de trabajo ES/EU','ES/EU lan-terminoak'),String(learnGlossary.length))+dataRow(tr('Casos sintéticos de práctica','Praktikatzeko kasu sintetikoak'),String(learnCases.length))+'</div>'+info(tr('La presencia de ambos idiomas no acredita equivalencia jurídica ni calidad de traducción. Los originales normativos conservan su idioma de publicación; verifica siempre el texto oficial.','Bi hizkuntzak egoteak ez du baliokidetasun juridikoa edo itzulpenaren kalitatea egiaztatzen. Jatorrizko arauek argitalpen-hizkuntza mantentzen dute; egiaztatu beti testu ofiziala.'),true)+'<div class="actions">'+btn('go:review',tr('Revisar fichas y exportar matriz','Berrikusi fitxak eta esportatu matrizea'),'mini')+btn('learn:glossary',tr('Abrir glosario','Ireki glosarioa'),'mini')+'</div></section>'+
 '<section class="box pad"><h3>'+tr('Evaluación voluntaria: qué se mide','Aukerako ebaluazioa: zer neurtzen da')+'</h3><ul><li>'+tr('Circuito correcto y respuesta omitida en casos ficticios.','Ibilbide zuzena eta erantzunik gabeko alegiazko kasuak.')+'</li><li>'+tr('Elecciones potencialmente inseguras y detención adecuada cuando falta evidencia.','Arriskutsuak izan daitezkeen hautuak eta geldialdi egokia ebidentzia falta denean.')+'</li><li>'+tr('Con consentimiento, mediana de tiempo y apertura de documentación antes de responder.','Baimenarekin, denboraren mediana eta erantzun aurretik agiriak irekitzea.')+'</li></ul><p>'+tr('No hay recogida central, clasificación de empleados ni comparación entre personas. El resumen agregado local no demuestra mejora respecto a un grupo de control.','Ez dago zentralizatutako bilketarik, langileen sailkapenik edo pertsonen arteko konparaziorik. Tokiko laburpen agregatuak ez du kontrol-taldearekiko hobekuntzarik frogatzen.')+'</p>'+btn('learn:practice',tr('Abrir práctica','Ireki praktika'),'primary')+'</section>'
}
function learningPage(){
 if(!learning)resetLearning()
 return '<div id="learning-workflow"><div class="vw-intro"><div><div class="eyebrow">'+tr('APRENDIZAJE CONTINUO · PILOTO','ETENGABEKO IKASKUNTZA · PROBA')+'</div><p>'+tr('Recorridos de trabajo, vocabulario compartido y práctica segura, sin datos reales.','Lan-ibilbideak, hiztegi partekatua eta praktika segurua, benetako daturik gabe.')+'</p></div></div>'+learnTabs()+
 ({path:learnPathPage,practice:learnPracticePage,glossary:learnGlossaryPage,quality:learnQualityPage}[learning.view]||learnPathPage)()+'</div>'
}
function learnExport(){
 const s=learning?.session
 if(!s?.metrics||learnCurrent(s))return
 const m=learnStats(s),rows=[['indicador','valor'],['casos',m.total],['contestados_o_saltados',m.attempts],['circuitos_correctos',m.correct],['sin_respuesta',m.skipped],['elecciones_potencialmente_inseguras',m.unsafe],['detencion_segura',m.safeStop],['casos_informacion_insuficiente',m.stopTotal],['documentacion_abierta',m.opened],['mediana_segundos',m.time??''],['casos_cronometrados',m.timed]]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='IkusMed-evaluacion-sintetica-agregada.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function learnAction(a){
 if(page!=='aprendizaje')return go('aprendizaje',{tab:learnSections.includes(a)?a:'path'})
 if(!learning)resetLearning()
 const s=learning.session
 if(learnSections.includes(a)){learning.view=a;history.replaceState(null,'','#aprendizaje/'+a);render();return}
 if(a==='reset'){const role=learning.role;learning=learnNew('practice',role);history.replaceState(null,'','#aprendizaje/practice');render();return}
 if(a==='start'&&!s){learning.session=learnSession(learning.role,learning.optIn);learning.view='practice';render();return}
 if(a==='export')return learnExport()
 if(!s||!learnCurrent(s))return
 if(a==='source'&&s.answer===null){s.sourceOpened=!s.sourceOpened;if(s.sourceOpened)s.openedEver=true;render();return}
 if(a==='next'){if(learnNext(s)){s.openedEver=false;render();$('#main').focus?.({preventScroll:true})}return}
 const match=/^answer-([0-2])$/.exec(a)
 if(a==='skip'||match){
  // Record opening once, even if documentation was collapsed again before answering.
  if(s.openedEver&&s.metrics)s.sourceOpened=true
  if(learnSubmit(s,a==='skip'?'skip':+match[1])){render();$('#learnFeedback')?.scrollIntoView?.({block:'nearest'});return}
 }
}
function learnChange(el){
 if(page!=='aprendizaje'||!learning)return false
 if(el.id==='learnRole'&&!learning.session){learning.role=learnRole(el.value);render();return true}
 if(el.id==='learnMetrics'&&!learning.session){learning.optIn=el.checked===true;return true}
 return false
}
function learnInput(value){
 if(page!=='aprendizaje'||!learning)return
 learning.query=value
 const el=$('#learnGlossaryOut');if(el)el.innerHTML=learnGlossaryResults()
}
