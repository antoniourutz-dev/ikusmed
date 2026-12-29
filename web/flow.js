'use strict'
let flow=null,currentCase='',calcMemo={},serial=0,confirmList='',meds=[],cn='',statusMap=storage.get('control',{}),statusLog=storage.get('history',[]),remoteData={}
const topics={it:['Alta o propuesta','Alta edo proposamena','it'],recaida:['Recaída','Berrerortzea','time'],via:['Desplazamientos','Joan-etorriak','pin'],far:['Visado','Bisatua','far'],ort:['Ortoprótesis','Ortoprotesiak','ort'],centro:['Centros','Zentroak','cen'],vigencia:['Directriz 1/2026','1/2026 Jarraibidea','file']}
const quickPaths=()=>'<div class="quickpaths noprint">'+Object.entries(topics).slice(0,6).map(([k,[es,eu,i]])=>btn('path:'+k,icon(i,17)+tr(es,eu),'mini')).join('')+'</div>'
function setFlow(topic,v={}){flow={topic,v:{...v}};currentCase='';calcMemo={}}
const originTitle=()=>tr(...topics[flow.topic])
function privacyNotice(){return '<div class="box pad privacy">'+badge('shield')+'<h2>'+tr('No introduzcas historias clínicas','Ez sartu historia klinikorik')+'</h2><p>'+tr('Tampoco pegues informes ficticios, iniciales, identificadores ni datos de contacto. Describe solo el trámite, el emisor y el momento del proceso. El filtro no anonimiza textos.','Ez itsatsi asmatutako txostenik, inizialik, identifikatzailerik edo harremanetarako daturik ere. Adierazi soilik izapidea, igorlea eta prozesuaren unea. Iragazkiak ez du testua anonimizatzen.')+'</p>'+btn('go:help',label('help'),'mini')+'</div>'}
function chips(){
 return Object.entries(flow.v).map(([k,id])=>{
 const item=questions[k]?.slice(2).find(a=>a[0]===id)
 const prefix={yearlimit:['Antes de 12 meses','12 hilabete baino lehen'],permission:['Autorización','Baimena'],companion:['Acompañante','Laguntzailea'],overnight:['Pernocta','Gaualdia'],same:['Misma patología o similar','Patologia bera edo antzekoa'],dispense:['Dispensación','Ematea'],ortcode:['Código','Kodea'],ortrenew:['Justificación','Justifikazioa']}
 return btn('edit:'+k,(prefix[k]?esc(tr(...prefix[k]))+' · ':'')+esc(item?tr(...item.slice(1)):tr('Sin confirmar','Baieztatu gabe'))+icon('x',14),'chip','title="'+esc(tr(...questions[k]))+'"')
 }).join('')
}
function continuation(x){
 const t=flow.topic,v=flow.v
 const caution={
 mutua:['Un alta emitida por una mutua y una propuesta son actos diferentes. Verifica quién firma y la cobertura antes de escoger la vía.','Mutuaren alta eta proposamena ekintza desberdinak dira. Egiaztatu sinatzailea eta estaldura.'],
 proposal:['La combinación no coincide con la propuesta de mutua por contingencia común en el tramo inicial.','Hautaketa ez dator bat hasierako tarteko mutuaren proposamen arruntarekin.'],
 end:['Revisa la resolución y la prolongación de efectos económicos. No extrapoles las reglas de los primeros 365 días.','Egiaztatu ebazpena eta ondorio ekonomikoen luzapena. Ez aplikatu lehen 365 egunetako arauak.'],
 out:['Fuera de los 180 días de la regla general. Comprueba si hay resolución de incapacidad permanente o un supuesto especial.','Arau orokorraren 180 egunetatik kanpo. Egiaztatu ezintasun iraunkorreko ebazpenik edo kasu berezirik dagoen.'],
 same:['No apliques la regla de recaída de patología igual o similar. Confirma la calificación en el circuito profesional.','Ez aplikatu patologia bera edo antzekoagatiko berrerortze-araua. Egiaztatu kalifikazioa.'],
 edge:['Distingue la fecha de expedición del alta de la fecha de efectos. Contrasta el cómputo antes de asignar competencia.','Bereizi altaren emate-data eta ondorioen data. Egiaztatu zenbaketa eskumena esleitu aurretik.'],
 tripyear:['La base incorpora la Directriz 1/2026. Comprueba la disposición aplicable a la fecha de presentación.','Bildumak 1/2026 Jarraibidea du. Egiaztatu aurkezpen-datari dagokion araua.'],
 indic:['Identifica el código nacional y comprueba la indicación autorizada y la financiada por separado.','Identifikatu kode nazionala eta bereiz egiaztatu baimendutako eta finantzatutako indikazioak.'],
 ortcode:['Busca el código en el catálogo y confírmalo en el anexo del SNS.','Bilatu kodea katalogoan eta egiaztatu OSNren eranskinean.']
 }
 const refs={it:['it1','#a170'],recaida:['it1','#a169'],via:['via1','#page=8'],ort:['ort1','#anvi'],far:['far-gv',''],centro:['cen3','']}[t]
 let message=caution[x]||[tr('Falta contrastar el supuesto con el documento original.','Jatorrizko agiria egiaztatu behar da.'), 'Jatorrizko agiria egiaztatu behar da.']
 if(t==='via'&&!caution[x])message=['Faltan requisitos o documentación. No es posible fijar una cuantía ni confirmar el derecho.','Baldintzak edo agiriak falta dira. Ezin da zenbatekorik ezarri edo eskubidea baieztatu.']
 return info('<b>'+tr('Sin criterio concluyente. ','Ez dago irizpide erabakigarririk. ' )+'</b>'+tr(...message),true)+'<div class="actions">'+(questions[x]?btn('edit:'+x,tr('Revisar el dato','Berrikusi datua'),'primary'):'')+sourceBtn(refs[0],tr('Consultar la fuente','Kontsultatu iturria'),refs[1])+(t==='ort'||t==='far'?btn('cat:'+t,label('catalog'),'mini'):'')+btn('go:dir',label('dir'),'mini')+'</div>'
}
function flowView(){
 const {topic,v={}}=flow
 if(topic==='privacy')return privacyNotice()
 const r=decide(topic,v)
 let elements='<div class="flowhead"><span>'+badge(topics[topic][2],19)+'<b>'+originTitle()+'</b></span>'+btn('path:'+topic,tr('Empezar de nuevo','Berriz hasi'),'textbtn')+'</div>'
 if(Object.keys(v).length)elements+='<div class="actions facts">'+chips()+'</div>'
 if(r.ask){
 const k=r.ask,q=questions[k]
 elements+='<h2 id="decisionTitle" tabindex="-1">'+tr(...q)+'</h2><div class="options">'+q.slice(2).map(([id,a,b])=>btn('choose:'+k+'-'+id,tr(a,b),'option')).join('')+'</div>'+btn('choose:'+k+'-unknown',tr('No puedo confirmarlo','Ezin dut baieztatu'),'textbtn unknown')
 }else if(r.stop)elements+=continuation(r.stop)
 else if(byId[r.id]){
 const c=byId[r.id]
 currentCase=c.id
 elements+=decisionSummary(c)+'<div class="actions">'+btn('open:'+r.id,icon('book',18)+tr('Pasos y fundamento','Urratsak eta oinarria'),'primary')+workflowActions(c)+'</div>'
 if(topic==='via'&&['via-tarifas','via-ambulatorio'].includes(r.id))elements+=tripTable()
 if(topic==='via'&&r.id!=='via-vigencia')elements+=cardsBar(['via-vigencia','via-justificantes','via-limite'])
 if(topic==='ort')elements+='<div class="actions noprint">'+btn('ow:start',tr('Abrir circuito de ortoprótesis','Ireki ortoprotesien ibilbidea'),'primary')+'</div>'
 if(topic==='far'&&r.id==='far-visado')elements+='<div class="actions">'+btn('visa:start',tr('Comprobar visado por presentación','Egiaztatu bisatua aurkezpenaren arabera'),'primary')+'</div>'+cnPanel()
 }
 return '<div class="flow box pad" aria-live="polite">'+elements+'</div>'
}
function flowAction(a,b){
 if(a==='path'){setFlow(b);go('guide',{keep:true});return}
 if(a==='choose'||a==='edit'){
 const [k,v]=b.split('-')
 if(a==='edit')delete flow.v[k];else flow.v[k]=v
 if(k==='act'&&a==='edit'){delete flow.v.issuer;delete flow.v.stage;delete flow.v.cause;delete flow.v.yearlimit}
 if(k==='issuer'&&a==='edit'){delete flow.v.stage;delete flow.v.cause;delete flow.v.yearlimit}
 if(k==='expense'&&a==='edit'){delete flow.v.companion;delete flow.v.overnight}
 if(a==='edit'&&['risk','phase'].includes(k)){delete flow.v.stage;delete flow.v.cause;delete flow.v.yearlimit}
 if(a==='edit'&&k==='ort'){delete flow.v.ortcode;delete flow.v.ortrenew;delete flow.v.dispense}
 if(a==='edit'&&k==='drug')delete flow.v.indic
 if(a==='edit'&&k==='same')delete flow.v.elapsed
 if(a==='edit'&&k==='tripyear')flow.v={}
 if(k==='previous'&&a==='edit'){delete flow.v.same;delete flow.v.elapsed}
 currentCase='';calcMemo={}
 if(page==='guide')render();else refresh()
 const f=$('.flow');if(f){const focus=f.querySelector('#decisionTitle,.primary');focus?.focus({preventScroll:true});if(f.getBoundingClientRect().top<40||f.getBoundingClientRect().bottom>innerHeight)f.scrollIntoView({block:'start'})}
 return
 }
 if(a==='resumecase'){if(page==='calc')calcMemo={tab,fields:{...numbers},product,extra:[...extraDays]};return flow?go('guide',{keep:true}):openCard(currentCase)}
 if(a==='resumecheck'){confirmList='';render();return}
 if(a==='newcheck'){confirmList='';calcMemo={};checked[task]=[];render();return}
 if(a==='casecalc'||a==='caselist'){
 const c=byId[b];if(currentCase!==b){flow=null;calcMemo={}}else if(page==='calc')calcMemo={tab,fields:{...numbers},product,extra:[...extraDays]}
 currentCase=b
 if(a==='caselist'){confirmList=checked[b]?.length?b:'';go('lists',{task:b,guide:c.area,keep:true})}
 else{
 const ref=counts[b]
 go('calc',{tab:calcMemo.tab||(ref?'deadline':c.area==='ort'?'ort':c.area==='it'?'it':'deadline'),keep:true,product:calcMemo.product})
 numbers=calcMemo.fields?{...calcMemo.fields}:ref?{unit:ref[0],days:ref[1]}:{}
 extraDays=calcMemo.extra||[]
 render()
 }
 return
 }
 connectAction(a,b)
}
const counts={'it-mutua':['custom',5],'it-revision':['custom',10],'it-disconformidad':['days',4],'seg-plazo':['custom',10],'ges-subsanar':['custom',10]}
function workflowActions(c){
 return ((['it','ort','seg'].includes(c.area)&&c.id!=='it-silencio'||counts[c.id])?btn('casecalc:'+c.id,icon('calc',17)+tr('Calcular','Kalkulatu'),'mini'):'')+btn('caselist:'+c.id,icon('lists',17)+tr('Comprobar','Egiaztatu'),'mini')
}
function contextBar(){
 if(!currentCase||!byId[currentCase]||!['calc','lists'].includes(page))return ''
 const c=byId[currentCase]
 return '<div class="box context"><b>'+esc(txt(c).q)+'</b><div class="actions">'+(flow?btn('resumecase',tr('Volver al supuesto','Itzuli kasura'),'mini'):'')+btn('open:'+c.id,label('sources'),'mini')+(page==='calc'?btn('caselist:'+c.id,label('lists'),'mini'):(['it','ort','seg'].includes(c.area)&&c.id!=='it-silencio'||counts[c.id])?btn('casecalc:'+c.id,label('calc'),'mini'):'')+'</div></div>'
}
const keyFacts={
 'it-mutua':[['Inspección del servicio público de salud','Osasun-zerbitzu publikoko ikuskaritza'],['Comunicación a mutua e INSS','Mutuari eta INSSri jakinarazi'],['5 días hábiles desde el día siguiente a la recepción','Jaso eta hurrengo egunetik 5 egun baliodun']],
 'it-silencio':[['INSS','INSS'],['Solicitud de la mutua ante falta de respuesta','Mutuaren eskaera, erantzunik ez dagoenean'],['Nueva recepción en el INSS. Contrastar la discrepancia entre ley y reglamento.','INSSren harrera berria. Egiaztatu legearen eta erregelamenduaren arteko aldea.']],
 'it-prorroga':[['Inspección médica del INSS','INSSko ikuskaritza medikoa'],['Prórroga sin alta','Luzapena altarik gabe'],['Agotamiento de los 365 días computables','Zenbatu beharreko 365 egunak agortzea']],
 'it-disconformidad':[['Inspección médica del servicio público de salud','Osasun-zerbitzu publikoko ikuskaritza medikoa'],['Disconformidad con alta del INSS','INSSren altarekiko desadostasuna'],['4 días naturales siguientes a la notificación','Jakinarazpenaren ondorengo 4 egun natural']],
 'it-revision':[['INSS o ISM, según corresponda','INSS edo ISM, dagokiona'],['Revisión del alta profesional ya emitida','Emandako alta profesionalaren berrikuspena'],['10 días hábiles siguientes a la notificación','Jakinarazpenaren ondorengo 10 egun baliodun']],
 'it-recaida':[['Si el alta anterior fue del INSS, revisa su competencia exclusiva','Aurreko alta INSSrena bada, egiaztatu bere eskumen esklusiboa'],['Valoración de recaída','Berrerortzea baloratzea'],['Hasta 180 naturales desde efectos del alta para acumulación','Alta eraginkorretik 180 egun natural arte epeak batzeko']]
}
function decisionSummary(c){
 let ref=c.id==='via-vigencia'?c.refs[eu?3:1]:c.refs[0],f=keyFacts[c.id],v=txt(c)
 if(c.id==='it-alta'&&flow.v.risk==='work')v={...v,a:v.steps[0],steps:v.steps.slice(1)}
 if(c.id==='it-recaida'&&flow.v.previous==='other')f=[['Verificar la entidad que protege la contingencia','Egiaztatu kontingentzia babesten duen erakundea'],...f.slice(1)]
 if(c.id==='via-tarifas'){
 const base=txt(byId[flow.v.expense==='company'?'rei-acompanante':'rei-desplazamiento'])
 v={...v,a:(flow.v.expense==='company'?base.steps[0]:base.a)+' '+v.a}
 }
 return statusTag(c)+'<h2 id="decisionTitle" tabindex="-1">'+esc(v.q)+'</h2><p class="answer">'+esc(v.a)+'</p>'+(f?'<div class="triplet">'+f.map((pair,i)=>'<div><small>'+[tr('Órgano','Organoa'),tr('Actuación','Jarduketa'),tr('Plazo o hito','Epea edo mugarria')][i]+'</small><b>'+tr(...pair)+'</b></div>').join('')+'</div>':'')+'<p><b>'+tr('Siguiente paso. ','Hurrengo urratsa. ')+'</b>'+esc(v.steps[0])+'</p>'+info(esc(v.warn),true)+'<div class="actions cite">'+sourceBtn(ref[0],src[ref[0]].org+' · '+ref[1],ref[2])+(c.id==='via-tarifas'?sourceBtn('via1',tr('Estancia · Apartados 5 y 6','Egonaldia · 5. eta 6. atalak')):'')+'</div>'
}
function tripTable(){
 return '<details><summary>'+tr('Límites de referencia para estancia','Egonaldiaren erreferentziazko mugak')+'</summary>'+info(tr('Compara el gasto acreditado con los topes. No se calcula una aprobación ni un prorrateo. Confirma la TSI, la autorización y los días justificados con la unidad competente.','Alderatu egiaztatutako gastua mugekin. Ez da onarpenik edo hainbanaketarik kalkulatzen. Egiaztatu TSIa, baimena eta egunak dagokion unitatearekin.'))+cardsBar(['rei-desplazamiento','rei-acompanante','via-tarifas','via-limite'])+'</details>'
}
