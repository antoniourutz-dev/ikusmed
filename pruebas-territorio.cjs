const vm=require('node:vm')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const surface={append(){},addEventListener(){},classList:{remove(){}},children:[]}
const dom={documentElement:{},body:surface,querySelector(){return surface},querySelectorAll(){return []},addEventListener(){}}
const localData=new Map()
// Pin the date of the acceptance fixture. Production uses the actual date; expiry paths are tested explicitly.
const fixtureTime=Date.parse('2026-12-29T12:00:00Z')
class FixtureDate extends Date{constructor(...a){super(...(a.length?a:[fixtureTime]))}static now(){return fixtureTime}}
const env=vm.createContext({Date:FixtureDate,setTimeout,clearTimeout,localStorage:{getItem:k=>localData.get(k)??null,setItem:(k,v)=>localData.set(k,v)},visaFar:JSON.parse(fs.readFileSync('web/data/far.json')),visaCriteria:JSON.parse(fs.readFileSync('web/visados.json')),localData,crypto:require('node:crypto').webcrypto,TextEncoder,Uint8Array,document:dom,window:surface,innerWidth:1350,location:{hash:''},scrollTo(){},console,assert,history:{pushState(a,b,h){env.location.hash=h},replaceState(a,b,h){env.location.hash=h}},fetch:async file=>({json:()=>JSON.parse(fs.readFileSync('web/'+file.split('?')[0]))})})
for(const [,f] of fs.readFileSync('web/index.html','utf8').matchAll(/<script defer src="([^"?]+)/g))vm.runInContext(fs.readFileSync('web/'+f,'utf8'),env,{filename:f})
vm.runInContext(`(async()=>{
await init()
for(const q of ['médicos','colegiada','elkargokidea','cgcom'])assert(menuMatches(q).includes('colegiados'),q)
assert.equal(doctorProvinces.length,53)
for(const [input,now,first] of [['010199999','01','01'],['48-01-99999','48','01'],['20 48 99999','20','48'],['28.20.99999','28','20']]){
 const d=doctorCode(input)
 assert.equal(d.now,now)
 assert.equal(d.first,first)
 assert.equal(d.number,now+first+'99999')
 assert(doctorHint(input).includes(doctorPlace(now)))
 assert(doctorHint(input).includes(doctorPlace(first)))
 assert(!doctorSite(now).includes(d.number))
}
assert.equal(doctorSite('28'),doctorNational)
for(const bad of ['10199999','000199999','480099999','535399999','20a0199999','20 019 9999','4801999990','<b>010199999</b>'])assert.equal(doctorCode(bad),null)
const localTest=doctorParse([
 'Nombre y apellidos;Nº de colegiado',
 'Ejemplo Ámbar;01 01 99999',
 '010199999;Ejemplo Ámbar',
 'Ejemplo Ámbar\\t480199999',
 '200199999,"Prueba, Dos"',
 '200199998;Prueba',
 '200199998;Otro',
 '<img src=x>;010199993',
 '=formula;010199994',
 'Ejemplo;010199995;extra'
].join('\\n'))
assert.equal(localTest.rows.length,3)
assert.equal(localTest.duplicates,1)
assert.equal(localTest.skipped,3)
assert.equal(localTest.conflicts,1)
assert.equal(doctorMatches(localTest.rows,'ambar ejem','').length,2)
assert.equal(doctorMatches(localTest.rows,'ambar','48').length,1)
assert.equal(doctorMatches(localTest.rows,'01-01-99999','')[0].name,'Ejemplo Ámbar')
assert.equal(doctorMatches(localTest.rows,'prueba dos','20')[0].name,'Prueba, Dos')
for(eu of [false,true]){
 location.hash='#colegiados'
 route()
 assert(pageIntro().includes(doctorNational))
 for(const site of ['icoma.eus','comgi.eus','cmb.eus','euskadi.eus'])assert(pageIntro().includes(site))
 assert(shortcuts('colegiado').includes('go:colegiados'))
 assert(searchBlock('010199999').includes('go:colegiados'))
 assert(!searchBlock('010199999').includes('010199999'))
 assert(crossLinks(byId['cen-profesionales']).includes('go:colegiados'))
 await doctorAction('number')
 assert(pageIntro().includes('docNumber'))
 await doctorAction('local')
 assert(pageIntro().includes('docPaste'))
 doctorData=localTest
 assert(pageIntro().includes('Ejemplo Ámbar'))
 assert(!pageIntro().includes('<img src=x>'))
 assert.equal(location.hash,'#colegiados')
 await doctorAction('clear')
 assert.equal(doctorData,null)
 doctorData=localTest
 go('dir')
 assert(pageIntro().includes('go:colegiados'))
 assert.equal(doctorData,null)
 go('colegiados')
 doctorData=localTest
 location.hash='#home'
 route()
 assert.equal(doctorData,null)
}
eu=false
console.log('Colegiados ES/EU, números, listas temporales, duplicados, conflictos y limpieza verificados')
assert.equal(ssServices().length,14)
assert.equal(new Set(ssServices().map((_,i)=>ssServiceURL(i))).size,14)
for(let i=0;i<14;i++)assert(ssServiceURL(i).startsWith('https://prestaciones.seg-social.es/servicio/'))
assert.equal(matchContacts("teléfono de la Seguridad Social").length,3)
assert.equal(matchContacts("INSS").length,2)
assert.equal(matchContacts("TGSS").length,1)
for(const [n] of ssPhoneData()){
 assert(publicTel(n))
 assert.equal(matchContacts(n)[0].type,'ss')
 assert(phoneResults(n).includes('tel:+34'+n))
 assert(!publicTel(n+'0'))
}
assert(sensitive('915421177')&&!publicTel('915421177'))
for(const [d,cents] of [[1,0],[3,0],[4,6000],[15,72000],[16,78000],[20,102000],[21,109500],[30,177000],[365,2689500]])assert.equal(ssAmounts('100',d,'comun').total,cents)
assert.equal(ssAmounts('60',30,'comun').total,106200)
assert.equal(ssAmounts('60',1,'profesional').total,0)
assert.equal(ssAmounts('60,00',2,'profesional').total,4500)
for(const [b,d] of [['',1],['0',1],['12.567',1],['100',366],['100',0],['-50',20],['a',1],['10','1.5']])assert.equal(ssAmounts(b,d,'comun'),null)
assert.equal(ssAmounts(100,30,'otro'),null)
assert.equal(itRegions.length,20)
assert.equal(itRegions.filter((_,i)=>i!==1).reduce((s,r)=>s+r[3],0),itRegions[1][3])
assert.deepEqual(itRegions[0].slice(1,6),[48.6,53.9,120012,115.87,7.17])
assert.deepEqual(itProfiles.map(g=>g.reduce((s,r)=>s+r[2],0)),[1975765,1975764,1975765])
assert.equal(itSectors.length,22)
assert.deepEqual(itSectors[17],['R',128.25,7.64,4.5,2.5])
for(const set of Object.values(itAccidents)){
 for(const [total,work,travel,low,high,fatal] of set){assert.equal(total,work+travel);assert.equal(total,low+high+fatal)}
 for(let i=0;i<6;i++)assert.equal(set[3][i],set[0][i]+set[1][i]+set[2][i])
}
for(eu of [false,true]){
 for(const k of ['seguridad','zonas'])assert(menuMatches('').includes(k))
 for(const [q,k] of [['bajas por zonas','zonas'],['baja gipuzkoa','zonas'],['inss','seguridad'],['gsin','seguridad']])assert(menuMatches(q).includes(k),q)
 for(const v of ['tramites','contacto','subsidio']){
  location.hash='#seguridad/'+v;route()
  assert.equal(page,'seguridad')
  assert.equal(tab,v)
  assert(!pageIntro().includes('undefined'))
  if(v==='contacto')for(const [n] of ssPhoneData())assert(pageIntro().includes('tel:+34'+n))
  if(v==='tramites')for(const [key] of ssCategories())assert(ssTasks(key).includes('https://prestaciones.seg-social.es/'))
  if(v==='subsidio')assert(ssCalculation('60',30,'comun').includes('1.062,00'))
 }
 for(const v of ['territorios','ccaa','perfil']){
  location.hash='#zonas/'+v;route()
  assert.equal(page,'zonas')
  assert.equal(tab,v)
  const count=zoneDataset().groups?.length||1
  for(let i=0;i<count;i++){
   zones.kind=String(i)
   const d=zoneDataset(),csv=zoneCSV()
   assert.equal(csv.length,1+d.metrics.length*d.rows.length*(d.prior?2:1))
   assert(csv.slice(1).every(row=>row[8].startsWith('https://')&&row.every(x=>typeof x==='string')))
   if(v==='perfil'&&i===3)assert.equal(csv[35][6],'4,5')
   for(let j=0;j<d.metrics.length;j++){
    zones.metric=String(j)
    zones.row=String(d.rows.length-1)
    const html=pageIntro()
    assert(!html.includes('NaN')&&!html.includes('undefined')&&!html.includes('Infinity'))
    assert(html.includes('zone:csv'))
   }
   zones=zoneState()
  }
 }
 go('home')
 assert(home().includes('ss:contacto'))
 for(const [q,button] of [['bajas por territorio','go:zonas'],['teléfono seguridad social','ss:contacto'],['cita previa INSS','ss:contacto'],['cuánto cobro de baja','ss:subsidio']]){
  flow=null;term=q
  assert(results().includes(button),q)
 }
 term='';flow=null
}
eu=false
console.log('Trámites, contactos, subsidio, series, coherencia, filtros y descargas comprobados en ES/EU')
const fullNav=menuMatches('')
assert.equal(new Set(fullNav).size,fullNav.length)
assert.equal(essential.length,4)
assert.equal(sectionsNav.length,5)
for (const k of [...Object.keys(areas),'home','guide','calc','saved','espera','services','conciertos','catalog','dir','dva','mapa','normas','sources','live','tools','review','lists','all','labor','colegiados'])assert(fullNav.includes(k),k)
for(const [q,k] of [['baja','calc'],['inss','it'],['telefono','dir'],['cepross','labor'],['jaiegun','calc'],['eskubide','der']])assert(menuMatches(q).includes(k),q)
const caseIT=more=>sickClock({start:'2024-01-01',asOf:'2024-01-01',...more})
assert.equal(writtenDate(''),'')
assert(writtenDate('2026-10-12').includes('2026'))
assert.equal(caseIT().total,1)
assert.equal(keyDate(caseIT().initial),'2024-12-30')
assert.equal(keyDate(caseIT().maximum),'2025-06-28')
assert.equal(caseIT({asOf:'2024-03-01'}).total,61)
assert.equal(caseIT({asOf:'2024-12-30'}).total,365)
assert.equal(caseIT({asOf:'2024-12-31'}).total,366)
assert.equal(caseIT({asOf:'2025-06-28'}).total,545)
assert.equal(caseIT({asOf:'2025-06-29'}).total,546)
assert.equal(caseIT({previous:365}).initial,null)
assert.equal(keyDate(caseIT({previous:544}).maximum),'2024-01-01')
assert.equal(caseIT({previous:358,duration:'short'}).transfer,true)
assert.equal(caseIT({previous:364,duration:'long'}).due,undefined)
assert.equal(caseIT({duration:'tiny'}).tiny,true)
assert.equal(caseIT({asOf:'2023-12-31'}).error,'before')
assert.equal(caseIT({start:'2023-02-29'}).error,'date')
for(const x of ['','2.3',-1,545])assert.equal(caseIT({previous:x}).error,'prior')
for(const [duration,a,b] of [['short','2024-01-08','2024-01-18'],['medium','2024-01-08','2024-02-01'],['long','2024-01-15','2024-02-08']]){
 assert.equal(keyDate(caseIT({duration}).due),a)
 assert.equal(keyDate(caseIT({duration,last:'2024-01-04',asOf:'2024-01-12'}).due),b)
 assert.equal(caseIT({duration,last:'2024-01-04'}).invalidLast,true)
 assert.equal(caseIT({duration,last:'2023-12-31'}).invalidLast,true)
}
// P2 IT: documented ordinary status is explicit; dates alone cannot select a procedure.
const ordinaryIT={itRegime:'ordinary',itRisk:'common',itManager:'sps',itTask:'follow',start:'2026-01-01',asOf:'2026-01-30',previous:0}
assert.equal(itGate(ordinaryIT,sickClock(ordinaryIT)).length,0)
assert.equal(itChronoPhase(sickClock({...ordinaryIT,asOf:'2026-12-31'})),'limit365')
assert.equal(itChronoPhase(sickClock({...ordinaryIT,asOf:'2027-01-01'})),'after')
assert.equal(itChronoPhase(sickClock({...ordinaryIT,asOf:'2027-06-29'})),'limit545')
assert.equal(itChronoPhase(sickClock({...ordinaryIT,asOf:'2027-06-30'})),'beyond')
assert(itGate({...ordinaryIT,itRegime:''},sickClock(ordinaryIT)).includes('regime'))
assert(itGate({...ordinaryIT,itRegime:'special'},sickClock(ordinaryIT)).includes('regime'))
const historicalIT={...ordinaryIT,start:'2022-01-01',asOf:'2022-01-30'}
assert(itGate(historicalIT,sickClock(historicalIT)).includes('historical'))
const priorIT={...ordinaryIT,previous:320};assert(itGate(priorIT,sickClock(priorIT)).includes('prior'))
assert(!itGate({...priorIT,itPrior:'yes'},sickClock(priorIT)).includes('prior'))
const previousITStatus=statusMap['boe/it1'];statusMap['boe/it1']={changed:true}
assert(itGate(ordinaryIT,sickClock(ordinaryIT)).includes('edition'))
if(previousITStatus)statusMap['boe/it1']=previousITStatus;else delete statusMap['boe/it1']
for(const lang of [false,true]){
 eu=lang;go('calc',{tab:'it'})
 for(const option of ['follow','alta','recaida','contingency']){
  numbers={...ordinaryIT,itTask:option}
  assert(!/undefined|NaN/.test(sickResult()))
  assert(sickResult().includes('it-work-summary'))
  if(option==='alta')assert(sickResult().includes('path:it'))
  if(option==='recaida')assert(sickResult().includes('path:recaida'))
  if(option==='contingency')assert(sickResult().includes('open:it-contingencia'))
 }
 for(const v of [{...ordinaryIT,itRegime:'special'},historicalIT,priorIT]){
  numbers=v
  assert(!sickResult().includes('milestone'))
  assert(!/undefined|NaN/.test(sickResult()))
 }
 numbers={...priorIT,itPrior:'yes',duration:'long',last:'2026-01-10'}
 itContextChange({id:'itRegime',value:'special'})
 assert.equal(numbers.previous,undefined);assert.equal(numbers.itPrior,undefined);assert.equal(numbers.last,undefined)
 go('home');go('calc',{tab:'it'});assert.equal(numbers.start,undefined)
}
eu=false
console.log('P2 IT: contexto, fases 365/545, histórico, excepciones, fuente cambiada y días previos comprobados')
for(const [dim,expected] of [['territory',3],['group',6],['age',11]]){
 for(const [sex,totals] of [['m',[1076,925,2001]],['w',[674,979,1653]],['all',[1750,1904,3654]]]){
  const table=occupationData(dim,sex)
  assert.equal(table.length,expected)
  totals.forEach((v,i)=>assert.equal(table.reduce((sum,row)=>sum+row[i+1],0),v,dim+' '+sex))
 }
}
assert.equal(accidentRows.length,19)
for(const i of [1,2])assert.equal(accidentRows.reduce((n,x)=>n+x[i],0),atrTotal[i-1])
for(const lang of [false,true]){
 eu=lang
 for(const h of ['calc/it','labor','labor/accidentes','labor/sospecha']){
  location.hash='#'+h
  route()
  const html=pageIntro()
  assert(!html.includes('undefined')&&!html.includes('NaN'),h)
  assert(compactNav().includes('aria-current="page"'))
  if(h==='calc/it'){
   assert(html.includes('sick:demo'))
   numbers={itRegime:'ordinary',itRisk:'common',itManager:'sps',itPrior:'yes',start:'2026-09-01',asOf:'2026-10-12',duration:'long',last:'2026-10-01',previous:0}
   assert(sickResult().includes(fmt(dateVal('2026-11-05'))))
   assert(sickResult().includes('42 '))
   for(const prior of [0,320,323,364,365,544]){
    numbers.previous=prior
    assert(!/NaN|undefined|Invalid/.test(sickPage()))
   }
  }
  if(h==='labor'){
   assert(html.includes('1.228'))
   for(const [dim] of dimLabels())for(const [sex] of sexLabels()){
    labor.laborDim=dim;labor.laborSex=sex
    assert.equal(laborCSV().length,partRows[dim].length+1)
    assert(!/NaN|undefined/.test(partsView()))
   }
  }
  if(h==='labor/accidentes'){
   assert(html.includes('226,6'))
   for(const [metric] of metricLabels()){
    labor.laborMetric=metric
    assert.equal(laborCSV().length,20)
    assert(!/NaN|undefined/.test(accidentView()))
   }
  }
  if(h==='labor/sospecha'){
   laborChange({id:'laborStep3',checked:true})
   assert(labor.done.has(3))
   assert(suspectView().includes('1 / 4'))
   laborAction('clear')
   assert.equal(labor.done.size,0)
  }
 }
}
eu=false
assert.equal(osalan2026.months.length,11)
assert.equal(osalan2026.cnaeLabels.length,86)
assert.equal(osalan2026.data[11].summary[0][0],35094)
assert.equal(osalan2026.data[11].summary[1][0],33604)
assert.equal(osalan2026.data[11].summary[11][0],3472)
assert.equal(osalan2026.data[11].eepp.reduce((s,v)=>s+v[5],0),3484)
assert.equal(osalan2026.data[8].eepp[5],null)
assert(osalan2026.data[3].issues.sector.some(r=>r[0]===3&&r[1]===3&&r[2]==='severity'))
for(const lang of [false,true]){
 eu=lang
 location.hash='#labor/osalan';route()
 assert.equal(labor.tab,'osalan')
 assert(pageIntro().includes('35.094'))
 for(const m of osalan2026.months){
  labor.laborOaMonth=String(m)
  for(const [mode] of oaModes()){
   labor.laborOaMode=mode
   for(const region of ['0','1','2','3']){
    labor.laborOaRegion=region
    for(const kind of ['0','1']){
     labor.laborOaKind=kind
     const table=oaMatrix(), csv=oaCSV(), html=oaView()
     assert.equal(csv.length,table.rows.length+1)
     assert(csv.slice(1).every(row=>row.at(-1)===oaSource(mode)))
     assert(!/NaN|undefined|Infinity/.test(html),mode+' '+m)
     assert(html.includes('labor:csv'))
    }
   }
  }
 }
 labor.laborOaMode='eepp';labor.laborOaMonth='8'
 assert(oaMatrix().rows[5][1]===null&&oaCSV().at(-1)[1]==='')
 assert(oaView().includes('oa-warning'))
 labor.laborOaMonth='11'
 assert(oaView().includes('3.484')&&oaView().includes('3.472'))
 labor.laborOaMode='sector';labor.laborOaMonth='3';labor.laborOaRegion='3';labor.laborOaKind='0'
 assert(oaView().includes('oa-warning')&&oaMatrix().rows[3][0].endsWith('*'))
}
eu=false
console.log('OSALAN: 11 meses, 86 divisiones, rutas ES/EU, controles de origen, ausencia y CSV verificados')
console.log('Menú, fechas de IT, partes, CEPROSS y accidentes comprobados en ES y EU')
assert.equal(new Set(concertEntries.map(e=>e.id)).size,concertEntries.length)
assert.equal(concertEntries.filter(e=>!e.group).length,11)
assert(!/electrocardiogra|electromiogra|\\b(?:EMG|ECG)\\b/i.test(JSON.stringify(concertEntries)))
for(const e of concertEntries){
 location.hash='#conciertos/'+e.id
 route()
 assert(pageIntro().includes(e.title)&&pageIntro().includes(e.group?'abril de 2023':'26/02/2025'),e.id)
}
assert(concertFind('R13.12').some(e=>e.id==='orofaringea'))
assert(concertFind('oxigeno').some(e=>e.id==='oxigeno'))
assert(concertFind('logopedia disfonia').some(e=>e.id==='disfonia'))
go('results',{term:'disfonia'})
assert(results().includes('concert:disfonia'))
dispatch('concert','disfonia')
assert.equal(location.hash,'#conciertos/disfonia')
assert(pageIntro().includes('37 sesiones')&&pageIntro().includes('exceptuada'))
go('conciertos',{filter:'TIS 12345678'})
assert.equal(concertList(),block())
go('home')
console.log('Fichas de conciertos comprobadas',concertEntries.length)
assert.equal(volumes.length,15)
const visaEntries=index.filter(x=>x.source==='far-list')
assert.equal(visaEntries.length,177)
const groups=visaEntries.flatMap(x=>x.groups)
assert.equal(groups.length,201)
assert.equal(groups.filter(g=>g.notes.length===0).length,1)
assert.equal(groups.filter(g=>g.notes.some(s=>/informe/i.test(s))).length,193)
for(const g of groups){
 assert(g.p>=9&&g.end>=g.p&&g.end<=108&&g.packs.length)
 assert(g.notes.length||g.code==='23B05')
}
assert.equal(new Set(volumes.map(v=>v.digest)).size,15)
assert(!volumes.some(v=>v.digest.startsWith('e3b0c44298fc')))
assert(cexsilLink().includes('ClientDebugLevel=1&amp;USUARIO=REINICIAR'))
assert(cexsilLink().includes('noopener noreferrer'))
assert(visaEntries[11].groups[0].notes.join(' ').includes('10⁹/l'))
assert(visaEntries[12].groups[1].packs[0].includes('ELIQUIS 5 MG'))
assert(visaEntries[52].search.includes('oralair'))
assert(visaEntries[156].criteria.includes('mayor de 30'))
assert(visaEntries[156].criteria.includes('no en monoterapia'))
assert(visaEntries[106].groups[1].packs[0].includes('ADULTOS'))
for(const x of visaEntries)for(const g of x.groups){
 const html=itemDetails(x)
 for(const n of g.notes)assert(html.includes(esc(n)),x.term)
 assert(html.includes('page='+g.p),x.term)
}
// P0: a partial, orphaned, tampered or mismatched release never attaches any criteria.
assert(visaState.ok)
const freshVisa=()=>JSON.parse(JSON.stringify(visaCriteria))
const freshFar=()=>JSON.parse(JSON.stringify(visaFar))
assert((await visaCheck(visaManifest,freshFar(),freshVisa())).ok)
const collector=visaEntries.find(x=>x.term==='COLECTOR DE ORINA FEMENINO')
const paperVisa=visaEntries.find(x=>x.page===108&&x.term.startsWith('AUTOVACUNAS BACTERIANAS'))
const otherBlank={...visaEntries[0],groups:[{...visaEntries[0].groups[0],notes:[]}]}
assert(visaSection(collector.groups[0],0,collector).includes('colector'))
assert(visaSection(otherBlank.groups[0],0,otherBlank).includes('Esta fila no especifica')&&!visaSection(otherBlank.groups[0],0,otherBlank).includes('colector'))
assert(visaSection(paperVisa.groups[0],0,paperVisa).includes('Formato papel')&&visaSection(paperVisa.groups[0],0,paperVisa).includes('folio impreso 100'))

const failures=[
 [null,freshFar(),'edition'],
 [({...freshVisa(),edition:'2027-01-01'}),freshFar(),'edition'],
 [({...freshVisa(),digest:'0'.repeat(64)}),freshFar(),'edition'],
 [({...freshVisa(),entries:freshVisa().entries.slice(1)}),freshFar(),'missing'],
 [({...freshVisa(),entries:[...freshVisa().entries.slice(1),freshVisa().entries[1]]}),freshFar(),'duplicate-criteria'],
 [freshVisa(),({...freshFar(),index:freshFar().index.slice(1)}),'orphan']
]
const shifted=freshVisa();shifted.entries[0].page+=1;failures.push([shifted,freshFar(),'orphan'])
const edit=freshVisa();edit.entries[0].groups[0].notes[0]+=' ALTERADO';failures.push([edit,freshFar(),'hash'])
const badGroup=freshVisa();badGroup.entries[0].groups[0].packs=[];failures.push([badGroup,freshFar(),'group-schema'])
const editedIdx=freshFar();editedIdx.index[0].brands=['ALTERADA'];failures.push([freshVisa(),editedIdx,'hash'])
const wrongURL=freshFar();wrongURL.sources.find(x=>x.id==='far-list').url='https://www.euskadi.eus/otro.pdf';failures.push([freshVisa(),wrongURL,'source'])
for(const [data,far,issue] of failures){
 const state=await attachVisas(data,far)
 assert(!state.ok&&state.issues.includes(issue),state.issues.join(','))
 assert(index.filter(x=>x.source==='far-list').every(x=>!x.groups&&!x.criteria))
 assert.equal(activeOptions().length,0)
 assert.equal(bySubstance('APIXABAN').length,0)
 assert.equal(catalogHits('APIXABAN','far').ix.length,0)
 for(const lang of [false,true]){
  eu=lang;go('catalog',{tab:'far',filter:'APIXABAN'})
  assert(indexedCatalog().includes('data-visa-status')&&!indexedCatalog().includes('data-a="ix:'))
  go('catalog',{tab:'far',entry:'ref-12'})
  assert(catalogEntry().includes('data-visa-status')&&!catalogEntry().includes('vgroup'))
  go('catalog',{tab:'pro',filter:'503425'})
  assert(indexedCatalog().includes('503425'))
 }
 assert((await attachVisas(freshVisa(),freshFar())).ok)
}
eu=false
go('catalog',{tab:'far',filter:'APIXABAN'})
assert(indexedCatalog().includes('Integridad documental comprobada'))
assert(indexedCatalog().includes('Cotejo técnico-clínico y lingüístico: pendiente'))
catalogAction('ix','12')
assert(location.hash.includes('ref-'+visaManifest.indexSha256.slice(0,12)+'-12'))
assert(catalogEntry().includes('APIXABAN')&&catalogEntry().includes('ELIQUIS 5 MG'))
go('catalog',{tab:'far',entry:'ref-12'})
assert(catalogEntry().includes('APIXABAN'))
go('catalog',{tab:'far',entry:'ref-000000000000-12'})
assert(catalogEntry().includes('otra edición')&&!catalogEntry().includes('ELIQUIS'))
const prevVisaControl=statusMap['gv/med']
statusMap['gv/med']={changed:true}
assert(visaStatusContent().includes('Posible cambio'))
if(prevVisaControl)statusMap['gv/med']=prevVisaControl;else delete statusMap['gv/med']
go('home')
for(const lang of [false,true]){
 eu=lang
 assert(row(byId['it-mutua']).includes(lang?'Balioztatzeko':'Pendiente de validación')&&row(byId['it-mutua']).includes('data-card-review'))
 assert(concertOpen(concertEntries.find(x=>x.group===1)).includes(lang?'Erreferentzia historikoa':'Referencia histórica'))
 assert(concertOpen(concertEntries.find(x=>x.group===0)).includes(lang?'balioztatzeko':'pendiente de validación'))
}
eu=false
console.log('P0 Visados: sello, cierre íntegro ante '+failures.length+' fallos, recuperación, enlaces por edición y avisos comprobados')
// P1: role is a local view, not authorization. Sanitize choices and preserve safe IDs.
assert.equal(deskSafeRole('constructor'),'general')
assert.equal(deskSafeRole('unknown'),'general')
assert.equal(deskSafeSelection('general',['it','invalid']).length,6)
assert.equal(deskSafeSelection('general',['it','it','ort','plazos','visado','dir','inss','labor']).length,6)
assert.deepEqual(JSON.parse(JSON.stringify(deskSafePrefs({medicine:['it','visado','ort','DNI 00000000T'],unknown:['it','visado','ort']}))),{medicine:['it','visado','ort']})
for(const lang of [false,true]){
 eu=lang
 for(const role of Object.keys(deskProfiles)){
  deskRole=role;go('home')
  assert.equal(deskSelected().length,6)
  assert(deskTaskGrid().includes('data-task='))
  assert(homeBody().includes('deskRole')&&homeBody().includes('deskCustom'))
  assert(!/undefined|NaN/.test(homeBody()))
 }
 deskRole='general';go('home')
 assert(homeBody().includes('data-task="visado"')&&homeBody().includes('ss:contacto'))
 assert(catalogExact(visaEntries[12],'APIXABAN')&&catalogExact(visaEntries[12],'ELIQUIS'))
 assert(catalogExact(visaEntries[12],'ATC B01AF02'))
 assert(ortExact(products.find(p=>p.code==='SRM 040A'),'codigo SRM040A'))
 assert(!ortExact(products.find(p=>p.code==='SRM 040A'),'SRM'))
 assert(catalogRows(catalogHits('APIXABAN','far').ix,'APIXABAN').includes(lang?'Bilaketaren bat-etortze zehatza':'Coincidencia exacta de búsqueda'))
 assert(ortResultRows(catalogHits('SRM040A','ort').px,'SRM040A').includes(lang?'Kode zehatza':'Código exacto'))
 assert(shortcuts('Osalan').includes('labor:osalan'))
}
eu=false;deskWipe();go('home')
console.log('P1: cinco vistas, preferencias permitidas, coincidencias exactas y acceso Osalan comprobados')

// P2: synthetic source responses; only documentary review, no case or clinical decision.
go('visado')
assert.equal(page,'visado')
assert.equal(vw.code,'')
assert.equal(vwCN('00000000T'),false)
const vwMock=(cn,active='APIXABAN')=>({checkedAt:'2026-12-29T09:00:00Z',value:{cn,name:'PRESENTACIÓN SINTÉTICA',active,market:true,edition:'DICIEMBRE 2026',url:'https://cima.aemps.es/'}})
const sampleCode='694840'
assert.equal(vwAccept(vwMock('999999'),sampleCode).error,'format')
assert.equal(vwAccept({error:'missing'},sampleCode).error,'missing')
vw=vwNew({visaCode:sampleCode});vw.checkedCode=sampleCode;vw.step=2
vw.sources={cima:vwAccept(vwMock(sampleCode),sampleCode),bif:vwAccept(vwMock(sampleCode),sampleCode)}
assert(vwCandidateIndices().includes(12))
assert.equal(vw.entry,null)
assert(!vwAssess().complete)
vw.entry=12;vw.group=1;vw.scope='office';vw.stage='continuation'
for(const [k] of vwChecks)vw.marks[k]='checked'
assert(vwAssess().complete,JSON.stringify(vwAssess()))
assert.equal(bifEditionRelation('ENERO 2027','2026-12-29'),'future')
assert.equal(bifEditionRelation('DICIEMBRE 2026','2026-12-29'),'same')
assert.equal(bifEditionRelation('DICIEMBRE 2026','2027-01-01'),'past')
assert.equal(bifEditionRelation('sin período','2026-12-29'),'unknown')
assert.equal(bifEditionRelation('urtarrila 2027','2027-01-01'),'same')
assert.equal(bifEditionRelation('ENERO 2027','2026-13-01'),'unknown')
assert(!vwLocalCurrent('2027-01-01'))
for(const edition of ['ENERO 2027','NOVIEMBRE 2026','NO CONSTA']){
 vw.sources.bif.value.edition=edition
 assert(!vwAssess().complete&&vwAssess().issues.some(x=>x.id==='bif-edition'),edition)
 assert(vwSourceCard('bif').includes('vw-source'))
 assert(vwPrintSheet().includes(edition))
}
vw.sources.bif.value.edition='DICIEMBRE 2026'
assert(vwAssess().complete)

assert(vwSummary().includes('requiere revisión profesional'))
assert(!vwSummary().includes('visado concedido'))
assert(vwPrintSheet().includes('PENDIENTE'.toLowerCase())||vwPrintSheet().includes('pendiente'))
let origEntry=vw.entry;vw.entry=5;vw.group=0
assert(vwAssess().issues.some(x=>x.id==='active-mismatch'))
vw.entry=origEntry;vw.group=1
vw.scope='other';assert(vwAssess().issues.some(x=>x.id==='scope'));vw.scope='office'
vw.sources.bif={error:'missing'};assert(vwAssess().issues.some(x=>x.id==='bif'))
vw.sources.bif=vwAccept(vwMock(sampleCode),sampleCode)
vw.sources.cima.value.suspended=true;assert(vwAssess().issues.some(x=>x.id==='product-status'));vw.sources.cima.value.suspended=false
vw.sources.cima.value.market=false;assert(vwAssess().issues.some(x=>x.id==='market'));vw.sources.cima.value.market=true
vw.checkedCode='723346';assert(vwAssess().issues.some(x=>x.id==='known-conflict'));vw.checkedCode=sampleCode
const vwOldControl=statusMap['gv/med'];statusMap['gv/med']={changed:true}
assert(vwAssess().issues.some(x=>x.id==='edition-state'))
if(vwOldControl)statusMap['gv/med']=vwOldControl;else delete statusMap['gv/med']
for(const lang of [false,true]){
 eu=lang
 for(let step=1;step<=4;step++){vw.step=step;assert(!/undefined|NaN/.test(visaWorkPage()),'visado '+step)}
 assert(vwPrintSheet().includes(sampleCode))
}
eu=false
visaWorkChange({id:'vwGroup',value:'0'})
assert.equal(vw.marks.edition,undefined)
assert.equal(vw.marks.document,undefined)
assert.equal(vw.marks.identity,'checked')
assert(!vwAssess().complete)
visaWorkInput('999999');assert.equal(vw.checkedCode,'');assert.equal(Object.keys(vw.marks).length,0)
go('home');go('visado');assert.equal(vw.code,'');assert.equal(vw.entry,null)
assert(!Array.from(localData.values()).some(x=>String(x).includes(sampleCode)))
console.log('P2: fuentes separadas, CN exacto, selección explícita, discrepancias, reinicio y privacidad comprobados')
// P2 orthoprosthetics: current exact, historical references and differing variants.
go('ortocircuito')
assert.equal(page,'ortocircuito')
assert.equal(owMatches('SRM040A').length,1)
assert.equal(owMatches('SRM 040A')[0].kind,'current')
assert.equal(owMatches('709')[0].kind,'old')
assert(owMatches('509').length>1)
assert(owMatches('501-508').every(x=>x.kind==='group'))
assert(owMatches('501').some(x=>x.kind==='group'))
assert(!owMatches('505').some(x=>x.p.code==='PSM 000A'))
assert(!owCode('DNI 00000000T'))
assert.equal(owMatches('ZZZ999Z').length,0)
assert(!ortExact(products.find(p=>p.code==='EPL 040B'),'902-1'))
assert(ortExact(products.find(p=>p.code==='EPL 040B'),'902.1'))
ow=owNew({ortCode:'SRM040A'})
assert.equal(ow.product,'')
assert(!owAssess().complete)
ow.product='SRM 040A';ow.variant=0;ow.scope='euskadi';ow.task='renew';ow.stage='before'
for(const [k] of owChecks)ow.marks[k]='checked'
assert(owAssess().issues.some(x=>x.id==='visa'))
ow.visa='checked'
assert(owAssess().complete,JSON.stringify(owAssess()))
assert(owDocs(owProduct()).includes('requiere revisión profesional'))
assert(!owDocs(owProduct()).includes('visado concedido'))
const oldOrtStatus=statusMap['gv/ins'];statusMap['gv/ins']={changed:true}
assert(owAssess().issues.some(x=>x.id==='edition'))
if(oldOrtStatus)statusMap['gv/ins']=oldOrtStatus;else delete statusMap['gv/ins']
ow=owNew({ortCode:'EPL040B'});ow.product='EPL 040B';ow.variant=0;ow.scope='euskadi';ow.task='renew';ow.stage='after';ow.visa='checked'
for(const [k] of owChecks)ow.marks[k]='checked'
assert(owAssess().issues.some(x=>x.id==='variants'))
assert(owAssess().issues.some(x=>x.id==='renew'))
assert(owAssess().issues.some(x=>x.id==='conflict'))
for(const lang of [false,true]){eu=lang;assert(!/undefined|NaN/.test(ortWorkPage()));assert(owPrint().includes('EPL 040B'))}
eu=false
ortWorkChange({id:'owVariant',value:'1'});assert.equal(Object.keys(ow.marks).length,0);assert.equal(ow.visa,'')
ow=owNew({ortCode:'ROI000A'});ow.product='ROI 000A';ow.variant=0
assert(owAssess().issues.some(x=>x.id==='repair'))
ow=owNew({ortCode:'902.1'});ow.product='EPL 040B';ow.variant=0
assert(owAssess().issues.some(x=>x.id==='reference'))
go('home');go('ortocircuito')
assert.equal(ow.submitted,'');assert.equal(ow.product,'')
assert(!Array.from(localData.values()).some(x=>String(x).includes('902.1')))
go('catalog',{tab:'ort',filter:'DNI 00000000T'});assert.equal(ortCatalog(),block())
console.log('P2 Ortoprótesis: códigos exactos e históricos, múltiples correspondencias, variantes, discrepancias y privacidad comprobadas')

// P2 derivation: territory-limited references and independent administrative routes.
go('derivaciones')
assert.equal(page,'derivaciones');assert(!dwAssess().complete)
dw={...dwNew(),mode:'concert',territory:'gip',osi:'bidasoa',stage:'before',referral:'documented',entry:'rmn'}
assert(dwEntry().group)
assert(dwOsiRows(dwEntry()).some(x=>x.join(' ').includes('Bidasoa')))
assert(dwAssess().issues.some(x=>x.id==='historical'))
assert(dwDocument().includes('referencia histórica'))
for(const [k] of dwChecks)dw.marks[k]='checked'
assert(!dwAssess().complete)
dw.territory='ara';assert.equal(dwEntry(),null);assert(dwAssess().issues.some(x=>x.id==='locality'));assert(!dwDocument().includes('Policlínica'))
dw.territory='biz';assert.equal(dwEntry(),null);assert(dwAssess().issues.some(x=>x.id==='locality'))
dw={...dwNew(),mode:'concert',territory:'gip',osi:'donostia',stage:'continuation',referral:'documented',entry:'disfonia'}
assert(dwDocument().includes('37 por proceso'));assert(dwAssess().issues.some(x=>x.id==='validation'))
assert(!dwAssess().complete)
dw.entry='afasia';assert(dwDocument().includes('cada 35 sesiones'))
dw={...dwNew(),mode:'public',territory:'ara',stage:'before',referral:'documented'}
for(const [k] of dwChecks)dw.marks[k]='checked'
assert(dwRoute().title.includes('Orden de asistencia'));assert(dwAssess().complete)
dw.mode='private';assert(dwRoute().title.includes('Autorización previa'))
dw.stage='after';assert(dwRoute().title.includes('reintegro'));assert(dwAssess().issues.some(x=>x.id==='after'))
dw.mode='eu';assert(dwRoute().refs.includes('rei7'))
dw.mode='travel';dw.referral='self';assert(dwAssess().issues.some(x=>x.id==='travel'));assert(dwRoute().refs.includes('rei5'))
dw.mode='transport';assert(dwRoute().cards.includes('rei-transporte'))
const dwControl=statusMap['gv/ins'];statusMap['gv/ins']={changed:true}
assert(dwAssess().issues.some(x=>x.id==='edition'))
if(dwControl)statusMap['gv/ins']=dwControl;else delete statusMap['gv/ins']
for(const lang of [false,true]){eu=lang;assert(!/undefined|NaN/.test(derivWorkPage()))}
eu=false
derivWorkChange({id:'dwMode',value:'concert'});assert.equal(Object.keys(dw.marks).length,0)
go('home');go('derivaciones');assert.equal(dw.mode,'');assert.equal(dw.entry,'')
derivWorkAction('entry-afasia');assert.equal(dw.hint,'afasia');assert.equal(dw.territory,'')
derivWorkChange({id:'dwTerritory',value:'gip'});assert.equal(dw.entry,'afasia')
assert(!Array.from(localData.values()).some(x=>String(x).includes('afasia')))
// IT: both milestones are prominent, exact, with states and an honest unknown prior date.
go('calc',{tab:'it'})
for(const [asOf,klass365,klass545] of [['2026-12-30','future','future'],['2026-12-31','today','future'],['2027-01-01','past','future'],['2027-06-28','past','future'],['2027-06-29','past','today'],['2027-06-30','past','past']]){
 numbers={itRegime:'ordinary',start:'2026-01-01',asOf,previous:0}
 const html=sickResult()
 assert(html.includes('it-milestone-card '+klass365+'" data-it-milestone="365"'))
 assert(html.includes('it-milestone-card '+klass545+'" data-it-milestone="545"'))
 const clock=sickClock(numbers);assert(html.includes(fmt(clock.initial))&&html.includes(fmt(clock.maximum)))
}
numbers={itRegime:'ordinary',start:'2026-01-01',asOf:'2026-01-01',previous:365,itPrior:'yes'}
assert(sickResult().includes('Fecha no deducible'))
numbers={...numbers,itRegime:'special'};assert(!sickResult().includes('data-it-milestone="365"'))
numbers={...numbers,itRegime:''};assert(!sickResult().includes('data-it-milestone="545"'))
numbers={itRegime:'ordinary',start:'2023-05-17',asOf:'2023-05-31',previous:0};assert(sickResult().includes('17/05/2023'));assert(!sickResult().includes('data-it-milestone="365"'))
console.log('P2 Derivaciones: territorialidad, histórico, continuidad, vías y hitos IT 365/545 comprobados')

// P2 administration: generic phone scripts, official forms, boundaries and escalation.
go('atencion');assert.equal(page,'atencion');assert.equal(aw.topic,'')
assert.equal(new Set(awTopics.map(t=>t.id)).size,18)
for(const lang of [false,true]){
 eu=lang
 for(const t of awTopics){
  aw={...awNew({adminTopic:t.id}),territory:'Gipuzkoa'}
  assert(t.cards.every(id=>byId[id]),t.id)
  assert(t.forms.every(([id])=>src[id]),t.id)
  assert(!/undefined|NaN/.test(adminWorkPage()),t.id)
  assert(awPrint().includes(tr(...t.label)))
 }
}
eu=false
aw={...awNew({adminTopic:'queja'}),territory:'Gipuzkoa'}
for(const [k] of awChecks)aw.marks[k]='checked'
assert(awAssess().complete)
assert(awScript().includes('no suspende por sí solo sus plazos'))
aw.intent='third';assert(awAssess().issues.some(x=>x.id==='identity'));assert(awScript().includes('No puedo confirmar ni facilitar datos'))
aw.identity='verified';assert(awAssess().issues.some(x=>x.id==='case'));assert(!awAssess().complete);assert(awScript().includes('expediente oficial autorizado'))
aw={...awNew({adminTopic:'notificacion'}),territory:'Araba',intent:'deadline'}
assert(awAssess().issues.some(x=>x.id==='deadline'));assert(awScript().includes('Un aviso no es necesariamente una notificación'))
aw.priority='clinical';assert(awScript().includes('112'));assert(!awBody(awTopic()).includes('data-a="territorial"'));assert(!awBody(awTopic()).includes('aw-forms'))
aw={...awNew(),priority:'clinical'};assert(adminWorkPage().includes('SOS Deiak · 112'))
aw={...awNew({adminTopic:'copago'}),territory:'Bizkaia'}
assert(awAssess().issues.some(x=>x.id==='closed'));assert(awScript().includes('2026 ha cerrado'))
assert(!awSourcePanel(awTopic()).includes('0336326'))
aw={...awNew({adminTopic:'derivacion'}),territory:'Gipuzkoa'};assert(awSourcePanel(awTopic()).includes('0608501'));assert(awBody(awTopic()).includes('dw:start'))
aw={...awNew({adminTopic:'reintegro'}),territory:'Gipuzkoa'};assert(awSourcePanel(awTopic()).includes('060860'))
const oldAwControl=statusMap['gv/ins'];statusMap['gv/ins']={changed:true}
assert(awAssess().issues.some(x=>x.id==='source'));assert(awScript().includes('versión vigente'))
if(oldAwControl)statusMap['gv/ins']=oldAwControl;else delete statusMap['gv/ins']
assert(awSourcesStale({...awTopic(),cards:['unknown']}))
aw={...awNew({adminTopic:'it'}),territory:'Araba'};for(const [k] of awChecks)aw.marks[k]='checked'
adminWorkChange({id:'awIntent',value:'file'});assert.equal(Object.keys(aw.marks).length,0)
assert.equal(aw.identity,'')
adminWorkAction('directory');assert.equal(page,'dir');assert.equal(kind,'Araba')
go('atencion');assert.equal(aw.topic,'');assert.equal(aw.territory,'')
adminWorkAction('card-der-copia');assert.equal(aw.topic,'historia')
assert(!Array.from(localData.values()).some(x=>String(x).includes('rectificacion')))
assert(deskProfiles.administrative.tasks.includes('atencion'))
console.log('P2 Atención administrativa: 18 guiones, ámbitos, fuentes, privacidad, escalado y reinicio comprobados')

// P3: metadata is not normative confirmation; only exact article references link to comparisons.
go('novedades');assert.equal(page,'novedades')
assert(!/undefined|NaN/.test(newsPage()),JSON.stringify(newsPage().match(/.{0,80}(undefined|NaN).{0,80}/g)))
const newsTime='2026-12-29T10:00:00Z',medName=visaManifest.url.split('/').pop()
assert.equal(nwObservation({updated:'2026-02-30'},newsTime),null)
assert.equal(nwObservation({updated:'2026-12-01'},'invalid'),null)
const n0=nwObservation({updated:'2026-11-30',edition:[medName,'<b>bad.pdf','../secret.pdf']},newsTime)
assert.deepEqual(JSON.parse(JSON.stringify(n0.edition)),[medName])
const firstNews=nwCompareReading('gv/med',{},n0)
assert(!firstNews.state.changed)
assert.equal(firstNews.event.previous,null)
assert(firstNews.event.reasons.includes('first'))
const n1=nwObservation({updated:'2026-12-01',edition:['01-2027_VISADO_Medicamentos.pdf']},'2026-12-29T10:10:00Z')
const secondNews=nwCompareReading('gv/med',firstNews.state,n1)
assert(secondNews.state.changed)
assert(secondNews.event.reasons.includes('signal'))
assert(secondNews.event.reasons.includes('filename'))
assert.equal(secondNews.state.comparison.previous.updated,'2026-11-30')
const sameNews=nwCompareReading('gv/med',secondNews.state,{...n1,checkedAt:'2026-12-29T10:20:00Z'})
assert.equal(sameNews.event,null)
assert(sameNews.state.changed)
assert.equal(sameNews.state.comparison.previous.updated,'2026-11-30')
const oldSignal={...n0,signal:nwSignal(n0),changed:false}
assert.equal(nwCompareReading('gv/med',oldSignal,n0).event,null)
const legalNews=nwObservation({updated:'2026-11-10',repealed:'S'},newsTime)
assert(nwCompareReading('boe/it1',{},legalNews).state.changed)
const oldMap=statusMap,oldLog=statusLog
statusMap={'gv/med':secondNews.state,'unknown':{updated:'2026-12-01',checkedAt:newsTime,changed:true}}
statusLog=[secondNews.event,{k:'unknown',updated:'2026-12-01',when:newsTime,changed:true}]
nwSanitizeStorage()
assert.equal(Object.keys(statusMap).length,1);assert.equal(statusLog.length,1)
assert(statusMap['gv/med'].changed);assert(nwControlPanel().includes('Posible cambio'))
assert(nwControlPanel().includes('Lectura anterior comparable'))
assert(nwArticleOptions().some(x=>x.key==='it1/a169'))
assert.equal(nwArticleKey('it1/a999999'),null)
assert(nwArticleImpact('it1/a169').some(c=>c.id==='it-especiales'))
assert(!nwArticleImpact('it1/a169').some(c=>c.id==='ges-plazo'))
const newsNL=String.fromCharCode(10)
const versionsNews=nwCleanVersions([{date:'20261021',effect:'20261201',text:['Ficción A','Ficción nueva'].join(newsNL),cut:false},{date:'20241221',effect:'20250303',text:['Ficción A','Ficción anterior'].join(newsNL),cut:false}])
assert.equal(versionsNews.length,2)
assert.equal(nwCleanVersions([{date:'20260230',text:'Ficción',cut:false}]),null)
const diffNews=nwDiff(versionsNews[1].text,versionsNews[0].text)
assert.deepEqual(JSON.parse(JSON.stringify(diffNews)),{removed:['Ficción anterior'],added:['Ficción nueva']})
assert.equal(nwDiff(Array(600).fill('a').join(newsNL),Array(600).fill('b').join(newsNL)),null)
nw.versions=versionsNews;nw.old='1';nw.recent='0';nw.checkedAt=newsTime
for(const lang of [false,true]){eu=lang;assert(!/undefined|NaN/.test(newsPage()),JSON.stringify(newsPage().match(/.{0,80}(undefined|NaN).{0,80}/g)));assert(nwArticleResult().includes('Ficción anterior'));assert(nwArticleResult().includes('Ficción nueva'))}
eu=false;nw.versions[0].cut=true;assert(nwArticleResult().includes('extracto parcial'));nw.versions[0].cut=false
nw.old='0';assert(nwArticleResult().includes('dos redacciones diferentes'))
statusMap=oldMap;statusLog=oldLog;nwSanitizeStorage()
go('home');go('novedades');assert.equal(nw.versions,null)
assert(!Array.from(localData.values()).some(x=>String(x).includes('Ficción anterior')))
// Osakidetza: public directory snapshot, institutional supplements and exact privacy bypass.
assert.equal(oskCentreRows.length,528)
assert.equal(oskSapuRows.length,23)
assert.equal(oskServiceRows.length,22)
assert.equal(new Set(oskRows.map(c=>c.id)).size,573)
assert.deepEqual(['Araba','Bizkaia','Gipuzkoa'].map(r=>oskCentreRows.filter(c=>c.region===r).length),[107,273,148])
assert.equal(oskRaw.filter(r=>r[8]).length,341)
assert.equal(oskRaw.filter(r=>r[9]).length,127)
assert.equal(oskRaw.filter(r=>r[10]).length,1)
assert.equal(oskRaw.filter(r=>r[11]).length,1)
assert.equal(oskCentreRows.find(c=>c.id==='entity77F4110C').nums[0],'944668680')
assert.equal(oskCentreRows.find(c=>c.id==='entityD0771DEA').mail,'')
assert.equal(oskMatch('Otxandio','Bizkaia','Consultorio','OSI Araba').length,1)
assert.equal(oskMatch('Abetxuko','Araba','Centro de Salud').length,1)
assert.equal(oskMatch('Abetxuko','Bizkaia').length,0)
assert(oskMatch('Olagibel','Araba').length)
assert(oskMatch('Vitoria','Araba').length)
assert(oskMatch('osasun zentroa Abetxuko','Araba').length)
for(const n of oskPublicNumbers){assert(publicTel(n),n);assert(publicTel('+34 '+n),n);assert(!publicTel(n+'0'),n)}
assert(!publicTel('9446032910'))
assert(!publicTel('915421177'))
assert(oskGlobalMatch('teléfono centro salud Abetxuko').length)
assert(oskGlobalMatch('SAPU Araba').length)
assert(oskGlobalMatch('DNI 99999999X').length===0)
assert(phoneResults('945007312').includes('sapu.hospitaltxagorritxu@osakidetza.eus'))
assert(phoneResults('900203050').includes('Cita previa general'))
for(eu of [false,true]){
 location.hash='#dir/osakidetza';route()
 assert.equal(tab,'osakidetza')
 assert(pageIntro().includes('tel:112'))
 assert(pageIntro().includes('oskOSI'))
 assert(pageIntro().includes(oskSapu))
 assert(pageIntro().includes(oskMeta.dataset))
 assert.equal(oskMatch('', 'Araba','Hospital').length,5)
 filter='Abetxuko';assert(directory().includes('centro-de-salud-de-abetxuko'))
 assert(!directory().includes('tel:+34'))
 filter='945007312';assert(directory().includes('tel:+34945007312'))
 filter='915421177';assert(!directory().includes('915421177'))
 assert(directory().includes(eu?'Kendu identifikatzaileak':'Retira identificadores'))
 go('dir');assert.equal(tab,'offices');assert(!pageIntro().includes('oskOSI'))
}
eu=false
console.log('Osakidetza: 528 centros, 23 SAPU, 22 servicios, fuente por contacto, filtros, privacidad y ES/EU comprobados')
// P3 learning: structural bilingual coverage, case integrity and no-storage measurement.
assert.equal(learnCases.length,16)
assert.equal(learnGlossary.length,30)
assert.equal(new Set(learnCases.map(c=>c.id)).size,16)
for(const c of learnCases){
 assert(byId[c.card]&&byId[c.card].refs.length,c.id)
 assert(c.title.every(Boolean)&&c.scenario.every(Boolean)&&c.why.every(Boolean),c.id)
 assert.equal(c.choices.length,3); assert(c.choices.every(x=>x.length===2&&x.every(Boolean)))
 assert(Number.isInteger(c.correct)&&c.correct>=0&&c.correct<=2&&!c.risk.includes(c.correct))
 assert(c.roles.every(r=>Object.hasOwn(learnPaths,r)))
}
for(const g of learnGlossary){assert(byId[g[4]]);assert(g.slice(0,4).every(Boolean))}
for(const r of Object.keys(learnPaths)){assert.equal(learnPaths[r].length,4);assert(learnPool(r).length>=4)}
assert(learnGlossaryMatches('ortoprotesia').length)
assert(learnGlossaryMatches('visado').length)
assert(learnGlossaryMatches('PEAZ').some(g=>g[0]==='SAPU'))
assert(!learnGlossaryMatches('915421177').length)
assert(oskMatch('osasun zentroak','Araba').length)
for(const [id,q] of Object.entries(oskCentreAliases)){
 const cs=oskMatch(q,'Araba','Centro de Salud')
 assert.equal(cs.length,1,q)
 assert.equal(cs[0].id,id,q)
}
assert.equal(oskMatch('Alde Zaharreko Osasun Zentroa').length,3)
assert.equal(oskMatch('Alde Zaharra').length,3)
assert.equal(oskMatch('Alde Zaharreko Osasun Zentroa Gasteiz')[0]?.id,'entityCF3D9474')
assert.equal(oskMatch('Aranbizkarra I Osasun Zentroa')[0]?.id,'entity8EF8E0FB')
assert.equal(oskMatch('Aranbizkarra-2 Osasun Zentroa')[0]?.id,'entity6CC0FCD8')
assert.equal(oskMatch('Aranbizkarra 3').length,0)
assert.equal(oskMatch('Olagibelgo Osasun Zentroa')[0]?.id,'entity4DD74EAD')
assert.equal(oskMatch('Olagibel','Araba').filter(c=>c.origin==='centre'&&c.town==='Vitoria-Gasteiz'&&/olaguibel/i.test(c.name)).length,3)

assert.equal(rank(cards,'ortoprotesia berritzea')[0].id,'ort-renovar')
assert.equal(rank(cards,'PEAZeko erreklamazioa epea eteten du')[0].id,'der-queja')
for(const c of cards){
 assert(c.q&&c.a&&c.warn&&c.eu.q&&c.eu.a&&c.eu.warn&&c.steps.length===c.eu.steps.length,c.id)
 assert.equal(rank(cards,c.q)[0]?.id,c.id)
 assert.equal(rank(cards,c.eu.q)[0]?.id,c.id)
}
const learningBefore=JSON.stringify([...localData])
const practice=learnSession('general',true)
practice.started=1000;practice.sourceOpened=true
assert(learnSubmit(practice,learnCurrent(practice).correct,6000))
assert(!learnSubmit(practice,0,7000))
assert.equal(learnStats(practice).time,5)
assert.equal(learnStats(practice).correct,1);assert.equal(learnStats(practice).opened,1)
assert(learnNext(practice,8000))
assert(learnSubmit(practice,learnCurrent(practice).risk[0],10000))
assert.equal(learnStats(practice).unsafe,1)
assert(learnNext(practice,11000))
assert(learnSubmit(practice,'skip',12000))
assert.equal(learnStats(practice).skipped,1)
assert(learnNext(practice,12000))
assert(learnCurrent(practice).abstain)
assert(learnSubmit(practice,learnCurrent(practice).correct,13000))
assert.equal(learnStats(practice).safeStop,1)
while(learnNext(practice,14000)&&learnCurrent(practice))assert(learnSubmit(practice,learnCurrent(practice).correct,15000))
assert.equal(learnStats(practice).attempts,16)
assert.equal(learnStats(practice).correct,14)
assert(!learnNext(practice))
const voluntaryOff=learnSession('medicine',false);assert.equal(voluntaryOff.started,null)
assert(learnSubmit(voluntaryOff,learnCurrent(voluntaryOff).correct,9000))
assert.equal(learnStats(voluntaryOff).time,null)
assert.equal(learnStats(voluntaryOff).opened,null)
assert.equal(voluntaryOff.summary.times.length,0)
assert.equal(JSON.stringify([...localData]),learningBefore)
for(eu of [false,true]){
 location.hash='#aprendizaje';route()
 assert.equal(page,'aprendizaje');assert.equal(learning.view,'path')
 assert(pageIntro().includes('learnRole'))
 assert(menuMatches('glosario').includes('aprendizaje'))
 learnAction('glossary');assert(pageIntro().includes('ES</small>'));assert(pageIntro().includes('EU</small>'))
 learning.query='bisatua';assert(learnGlossaryResults().includes('Bisatua'))
 learnAction('quality');assert(pageIntro().includes('156 / 156'))
 learnAction('practice');assert(pageIntro().includes('learnMetrics'))
 learning.role='general';learning.optIn=true;learnAction('start')
 assert(pageIntro().includes('learn:answer-1'))
 const activePractice=learning.session
 learnAction('source');assert(activePractice.sourceOpened);learnAction('source');assert(!activePractice.sourceOpened&&activePractice.openedEver)
 learnAction('answer-1');assert.equal(activePractice.answer,1)
 assert.equal(activePractice.summary.opened,1)
 assert(pageIntro().includes('learnFeedback'))
 learnAction('next');assert.equal(activePractice.at,1)
 learnAction('glossary');learnAction('practice');assert.equal(learning.session,activePractice)
 go('home');assert.equal(learning,null)
 assert(pageIntro().includes('learn:path'))
}
eu=false
console.log('P3 aprendizaje: 5 recorridos, 16 casos, 30 términos, 312 preguntas ES/EU, medición voluntaria y no persistencia comprobados')
console.log('P3: novedades, comparación de metadatos, historial, artículo exacto, parcial y privacidad comprobados')

assert.equal(passages.length,176)
assert.equal(passages.filter(t=>t.mode==='art').length,145)
for(const v of volumes){
 assert(src[v.id]&&v.digest.length===64)
 assert.equal(new Set(v.docs.map(d=>d.n)).size,v.docs.length)
 for(const d of v.docs)assert(d.text.length>45&&d.p>0&&!d.text.includes('�'))
}
assert(findTexts('31/2006 artículo 17').some(t=>t.id==='cen1'&&t.n==='17'))
assert(findTexts('segunda opinión artículo 5').some(t=>t.id==='seg1'&&t.n==='5'))
assert.equal(findTexts('31/2006 artículo 19 bis')[0].n,'19.bis')
assert(findTexts('acta de comprobación').some(t=>t.id==='cen1'))
assert(findTexts('fenilcetonuria').some(t=>t.id==='pro-an1'))
assert(!findTexts('DNI 00000000T').length)
assert.equal(products.length,840)
assert.equal(products.filter(v=>v.source==='ort1').length,833)
assert.equal(products.filter(v=>v.local.length).length,815)
assert.equal(stores.length,241)
for(const [region,count] of [['Araba',43],['Bizkaia',129],['Gipuzkoa',69]])assert.equal(stores.filter(x=>x.region===region).length,count)
for(const s of sources.filter(x=>isDocument(x.id))){
 assert(!sourceItem(s).includes('href='))
 const html=documentBody(s.id)
 assert(html.includes(esc(ext(s.id)))&&html.includes('docTitle')&&!html.includes('undefined'),s.id)
 assert(html.includes('guideRef')||html.includes('primary'),s.id)
}
assert(documentBody('far-list','15').includes('SEMAGLUTIDA'))
assert(documentBody('adapt','21').includes('SRM 040A'))
assert.equal(contacts.length,27)
assert.equal(matchContacts("teléfono de ortoprótesis en Gipuzkoa")[0].nums.length,3)
assert.equal(matchContacts("943 02 30 06")[0].type,'va')
assert.equal(matchContacts("reintegros en Álava")[0].type,'refund')
assert.equal(matchContacts("Rentería")[0].town,'Errenteria')
assert.equal(publicTel('943023006'),true)
assert.equal(publicTel('600000000'),false)
const localCounts={adapt:0,ms:0,mi:0,linf:0}
for(const v of products){
 for(const r of v.local){
  assert(src[r.doc])
  localCounts[r.doc]++
  assert(r.pages.length&&r.pages.every(p=>Number.isInteger(p)&&p>0&&p<pdfGroups[r.doc][2]))
  if(r.amounts?.length){assert(r.amounts.every(Number.isFinite));assert(Math.abs(r.amounts[0]-r.amounts[1]-r.amounts[2])<.01)}
 }
 if(v.source==='ort1'&&v.max!=null&&v.code!=='PSG 920I')assert(Math.abs(v.max/1.1-v.net)<.025,v.code)
}
assert.deepEqual(localCounts,{adapt:442,ms:169,mi:213,linf:18})
assert.equal(index.filter(x=>x.pack&&x.company&&x.cn&&x.group).length,1097)
for(const v of products){
 for(const r of variants(v)){
  if(r.doc==='mi'||r.doc==='ms'){
   assert(r.old&&r.pages.length)
   assert(r.sp||r.check||r.amounts.length===3)
   if(r.amounts.length)assert(Math.abs(r.amounts[0]-r.amounts[1]-r.amounts[2])<0.01)
  }
 }
}
assert.deepEqual(Array.from(variants(products.find(x=>x.code==='PIT 000A')),x=>[x.old,x.level,x.amounts[2]]),[['605',1,4187.72],['606',2,5243.95],['607',3,7105.85]])
assert(variants(products.find(x=>x.code==='PSA 020A')).some(r=>r.check&&!r.amounts.length))
assert.equal(waitingSeries.length,4)
let points=0
for(const [i,s] of waitingSeries.entries()){
 assert(src[s.id].url.endsWith('.pdf'))
 assert.equal(s.parts.length,7)
 for(const [t,list] of s.parts.entries()){
  assert.equal(list[0][0],'Osakidetza')
  assert.equal(new Set(list.map(r=>r[0])).size,list.length)
  for(const [name,n,v] of list)assert(name&&Number.isInteger(n)&&n>=0&&Number.isFinite(v)&&v>=0)
  assert.equal(waitDiff(s,t),i===3?[0,2582,0,0,0,2,3377][t]:0)
  points+=list.length
 }
}
assert.equal(localDays.length,96)
assert.equal(new Set(localDays.map(t=>t[0])).size,96)
for(const [name,d,e] of localDays){
 assert(Number.isFinite(dateVal('2026-'+d)))
 assert(name==='Elduain'?e===null:Number.isFinite(dateVal('2027-'+e)))
}
const townIndex=name=>localDays.findIndex(t=>t[0].startsWith(name))
const calcLocal=(a,n,places,u='work')=>calendarTrace(dateVal(a),n,u,places?'local':'sede',places?.map(townIndex)||[])
assert.equal(keyDate(calcLocal('2027-01-19',1,['Donostia','Irun']).result),'2027-01-21')
assert.equal(keyDate(calcLocal('2027-01-19',1).result),'2027-01-20')
assert.equal(keyDate(calcLocal('2027-05-26',1,['Anoeta','Irun']).result),'2027-05-28')
assert.equal(keyDate(calcLocal('2027-02-05',1,['Anoeta','Irun']).result),'2027-02-08')
assert.equal(keyDate(calcLocal('2026-07-30',1,['Irun','Irun']).result),'2026-08-03')
assert.equal(keyDate(calcLocal('2027-01-31',1,null,'months').result),'2027-03-01')
assert.equal(keyDate(calcLocal('2026-12-06',1,null,'months').result),'2027-01-07')
assert.equal(calcLocal('2027-01-03',1,['Elduain','Eibar']).error,'conflict')
assert.equal(calcLocal('2027-01-03',1,['Zaldibia','Eibar']).error,'duplicate')
assert.equal(calcLocal('2027-12-31',1).error,'range')
assert.equal(calcLocal('2026-02-29',1).error,'input')
assert.equal(calendarTrace(dateVal('2027-01-03'),1,'work','local',['','']).error,'town')
assert(lawLinks('artículo 14 lopdgdd').includes('art'+'icle:lopd/a1-6'))
assert(!lawLinks('artículo 14 lopdgdd').includes('BOE-A-2014-1331'))
assert(lawLinks('artículo 14').includes('BOE-A-2014-1331'))
assert(!lawLinks('artículo 14 de la LO 3/2018').includes('BOE-A-2014-1331'))
assert(lawLinks('3/2018 14. artikulua').includes('BOE-A-2018-16673'))
assert(!lawLinks('artículo 14 BOE-A-2014-1331').includes('BOE-A-2018-16673'))
assert.equal(lawLinks('artículo 14 RGPD'),'')
assert.equal(lawLinks('artículo 14 Ley 999/2000'),'')
assert.equal(waitName('TAC'),'TAC')
assert.equal(waitName('HUA'),'HUA')
assert.equal(waitName('OSI GOIERRI-UROLA GARAIA'),'OSI Goierri-Urola Garaia')
assert.equal(waitName('ALTO DEBA'),'Alto Deba')
assert.equal(shortcuts('DNI 00000000T lista de espera'),'')
for(const [q,id] of [['copia de mi historia clínica','der-copia'],['historia klinikoaren kopia','der-copia'],['recurso de alzada','ges-alzada'],['queja suspende plazos','der-queja'],['consentimiento informado','der-consentimiento'],['festivos locales','ges-fiestas']]){
 assert.equal(rank(cards,q)[0].id,id)
}
console.log('Datos de espera y pruebas de calendario',points,localDays.length)
for(const lang of [false,true]){
 eu=lang
 for(const h of ['home','der','mapa','espera','espera/consultas','espera/pruebas','calc/local','conciertos','conciertos/afasia','normas','services','dir','dir/stores','dva','ort','catalog/ort','catalog/far','live','calc/ort/SRM040A','sources','ayu','tools','guide']){
  location.hash='#'+h
  route()
  const html=pageIntro()
  assert(!html.includes('undefined')&&!html.includes('NaN'),h)
  if(h==='calc/ort/SRM040A')assert(html.includes('read:adapt~21')&&html.includes('258,15'))
  if(h==='dva')assert(html.includes('943 02 30 06')&&html.includes('read:va-copy~'))
 }
 for(const [i,section] of waitTabs.entries())for(const t of waitTables[i])for(let n=0;n<4;n++){
  resetWait(section,String(t))
  waitState.period=n
  assert(waitPage().includes('#page='+waitPages[t]))
  if(t===waitTables[i][0]){
   waitState.scope='gip'
   assert.equal(waitRows().length,[5,6,5][i])
  }
 }
 go('mapa',{filter:'DNI 00000000T'})
 assert.equal(indexNorms(),block())
 go('mapa',{filter:'Ley 39/2015'})
 assert(indexNorms().includes('open:ges-alzada'))
 go('calc',{tab:'local'})
 numbers={start:'2027-01-19',channel:'local',homeTown:String(townIndex('Irun')),officeTown:String(townIndex('Donostia')),amount:1}
 assert(localResult().includes(fmt(dateVal('2027-01-21'))))
 for(const name of ['adapt','mi','ms','linf']){
  catalogAction('shelf',name)
  assert.equal(kind,name)
  assert(!shelf().includes('href='))
  assert(!catalog().split('<details class="original">')[0].includes('href=\"https://www.euskadi.eus/contenidos/informacion/dac_inspeccion_medica/'))
 }
 for(const x of index){
  assert(!ixLink(x).includes('href='))
  const details=itemDetails(x)
  assert(!details.includes('undefined'))
 }
 for(const pattern of ['OZEMPIC','A10BJ06','503425']){
  go('catalog',{tab:pattern==='503425'?'pro':'far',filter:pattern})
  assert(indexedCatalog().includes(pattern==='503425'?pattern:'SEMAGLUTIDA'))
 }
 go('catalog',{tab:'far',filter:'endocrinología semaglutida'})
 assert(indexedCatalog().includes('SEMAGLUTIDA'))
 go('catalog',{tab:'far',filter:'140990'})
 assert(indexedCatalog().includes('UROMUNE'))
 go('catalog',{tab:'ort',filter:'709'})
 assert(ortCatalog().includes('SRM 040A'))
 toolAction('product','SRM 040A')
 assert.equal(location.hash,'#catalog/ort/SRM040A')
 assert(catalogEntry().includes('258,15'))
 toolAction('backcatalog')
 assert.equal(filter,'709')
 for(const v of products){
  const html=productDetail(v,dateVal('2026-01-30'))
  assert(html.includes(v.code)&&!html.includes('undefined')&&!html.includes('NaN'),v.code)
 }
}
eu=false
for(const [term,match] of [['SRM040A','SRM 040A'],['teléfono de ortoprótesis','943 02 30 20'],['teléfono voluntades anticipadas','943 02 30 06'],['943023028','943 02 30 29'],['¿Puede mi hermano ser testigo del DVA?', 'dva-testigos'],['revocar el DVA','dva-cambios'],['EPL 040B','EPL 040B'],['linfedema','ort-linf']]){
 go('results',{term})
 assert(results().includes(match),term)
}
console.log("Directorio, fichas, rutas ES/EU, cruces, cifras y páginas verificadas",localCounts)
})()`,env).catch(e=>{console.error(e);process.exitCode=1})
