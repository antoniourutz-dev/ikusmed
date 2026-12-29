'use strict'
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]))
const storage={get(k,d){try{return JSON.parse(localStorage.getItem('ikusmed-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('ikusmed-'+k,JSON.stringify(v))}catch{toast(tr('Solo se conservará en esta sesión.','Saio honetan bakarrik gordeko da.'))}}}
let queryTimer
let eu=storage.get('eu',false), saved=storage.get('saved',[]), flags=storage.get('flags',{}), recents=[], checked={}, src={}, cards=[], byId={}, products=[], stores=[], index=[], sources=[], page='home',term='',area='',kind='',active='',limit=20, filter='',ttimer
const tr=(a,b)=>eu?b:a, txt=c=>eu?c.eu:c
const areas={it:['Incapacidad temporal','Aldi baterako ezintasuna'],far:['Medicamentos y visados','Botikak eta bisatuak'],ort:['Ortoprótesis','Ortoprotesiak'],ayu:['Ayudas y prestaciones','Laguntzak eta prestazioak'],rei:['Autorizaciones y reintegros','Baimenak eta itzulketak'],seg:['Segunda opinión','Bigarren iritzia'],cen:['Centros sanitarios','Osasun-zentroak'],pro:['Productos sanitarios','Osasun-produktuak'],der:['Derechos del paciente','Pazientearen eskubideak'],ges:['Gestión administrativa','Administrazio-kudeaketa']}
const labels={aprendizaje:['Acogida y aprendizaje','Harrera eta ikaskuntza'],novedades:['Novedades y cambios','Berrikuntzak eta aldaketak'],atencion:['Atención administrativa','Administrazio-arreta'],derivaciones:['Circuito de derivaciones','Deribazioen ibilbidea'],ortocircuito:['Circuito de ortoprótesis','Ortoprotesien ibilbidea'],visado:['Circuito de visado','Bisatuaren ibilbidea'],seguridad:['Seguridad Social','Gizarte Segurantza'],zonas:['Bajas por territorio','Bajak lurraldeka'],colegiados:['Médicos colegiados','Mediku elkargokideak'],labor:['Salud laboral','Laneko osasuna'],espera:['Listas de espera','Itxarote-zerrendak'],mapa:['Índice de normas','Arauen aurkibidea'],conciertos:['Centros concertados','Itunpeko zentroak'],normas:['Normativa y protocolos','Araudia eta protokoloak'],dva:['Voluntades anticipadas','Aurretiazko borondateak'],services:['Servicios de Inspección','Ikuskaritza zerbitzuak'],live:["Datos oficiales","Datu ofizialak"],aid:['Comprobador de copago','Koordainketaren egiaztapena'],home:['Inicio','Hasiera'],saved:['Guardadas','Gordeak'],sources:['Fuentes oficiales','Iturri ofizialak'],tools:['Herramientas','Tresnak'],review:['Revisiones','Berrikuspenak'],all:['Todas las consultas','Kontsulta guztiak'],results:['Resultados','Emaitzak'],calc:['Calculadoras','Kalkulagailuak'],guide:['Consulta guiada','Kontsulta gidatua'],lists:['Listas de comprobación','Egiaztapen-zerrendak'],dir:['Directorio telefónico','Telefono direktorioa'],catalog:['Catálogos','Katalogoak'],help:['Ayuda y privacidad','Laguntza eta pribatutasuna'],info:['Sobre IkusMed','IkusMed-i buruz'],guia:['Guía','Gida'],tramite:['Trámite','Izapidea'],norma:['Normativa','Araudia']}
const label=k=>tr(...(areas[k]||labels[k]||[k,k]))
const toolsList={calc:['Plazos de IT, trámites y ortoprótesis','ABE, izapide eta ortoprotesien epeak'],lists:['Documentación por trámite','Izapide bakoitzeko agiriak'],guide:['Resuelve tu duda paso a paso','Argitu zalantzak urratsez urrats'],dir:['Oficinas, Osakidetza y ortopedias','Bulegoak, Osakidetza eta ortopediak'],catalog:['Visados, dietéticos y ortoprótesis','Bisatuak, dietetikoak eta ortoprotesiak']}
const hot=['it-mutua','far-visado','ort-renovar','seg-supuestos','rei-urgencia']
const offices=[
 ['Donostia / San Sebastián','Donostialdea','Gros · Nafarroa 14, 8.ª · 20013','943 00 64 33','imdonostia'],
 ['Errenteria','Donostialdea','Larzabal · Larzabal auzoa z/g · 20100','943 00 78 05','imerrenteria'],
 ['Irun','Bidasoa','Gipuzkoa z/g · 20300','943 00 67 14','imirun'],
 ['Tolosa','Tolosaldea','San Esteban auzoa z/g · 20400','943 02 40 00 / 943 02 40 02','imtolosa'],
 ['Zumarraga','Goierri-Urola Garaia','Estazio auzoa z/g · 20700','943 03 52 25','imzumarraga'],
 ['Eibar','Debabarrena','Toribio Etxeberria 29 · 20600','943 03 25 10','imeibar'],
 ['Arrasate / Mondragón','Debagoiena','Nafarroa 12 · 20500','943 03 52 52','imarrasate'],
 ['Donostia / San Sebastián','Delegación Territorial · Lurralde Ordezkaritza','Sancho el Sabio 35 · 20010','943 02 30 00','']
]
function toast(s){let e=$('.toast');if($('#modal').open)$('#modal').append(e);else document.body.append(e);e.textContent=s;e.classList.add('show');clearTimeout(ttimer);ttimer=setTimeout(()=>e.classList.remove('show'),2750)}
const btn=(a,t,cl='',attrs='')=>`<button type="button" class="${cl}" data-a="${a}" ${attrs}>${t}</button>`
const ib=(a,i,t,size=20,on=false)=>btn(a,icon(i,size,on),'ib'+(on?' on':''),'title="'+esc(t)+'" aria-label="'+esc(t)+'"')
const badge=(i,size=22)=>`<span class="badge ${i}">${icon(i,size)}</span>`
const info=(s,w=false)=>`<div class="notice ${w?'warn':''}">${icon('info',19)}<div>${s}</div></div>`
const heading=(t,action='')=>`<div class="section"><h2>${t}</h2>${action}</div>`
const link=(href,t,cl='')=>`<a href="${esc(href)}" class="${cl}" target="_blank" rel="noopener noreferrer">${t}</a>`
const ext=(id,hash='')=>src[id].url.split('#')[0]+hash
const shortSource=k=>({boe:'BOE',bopv:'BOPV',nom:'Nomenclátor',norm:tr('Normativa vasca','Euskal araudia'),'far-cima':'CIMA','far-bif':'BIFIMED','far-gv':tr('Visados de Euskadi','Euskadiko bisatuak'),cen4:'REGCESS',ort6:tr('Ortoprótesis SNS','OSNren ortoprotesiak'),dir:label('dir'),reg:label('cen'),ayu2:tr('Copago','Koordainketa'),cal:tr('Calendario oficial','Egutegi ofiziala')})[k]
const portalBar=()=>'<div class="actions">'+['boe','bopv','norm','far-cima','far-bif','nom','cen4'].map(k=>sourceBtn(k,shortSource(k))).join('')+'</div>'
const pastEdition=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())>'2026-12-31'
const freshness=c=>pastEdition()&&['far','ort','pro','ayu'].includes(c.area)?info(tr('Edición de diciembre de 2026. Confirma los requisitos, importes y plazos en la edición actual antes de aplicar esta información.','2026ko abenduko edizioa. Erabili aurretik, egiaztatu indarreko baldintzak, zenbatekoak eta epeak.'),true):''
const sourceBtn=(id,title='',hash='')=>referenceLink(id,hash,icon('book',17)+esc(cleanTitle(title||src[id].title)),'mini')
const input=(id,placeholder,value='',attrs='')=>`<label class="filter">${icon('search')}<input id="${id}" type="search" maxlength="220" autocomplete="off" spellcheck="false" aria-label="${esc(placeholder)}" placeholder="${esc(placeholder)}" value="${esc(value)}" ${attrs}></label>`
function select(id,options,current='',title=''){return `<label class="select">${title?`<span>${title}</span>`:''}<select id="${id}" aria-label="${esc(title||options[0][1])}">${options.map(([k,t])=>`<option value="${esc(k)}" ${k===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`}
const areaSelect=()=>select('area',[['',tr('Todas las áreas','Arlo guztiak')],...Object.keys(areas).map(k=>[k,label(k)])],area)
const nav=k=>btn('go:'+k,icon(k==='labor'?'it':k==='catalog'?'book':k,19)+'<span>'+(menuNames[k]?tr(...menuNames[k]):label(k))+'</span>'+(k==='saved'&&saved.length?'<b>'+saved.length+'</b>':k==='review'&&Object.keys(flags).length?'<b>'+Object.keys(flags).length+'</b>':''),'nav '+(page===k?'active':''),page===k?'aria-current="page"':'')
function frame(){
 document.documentElement.lang=eu?'eu':'es'
 $('#side').innerHTML=`<div class="brand">${btn('go:home','<img src="marca.svg" alt="" width="34"><b>Ikus<span>Med</span></b>')}${ib('menu','x',tr('Cerrar','Itxi'))}</div>
 ${compactNav()}
 <div class="pilot">${btn('go:help',icon('shield',21)+'<span>'+tr('Entorno piloto','Proba-ingurunea')+'<small>'+tr('Sin datos personales','Datu pertsonalik gabe')+'</small></span>')}</div>`
 $('header').innerHTML=`<div class="bread">${btn('menu',icon(innerWidth<960?'menu':'panel',20),'ib','aria-label="'+tr('Mostrar u ocultar menú','Erakutsi edo ezkutatu menua')+'" aria-controls="side" aria-expanded="'+(innerWidth>=960&&!document.body.classList.contains?.('collapse'))+'"')}<b>${link(ext(eu?'insEU':'dir'),tr('Inspección médica','Ikuskaritza medikoa')+' ↗','headerlink')}</b><em>/</em><span>${label(page)}</span></div>
 <div class="opts">${btn('go:dir',icon('tel',17)+tr('Directorio','Direktorioa'),'place')}<div class="switch">${['ES','EU'].map((l,i)=>btn('lang:'+l,l,eu===!!i?'selected':'','aria-pressed="'+(eu===!!i)+'"')).join('')}</div>${ib('go:help','help',label('help'),22)}</div>`
}
const protect=()=>btn('go:help',icon('shield',17)+tr('No introduzcas datos personales ni clínicos identificables.','Ez sartu datu pertsonalik edo identifikatzeko datu klinikorik.'),'protect')
const searchBar=()=>`<form id="search">${icon('search',24)}<input type="search" id="query" aria-label="${tr('Buscar consulta','Bilatu kontsulta')}" value="${esc(term)}" autocomplete="off" maxlength="300" spellcheck="false" placeholder="${innerWidth<560?tr('Consulta / código','Kontsulta / kodea'):tr('Consulta, término o código…','Kontsulta, terminoa edo kodea…')}"><button class="primary">${tr('Buscar','Bilatu')}</button></form>`
const bookmark=id=>ib('save:'+id,'saved',saved.includes(id)?tr('Quitar de guardadas','Kendu gordetakoetatik'):tr('Guardar ficha','Gorde fitxa'),20,saved.includes(id))
const row=(c,answer=false)=>`<div class="row">${btn('open:'+c.id,badge(c.area)+'<span class="rowtxt"><strong>'+esc(txt(c).q)+'</strong><span>'+label(c.area)+' · '+esc(src[c.refs[0][0]].org)+'</span>'+cardReviewLine(c)+(answer?'<small>'+esc(txt(c).a)+'</small>':'')+'</span>','rowbtn')}${bookmark(c.id)}</div>`
const rows=(list,answer=false)=>'<div class="box list">'+list.map(c=>row(c,answer)).join('')+'</div>'
const noResult=()=>`<div class="box empty">${badge('search',26)}<h2>${tr('No consta en las fichas disponibles','Ez dago fitxetan jasota')}</h2><p>${tr('Prueba con otros términos o comprueba la fuente oficial. Si persiste la duda, consulta con la unidad competente.','Saiatu beste hitz batzuekin edo begiratu iturri ofiziala. Zalantzak jarraitzen badu, galdetu dagokion unitateari.')}</p><div class="actions">${['guide','sources','dir'].map(k=>btn('go:'+k,label(k),'mini')).join('')}</div></div>`
const block=()=>info(tr('Retira identificadores, fechas personales y datos de contacto. Formula la consulta con los datos generales del trámite.','Kendu identifikatzaileak, data pertsonalak eta harremanetarako datuak. Erabili izapidearen datu orokorrak.'),true)
function toolsPanel(){return '<div class="toolstack">'+Object.entries(toolsList).map(([k,v])=>btn('go:'+k,badge(k,25)+'<span><strong>'+label(k)+'</strong><small>'+tr(...v)+'</small></span>','toolcard box')).join('')+'</div>'}
function home(){
 return '<section class="hero desk-hero"><div class="eyebrow">'+tr('IKUSMED · CONSULTA DOCUMENTAL','IKUSMED · DOKUMENTU KONTSULTA')+'</div><h1>'+tr('Escritorio de trabajo','Lan-mahaia')+'</h1>'+
 '<p>'+tr('Encuentra una respuesta, un trámite o una fuente oficial.','Aurkitu erantzun bat, izapide bat edo iturri ofizial bat.')+'</p>'+
 searchBar()+'<div class="desk-hero-foot">'+btn('go:help',icon('shield',17)+tr('No introduzcas datos identificables.','Ez sartu identifikatzeko daturik.'),'protect')+'<span class="desk-keyboard" aria-hidden="true">Ctrl + K</span></div></section>'+
 '<div id="searchAnnouncement" class="desk-sr" role="status" aria-live="polite"></div><div id="instant"></div>'+homeBody()
}
const more=(n)=>n>limit?btn('more',tr('Mostrar más','Erakutsi gehiago')+' ('+(n-limit)+')','mini more'):''
function sourceItem(s,section='',hash=''){
 return referenceLink(s.id,hash,`<span class="kind ${s.kind}">${label(s.kind)}</span><span><b>${esc(cleanTitle(s.title))}</b><small>${esc(s.org)}${section?' · '+esc(section):''}</small></span>`,'source')
}
function library(){
 const keys=norm(filter).split(' ').filter(Boolean),list=sources.filter(s=>(!kind||s.kind===kind)&&(!area||s.areas.includes(area))&&keys.every(w=>s.search.includes(w)))
 return sensitive(filter)?block():heading(list.length+' '+tr(list.length===1?'fuente':'fuentes','iturri'))+(list.length?`<div class="box">${list.slice(0,limit).map(s=>sourceItem(s)).join('')}</div>`+more(list.length):noResult())
}
function catalogHits(q,a=''){
 const words=terms(q).filter(w=>w.length>2&&!['necesita','medicamento','visado','codigo','financiado','principio','activo','producto','receta','precio','dieta','importe','sanitario','aportacion','aportazio','busco','maximo','para','vida','media','ortoprotesis','cuesta','cumple'].includes(w))
 const token=norm(q).replaceAll(' ','')
 let ix=[],px=[],town=[]
 if(words.length||token.length>3){
 const significant=words.filter(w=>w.length>=5||/^\d{3}/.test(w))
 if(!a||['far','pro'].includes(a))ix=exactFirst(index.filter(v=>visaAvailable(v)&&(!a||v.source.startsWith(a))&&(catalogExact(v,q)||words.length&&words.every(w=>v.search.includes(w))||significant.some(w=>v.search.split(' ').includes(w)&&!['agua','envase','sabor','leche','natural','polvo','bolsa'].includes(w)))),catalogExact,q)
 if(!a||a==='ort')px=exactFirst(products.filter(v=>ortMatch(v,norm(q).replace(/^codigo (antiguo )?/,''),words)),ortExact,q)
 if(!a||['ges','ort'].includes(a))town=offices.filter(o=>words.some(w=>norm(o[0]+' '+o[1]).split(' ').includes(w)&&!['san','delegacion','territorial'].includes(w)))
 }
 return {ix,px,town}
}
function ixLink(x){return indexedRow(x)}
function direct(c){
 let [k,part,hash]=c.refs[0]
 return freshness(c)+'<section class="direct box">'+statusTag(c)+
 '<div class="section"><span>'+badge(c.area,18)+esc(label(c.area))+'</span>'+bookmark(c.id)+'</div>'+
 btn('open:'+c.id,esc(txt(c).q),'question')+'<p>'+esc(txt(c).a)+'</p>'+
 '<p class="meta">'+esc(txt(c).warn)+'</p><div class="actions">'+btn('open:'+c.id,tr('Ver pasos y avisos','Ikusi urratsak eta oharrak'),'primary')+sourceBtn(k,src[k].org+' · '+part,hash)+'</div></section>'
}
const searchBlock=q=>block()+(doctorCode(q)?jump('colegiados','colegiados'):'')
function results(){
 if(publicTel(term))return phoneResults(term)
 if(sensitive(term))return searchBlock(term)
 if(oskGlobalMatch(term).length&&(isPhoneQuery(term)||/\b(osakidetza|sapu|peaz|centro (?:de )?salud|osasun zentro\w*)\b/.test(norm(term))))return oskResults(term)
 if(!flow&&term.trim()){flow=classify(term);if(flow?.topic!=='privacy'&&(isPhoneQuery(term)||vaQuery(term)))flow=null}
 const contracted=(!area||area==='rei')&&!outside(term)&&flow?.topic!=='privacy'?concertHits(term):''
 if(flow)return contracted+(flow.topic==='privacy'?'':shortcuts(term))+flowView()+(flow.topic==='privacy'?'':textMatches(term))
 if(outside(term))return noResult()
 if(missingYear(term))return info(tr('No consta una convocatoria para ese año en esta base. Solo se ha incorporado la de 2026, ya cerrada. Revisa las publicaciones de Salud antes de aplicar sus condiciones.','Ez dago urte horretako deialdirik bilduma honetan. 2026koa bakarrik dago eta itxita dago. Begiratu Osasunaren argitalpenak baldintzak aplikatu aurretik.'),true)+sourceBtn('norm')+cardsBar(['ayu-adherencia'])
 const list=rank(cards.filter(c=>!area||c.area===area),term),{ix,px,town}=catalogHits(term,area)
 const docs=term&&terms(term).length?sources.filter(s=>(!area||s.areas.includes(area))&&terms(term).every(w=>s.search.includes(w))).slice(0,5):[]
 let h=(!visaState.ok&&(!area||area==='far')?visaNotice():'')+shortcuts(term)+contracted+lawLinks(term)+((!area||area==='far')?drugLinks(term)+relatedActive(term):'')
 const dial=isPhoneQuery(term)&&(matchContacts(term).length||oskGlobalMatch(term).length)
 if(dial)h=phoneResults(term)+h;else if(oskGlobalMatch(term).length)h=oskResults(term)+h
 if(vaQuery(term))h+='<div class="actions extras">'+jump('dva','file')+sourceBtn('va-cita',tr('Pedir cita previa','Hartu hitzordua'))+sourceBtn('va-model',tr('Modelo DVA','Agiri eredua'))+'</div>'
 if(/ortoprotes|catalogo ort|linfedema|presoterapia|protesis.*miembro|ortoprotesien/.test(norm(term))&&!dial)h+='<div class="actions extras">'+toOrth()+quickCard('ort-ec')+'</div>'
 if(!dial&&/ortopedia|conveniad|itunpeko|establecimiento/.test(norm(term))){
 const m=stores.filter(x=>terms(term).some(t=>t.length>=4&&norm(x.town).split(' ').includes(t)))
 if(m.length)h+=heading(tr('Ortopedias conveniadas','Itunpeko ortopediak')+' · '+m.length,btn('storetown:'+m[0].town,tr('Ver directorio','Ikusi direktorioa'),'textbtn'))+m.slice(0,3).map(storeRow).join('')
 }else if(!dial&&town.length)h+=heading(label('dir'))+town.map(office).join('')
 if((!h||vaQuery(term)&&!dial)&&list.length&&term.trim()&&(specific(norm(term))===list[0].id||norm(term)===norm(txt(list[0]).q)||(!specific(norm(term))&&terms(term).length>=2&&list[0].search[0].filter(w=>terms(term).includes(w)).length>=Math.max(2,Math.ceil(terms(term).length*.65))))){
 h+=direct(list.shift())
 }
 if(px.length)h+=heading(tr('Catálogo ortoprotésico · Euskadi y SNS','Ortoprotesien katalogoa · Euskadi eta OSN'),btn('showpx',tr('Abrir catálogo','Ireki katalogoa'),'textbtn'))+ortResultRows(px,term)
 if(ix.length)h+=heading(tr('Listados de Euskadi','Euskadiko zerrendak')+' · '+ix.length,btn('showix',tr('Ver catálogo','Ikusi katalogoa'),'textbtn'))+catalogRows(ix,term,4)+info(tr('Una coincidencia en el índice no acredita la financiación. Comprueba presentación, indicación y edición en la fuente.','Aurkibidean agertzeak ez du finantzaketa egiaztatzen. Egiaztatu aurkezpena, indikazioa eta edizioa iturrian.'))
 if(list.length)h+=heading(list.length+' '+(h?tr(list.length===1?'ficha relacionada':'fichas relacionadas','fitxa lotuta'):tr(list.length===1?'ficha':'fichas','fitxa')),btn('go:guide',icon('guide',17)+label('guide'),'textbtn'))+rows(list.slice(0,limit))+more(list.length)
 h+=textMatches(term)
 if(docs.length)h+=heading(label('sources'))+'<div class="box">'+docs.map(s=>sourceItem(s)).join('')+'</div>'
 if(!h&&(/visado|medicamento|farmac|bisatu|botika/.test(norm(term))||/^\d{6}$/.test(term.trim())))return noResult()+'<div class="actions extras">'+sourceBtn('far-cima','CIMA')+sourceBtn('far-bif','BIFIMED')+sourceBtn('far-gv')+'</div>'
 return h||noResult()
}
function pageIntro(){
 if(page==='home')return home()
 let top='<div class="title"><h1>'+label(page)+'</h1>'+(areas[page]?btn('start:'+page,icon('guide',18)+label('guide'),'mini'):'')+'</div>'
 if(page==='visado')return top+visaWorkPage()
 if(page==='ortocircuito')return top+ortWorkPage()
 if(page==='derivaciones')return top+derivWorkPage()
 if(page==='atencion')return top+adminWorkPage()
 if(page==='novedades')return top+newsPage()
 if(page==='aprendizaje')return top+learningPage()
 if(page==='colegiados')return top+doctorPage()
 if(page==='seguridad')return top+ssPage()
 if(page==='zonas')return top+zonePage()
 if(page==='labor')return top+laborPage()
 if(page==='espera')return top+waitPage()
 if(page==='mapa')return top+mapPage()
 if(page==='normas')return top+'<div class="actions">'+jump('mapa','mapa')+jump('sources','sources')+'</div>'+textPage()
 if(page==='conciertos')return top+concertPage()
 if(page==='services')return top+servicePage()
 if(page==='dva')return top+vaPage()
 if(page==='saved')return top+(saved.length?rows(saved.map(k=>byId[k])):`<div class="box empty">${badge('saved')}<h2>${tr('Ten tus fichas a mano','Izan fitxak eskura')}</h2><p>${tr('Usa el marcador de una ficha para guardarla en este navegador.','Erabili fitxaren laster-marka nabigatzaile honetan gordetzeko.')}</p>${btn('go:all',label('all'),'primary')}</div>`)
 if(page==='sources')return top+portalBar()+info(tr('Selección de fuentes públicas consultadas el 17, 18 y 27/12/2026. Abre la versión oficial antes de aplicar un criterio. Los listados mensuales pueden cambiar.','2026/12/17an, 18an eta 27an kontsultatutako iturri publikoen hautaketa. Ireki bertsio ofiziala irizpidea aplikatu aurretik. Hilabeteko zerrendak alda daitezke.'))+'<div class="controls">'+input('filter',tr('Buscar por título, norma o entidad','Bilatu izenburua, araua edo erakundea'),filter)+areaSelect()+select('kind',[['',tr('Todos los tipos','Mota guztiak')],...['norma','tramite','guia'].map(k=>[k,label(k)])],kind)+'</div><div id="out">'+library()+'</div>'
 if(areas[page]||['all','results'].includes(page)){
 let extras={it:['calc','seguridad','zonas','labor','it6','mt'],far:['visado','live','catalog','far-cima','far-bif','far-gv','nom'],pro:['pro-index','pro-an1','pro-an2'],ort:['ortocircuito','ort-index','dir','ort5'],ayu:['dva','aid','ayu2'],cen:['colegiados','cen3','cen4','reg'],seg:['seg1','seg2'],rei:['derivaciones','conciertos','rei2','rei3','rei4'],der:['atencion','sapu','derechos','aepd','mapa'],ges:['atencion','dir','calc','espera','sapu']}[page]
 return top+'<div class="controls">'+searchBar()+(areas[page]?'':areaSelect())+'</div>'+protect()+(extras?'<div class="actions extras">'+extras.map(k=>k==='ort-index'?toOrth():['pro-index','catalog'].includes(k)?btn('cat:'+(k==='catalog'?'far':'pro'),label('catalog'),'mini'):src[k]?sourceBtn(k,({'far-cima':'CIMA','far-bif':'BIFIMED',cen3:tr('Tramitación','Izapideak'),cen4:'REGCESS',seg1:tr('Decreto 149/2007','149/2007 Dekretua')})[k]):btn('go:'+k,icon(k,17)+(k==='aid'?tr('Comprobar ayuda','Egiaztatu laguntza'):label(k)),'mini')).join('')+'</div>':'')+(page==='ort'?shelf():'')+'<div id="out">'+results()+'</div>'
 }
 return top+contextBar()+toolView()
}
function render(){
 frame()
 document.title=label(page)+' · IkusMed · Gipuzkoa'
 $('#main').innerHTML=pageIntro()+`<footer><span>${icon('calendar',16)}${tr('Consulta de fuentes · 17–29 dic 2026','Iturrien kontsulta · 2026 abe 17–29')}</span>${btn('go:help',tr('Piloto pendiente de validación profesional','Proba profesionalek balioztatu gabe'),'textbtn')}</footer>`
}
function go(next,options={}){
 clearTimeout(queryTimer)
 if(page==='visado'||next==='visado')resetVisaWork(next==='visado'?options:{})
 if(page==='ortocircuito'||next==='ortocircuito')resetOrtWork(next==='ortocircuito'?options:{})
 if(page==='derivaciones'||next==='derivaciones')resetDerivWork(next==='derivaciones'?options:{})
 if(page==='atencion'||next==='atencion')resetAdminWork(next==='atencion'?options:{})
 if(next==='novedades')resetNewsWork(options);else if(page==='novedades')nw=null
 if(next==='aprendizaje'){if(page!==next||!learning)resetLearning(options);else learning.view=learnSections.includes(options.tab)?options.tab:'path'}else if(page==='aprendizaje')learning=null
 if(page==='colegiados'&&next!==page)resetDoctors()
 closeDialog();menuState(false)
 if(!options.keep){flow=null;currentCase='';calcMemo={};confirmList=''}
 page=next;area=areas[next]?next:options.area||'';term=options.term||'';filter=options.filter||'';kind='';limit=20
 if(next==='labor')resetLabor(options.tab);if(next==='espera')resetWait(options.tab);resetTool(options);kind=options.kind||'';productFamily=options.family||'';limit=options.limit||20;restoreCatalog(options)
 const h='#'+page+(options.tab?'/'+options.tab:'')+(page==='catalog'&&(options.entry||kind)?'/'+(options.entry||kind):'')+(page==='calc'&&options.product?'/'+options.product.replace(' ',''):'')
 if(location.hash!==h)history.pushState(null,'',h)
 render();scrollTo(0,0);$('#main').focus?.({preventScroll:true})
}
function route(){
 clearTimeout(queryTimer)
 resetVisaWork()
 resetOrtWork()
 resetDerivWork()
 resetAdminWork()
 nw=null
 if(page==='colegiados')resetDoctors()
 menuState(false)
 if($('#reader').open)$('#reader').close()
 const [k,v,code]=location.hash.slice(1).split('/')
 if(k==='f'&&Object.hasOwn(byId,v)){if(!$('#side').children.length)render();openCard(v,false);return}
 let next=Object.hasOwn(areas,k)||['home','services','conciertos','dva','saved','sources','tools','review','all','results','calc','guide','lists','dir','catalog','help','aid','live','normas','espera','mapa','labor','colegiados','seguridad','zonas','visado','ortocircuito','derivaciones','atencion','novedades','aprendizaje'].includes(k)?k:'home'
 closeDialog();flow=null;currentCase='';confirmList='';calcMemo={};page=next;area=areas[next]?next:'';term='';filter='';kind='';limit=20;resetTool({tab:v,product:next==='calc'&&v==='ort'&&products.find(p=>p.codePart===norm(code))?.code});restoreCatalog({entry:next==='catalog'?code:''})
 if(next==='aprendizaje'){if(!learning)resetLearning({tab:v});else learning.view=learnSections.includes(v)?v:'path'}else learning=null
 if(next==='labor')resetLabor(v)
 if(next==='espera')resetWait(v,code)
 if(next==='conciertos')kind=v||''
 if(next==='normas'&&volumes.some(t=>t.id===v))kind=v
 render()
 if(next==='normas'&&kind&&code)openPassage(kind+'~'+code)
}
function closeDialog(){if($('#modal .toast'))document.body.append($('.toast'));if($('#modal').open)$('#modal').close();active=''}
function closeCard(){closeDialog();if(location.hash.startsWith('#f/'))history.replaceState(null,'',returnPath||'#'+page);if(page==='home'&&!term&&$('#homebody'))$('#homebody').outerHTML=homeBody()}
let returnPath=''
function openCard(id,push=true){
 if(!location.hash.startsWith('#f/'))returnPath=location.hash||'#home'
 else if(!push&&!active)returnPath='#'+page
 if(!Object.hasOwn(byId,id))return
 if(push){if(location.hash.startsWith('#f/'))history.replaceState(null,'','#f/'+id);else history.pushState(null,'','#f/'+id)}
 active=id;recents=[id,...recents.filter(k=>k!==id)].slice(0,6)
 const c=byId[id],v=txt(c),b=$('#modal'),a=c.area
 const related=cards.filter(k=>k.area===a&&k.id!==id).sort((a,b)=>common(b,c)-common(a,c)).slice(0,3)
 if($('#modal .toast'))document.body.append($('.toast'));b.innerHTML=`<div class="dialogbar"><span>${badge(a,18)}${label(a)}</span><div class="actions">${bookmark(id)}${ib('close','x',tr('Cerrar','Itxi'),23)}</div></div>
 <article>${statusTag(c)}${freshness(c)}<p class="meta translation-status">${tr('Revisión lingüística profesional pendiente. Consulta el original de la norma.','Hizkuntza-berrikuspen profesionala egiteke. Arauaren jatorrizko testua kontsultatu.')}</p><h1 id="cardTitle">${esc(v.q)}</h1><p class="answer">${esc(v.a)}</p>
 <h2>${tr('Qué hacer','Zer egin')}</h2><ol>${v.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
 ${info(esc(v.warn),true)}
 <details open><summary>${tr('Fundamento y fuentes','Oinarria eta iturriak')} · ${c.refs.length}</summary>
 <div class="box">${c.refs.map(([i,part,h])=>sourceItem(src[i],part,h)).join('')}</div></details>
 ${governance(c)}${remoteFor(c)}<p class="meta">${tr('Fuentes consultadas el '+reviewed(c)+'. Verifica la vigencia antes de actuar. Pendiente de validación por Inspección.','Iturrien kontsulta · '+reviewed(c)+'. Egiaztatu indarraldia jardun aurretik. Ikuskaritzak balioztatu gabe.')}</p>
 <div class="actions noprint">${id==='rei-concertado'?jump('conciertos','book'):''}${id.startsWith('rei-')||id.startsWith('via-')?btn('dw:start',tr('Circuito de derivaciones','Deribazioen ibilbidea'),'mini'):''}${awTopics.some(t=>t.cards.includes(id))?btn('aw:card-'+id,tr('Guion de atención','Arreta-gidoia'),'mini'):''}${crossLinks(c)}${workflowActions(c)}${a==='far'?btn('go:live',label('live'),'mini'):''}${['far','pro','ort'].includes(a)?btn('cat:'+a,icon('book',17)+label('catalog'),'mini'):''}${isVA(c)?jump('dva','file'):a==='ayu'&&id!=='ayu-tarjeta'?btn('go:aid',tr('Comprobar copago','Egiaztatu koordainketa'),'mini'):''}${id==='ges-dir'?btn('go:dir',label('dir'),'mini'):''}
 ${btn('copy',icon('copy',17)+tr('Copiar','Kopiatu'),'mini')}${btn('print',icon('print',17)+tr('Imprimir','Inprimatu'),'mini')}</div>
 <div class="noprint">${btn('flag',icon('flag',17)+(flags[id]?tr('Marcada para revisar','Berrikusteko markatua'):tr('Señalar error o información incompleta','Adierazi akatsa edo hutsunea')),'textbtn report')}<div id="reasons"></div>
 ${heading(tr('Consultas relacionadas','Lotutako kontsultak'))}${related.map(k=>btn('open:'+k.id,esc(txt(k).q),'related')).join('')}</div></article>`
 b.setAttribute('aria-labelledby','cardTitle')
 if(!b.open)b.showModal();b.scrollTop=0;b.querySelector('[data-a="close"]').focus({preventScroll:true})
}
function common(a,b){return a.search[0].filter(w=>b.search[0].includes(w)).length*3+a.search[1].filter(w=>b.search[1].includes(w)).length}
function copyText(s){
 const done=()=>toast(tr('Copiado con las referencias','Erreferentziekin kopiatuta'))
 function fallback(){const a=document.createElement('textarea');a.value=s;($('#modal').open?$('#modal article'):$('#main')).prepend(a);a.select();if(document.execCommand('copy')){a.remove();done()}else toast(tr('Selecciona el texto y copia manualmente.','Hautatu eta kopiatu testua eskuz.'))}
 if(navigator.clipboard)navigator.clipboard.writeText(s).then(done,fallback);else fallback()
}
function cardText(c){let v=txt(c);return [v.q,stateText(c),...govRows(c).map(p=>p.join(" · ")),v.a,...v.steps.map((s,i)=>i+1+'. '+s),v.warn,...c.refs.map(([k,t,h])=>src[k].title+' · '+t+' '+ext(k,h)),tr('IkusMed · Piloto sin validar','IkusMed · Balioztatu gabeko proba')+' · '+reviewed(c)].join('\n\n')}
const reasons=[['Revisar la respuesta','Berrikusi erantzuna'],['Fuente desactualizada','Iturri zaharkitua'],['Falta información','Informazioa falta da'],['Revisar traducción','Berrikusi itzulpena']]
function dispatch(a,b){
 if(a==='visa')return visaWorkAction(b)
 if(a==='ow')return ortWorkAction(b)
 if(a==='dw')return derivWorkAction(b)
 if(a==='aw')return adminWorkAction(b)
 if(a==='nw')return newsAction(b)
 if(a==='learn')return learnAction(b)
 if(a==='osk')return go('dir',{tab:'osakidetza',filter:b==='results'&&!sensitive(term)?term:b==='results'&&publicTel(term)?term:''})
 if(a==='deskreset')return deskReset()
 if(a==='zone')return zoneAction(b)
 if(a==='ss')return go('seguridad',{tab:b})
 if(a==='sspick')return ssPick(b)
 if(a==='ssreset'||a==='ssexample')return ssFill(a==='ssexample')
 if(a==='doctor')return doctorAction(b)
 if(a==='sick')return sickAction(b)
 if(a==='labor')return laborAction(b)
 if(a.startsWith('wait'))return waitAction(a,b)
 if(a==='territorial')return go('calc',{tab:'local'})
 if(a==='concert')return go('conciertos',{kind:b,tab:b})
 if(a==='passage')return openPassage(b)
 if(a==='textsearch')return go('normas',{filter:term})
 if(a==='volume')return go('normas',{kind:b,tab:b})
 if(a==='read')return readDocument(b)
 if($('#reader').open)$('#reader').close()
 if(a==='endread')return
 if(a==='storelist')return go('dir',{tab:'stores',kind:b})
 if(['path','choose','edit','resumecase','casecalc','caselist','resumecheck','newcheck','watch','article','batch','affected','drug','byactive','selectactive','packs'].includes(a))return flowAction(a,b)
 switch(a){
 case 'ix':case 'life':case 'shelf':return catalogAction(a,b)
 case 'telcopy':return copyText(b)
 case 'contact':return go('dir',{filter:b})
 case 'go':return b==='catalog'?go('catalog',{tab:'ort'}):go(b)
 case 'menu':return toggleMenu()
 case 'lang':clearTimeout(queryTimer);eu=b==='EU';storage.set('eu',eu);render();if(active)openCard(active,false);if(page==='home'&&term)refresh();break
 case 'open':return openCard(b)
 case 'close':return closeCard()
 case 'save':saved=saved.includes(b)?saved.filter(k=>k!==b):[b,...saved];storage.set('saved',saved);frame();if(page==='saved')render();if(page==='home'&&!active&&!term.trim())deskRefresh(false,'[data-a="save:'+b+'"]');$$('[data-a="save:'+b+'"]').forEach(el=>el.outerHTML=bookmark(b));toast(saved.includes(b)?tr('Ficha guardada','Fitxa gordeta'):tr('Quitada de guardadas','Gordetakoetatik kendua'));break
 case 'clear':recents=[];render();break
 case 'copy':return copyText(cardText(byId[active]))
 case 'print':return window.print()
 case 'flag':$('#reasons').innerHTML=info(tr('Crea una tarea en Revisiones de este navegador. No se envía a terceros.','Sortu zeregin bat nabigatzaile honetako Berrikuspenak atalean. Ez da inora bidaltzen.'))+'<div class="actions">'+reasons.map((r,i)=>btn('reason:'+i,tr(...r),'mini')).join('')+'</div>';break
 case 'reason':flags[active]={reason:+b,date:new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())};storage.set('flags',flags);frame();$('#reasons').innerHTML=info(tr('Tarea creada en Revisiones.','Zeregina sortu da Berrikuspenetan.'));if(page==='review')render();break
 case 'more':limit+=40;refresh();break
 case 'storetown':return go('dir',{tab:'stores',filter:b})
 case 'showix':case 'showpx':{
 const hits=catalogHits(term,area)
 const key=a==='showpx'?'ort':hits.ix[0]?.source==='pro-list'?'pro':'far'
 const code=hits.px.find(p=>norm(term).replaceAll(' ','').includes(p.codePart))
 return go('catalog',{tab:key,filter:key==='ort'&&code?code.code:term})
 }
 default:toolAction(a,b)
 }
}
function refresh(){
 const resultTarget=page==='home'?$('#instant'):$('#out')
 resultTarget?.removeAttribute?.('aria-busy')
 if(page==='home'){
 $('#homebody').hidden=!!term.trim()
 $('#instant').innerHTML=term.trim()?results():''
  const announcement=$('#searchAnnouncement')
  if(announcement)announcement.textContent=term.trim()?(sensitive(term)&&!publicTel(term)?tr('Consulta bloqueada. Revisa el aviso de privacidad.','Kontsulta blokeatuta. Irakurri pribatutasun-oharra.'):tr('Resultados de búsqueda actualizados.','Bilaketaren emaitzak eguneratuta.')):''
 }else if(page==='mapa')$('#out').innerHTML=indexNorms()
 else if(page==='conciertos')$('#out').innerHTML=concertList()
 else if(page==='normas')$('#out').innerHTML=textResults()
 else if(page==='sources')$('#out').innerHTML=library()
 else if(['results','all'].includes(page)||areas[page])$('#out').innerHTML=results()
 else updateTool()
}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='owForm')return owLookup($('#owCode').value);if(e.target.id==='vwForm')return visaWorkLookup($('#vwCode').value);if(e.target.matches('.cnform')){loadCN();return}if(e.target.id==='search'){clearTimeout(queryTimer);term=$('#query').value.trim();if(sensitive(term)&&!publicTel(term)){const warning=searchBlock(term);term='';$('#query').value='';if(page==='home'){$('#instant').innerHTML=warning;$('#homebody').hidden=true}else $('#out').innerHTML=warning;return}if(page==='home')go(term?'results':'all',{term,keep:true});else refresh()}})
document.addEventListener('click',e=>{if(e.target.closest('.skip')){e.preventDefault();$('#main').focus();return}let el=e.target.closest('[data-a]');if(el){let [a,b]=el.dataset.a.split(':');dispatch(a,b)}else if(e.target===$('#veil'))menuState(false,true);else if(e.target===$('#modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCard()}})
document.addEventListener('input',e=>{let {id,value}=e.target;if(id==='learnQuery')return learnInput(value);if(id==='owCode')return owInput(value);if(id==='vwCode')return visaWorkInput(value);if(id==='sectionQuery')return findDestination(value);if(id==='cn'){if($('#medresult'))$('#medresult').replaceChildren();cn='';return}
 if(e.target.dataset.num){if(page==='calc'&&tab==='it'&&numbers[id]!==value)delete numbers.demo;if(page==='calc'&&tab==='it'&&['previous','start'].includes(id)&&numbers[id]!==value){delete numbers.itPrior;const prior=$('#itPrior');if(prior)prior.value=''}if($('#verified')){numbers.verified=false;$('#verified').checked=false}numbers[id]=value;updateTool();return}
 if(['query','filter'].includes(id)){flow=null;currentCase='';limit=20
  if(id==='query'){
   clearTimeout(queryTimer);term=value
   if(!term.trim()||sensitive(term)){refresh();return}
   const target=page==='home'?$('#instant'):$('#out')
   if(page==='home'&&$('#homebody'))$('#homebody').hidden=true
   if(target){target.setAttribute?.('aria-busy','true');target.innerHTML='<p class="search-progress" role="status">'+tr('Buscando…','Bilatzen…')+'</p>'}
   queryTimer=setTimeout(()=>refresh(),90)
  }else{filter=value;refresh()}
 }})
document.addEventListener('change',e=>{const el=e.target;if(learnChange(el))return;if(newsChange(el))return;if(adminWorkChange(el))return;if(derivWorkChange(el))return;if(ortWorkChange(el))return;if(visaWorkChange(el))return;if(deskChange(el))return;if(el.id.startsWith('labor'))return laborChange(el);if(el.id.startsWith('wait'))return waitChange(el.id,el.value);if(el.id==='substance'){serial++;$('#byactive').replaceChildren();return}if(el.id==='visaFilter'||el.id==='nutri'){if(el.id==='visaFilter')visibility=el.value;else nutriGroup=el.value;limit=20;refresh();return}if(el.id==='family'||el.id==='territory'){if(el.id==='family')productFamily=el.value;else kind=el.value;limit=20;refresh();return}if(el.id==='area'||el.id==='kind'){flow=null;currentCase='';if(el.id==='area')area=el.value;else kind=el.value;limit=20;refresh()}else toolChange(el)})
document.addEventListener('keydown',e=>{if($('#reader').open)return;if(e.key==='Escape'&&document.body.classList.contains('menu'))menuState(false,true);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!active){e.preventDefault();menuState(false);if(!$('#query'))go('home');$('#query').focus()}})
$('#modal').addEventListener('cancel',e=>{e.preventDefault();closeCard()})
window.addEventListener('popstate',route)
async function init(){
 try{
 const release=typeof visaManifest==='object'&&typeof visaManifest?.criteriaSha256==='string'?visaManifest.criteriaSha256.slice(0,12):'unverified'
 const visas=fetch('visados.json?v='+release).then(r=>r.ok===false?null:r.json()).catch(()=>null)
 const texts=fetch('normas.json').then(r=>r.json()).catch(()=>[])
 const files=await Promise.all(['it','far','ort','ayu','cen','ges','viajes','derechos','presentaciones','establecimientos'].map(k=>fetch('data/'+k+'.json'+(k==='far'?'?v='+release:'')).then(r=>r.json())))
 const directoryData=files.pop();meds=files.pop();let group=new Map()
 for(let f of files){for(let s of f.sources){
 src[s.id]=s
 if(!group.has(s.url))group.set(s.url,{...s,areas:[],search:''})
 const u=group.get(s.url);u.search+=' '+norm(s.title+' '+s.org+' '+s.url)
 if(s.id==='rei6')u.title=s.title
 }
 if(f.stores)stores=f.stores.map(o=>({...o,region:'Gipuzkoa'})).concat(directoryData.entries)
 if(f.products)products=f.products.map(idxProduct)
 if(f.index)index=f.index.map(v=>({...v,search:norm([v.term,v.atc,v.pack,v.company,...(v.brands||[])].join(' '))}))
 }
 sources=[...group.values()]
 cards=files.flatMap(f=>f.cards).map(c=>{byId[c.id]=c;for(let [k] of c.refs)group.get(src[k].url).areas.push(c.area);return prepare(c,src)})
 for(let k of ['adapt','adaptEU','adaptAlt','storesAll','storesA','storesB','baremo'])group.get(src[k].url).areas.push('ort')
 group.get(src.pf.url).areas.push('far')
 for(let k of ['insEU','ley40','ley16'])group.get(src[k].url).areas.push(...Object.keys(areas))
 group.get(src.nom.url).areas.push('far','pro')
 for(let k of ['norm','bopv','boe'])group.get(src[k].url).areas.push(...Object.keys(areas))
 group.get(src['far-list'].url).areas.push('far','pro');group.get(src['pro-list'].url).areas.push('pro')
 await attachVisas(await visas,files[1])
 indexTexts(await texts)
 nwSanitizeStorage()
 saved=saved.filter(k=>byId[k]);for(let k in flags)if(!byId[k])delete flags[k]
 route()
 }catch(e){console.error(e);$('#main').innerHTML='<div class="box empty">No se pudo abrir la documentación. Comprueba la conexión y recarga la página.</div>'}
}
window.addEventListener('DOMContentLoaded',init)
