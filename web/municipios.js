'use strict'
// BOG 2026/27. [Locality, 2026, 2027]. Anoeta corrected by BOG 200. Conflicting ES/EU in Elduain.
const localDays = [
  ["Abaltzisketa","06-24","06-24"],
  ["Aduna","08-14","08-13"],
  ["Aia","08-07","08-10"],
  ["Aizarnazabal","09-29","09-29"],
  ["Albiztur","08-17","08-16"],
  ["Alegia","07-16","07-16"],
  ["Alkiza","09-08","09-08"],
  ["Altzaga","09-29","09-29"],
  ["Altzo","02-16","02-08"],
  ["Amezketa","08-24","08-24"],
  ["Andoain","06-24","06-24"],
  ["Anoeta","06-04","05-27"],
  ["Antzuola","07-17","07-16"],
  ["Arama","11-11","11-11"],
  ["Aretxabaleta","08-14","08-16"],
  ["Arrasate / Mondragón","06-24","06-24"],
  ["Asteasu","06-29","06-29"],
  ["Astigarraga","07-24","07-26"],
  ["Ataun","11-11","11-11"],
  ["Azkoitia","11-30","11-30"],
  ["Azpeitia","01-20","01-20"],
  ["Baliarrain","08-14","08-16"],
  ["Beasain","05-18","05-10"],
  ["Beizama","06-29","06-29"],
  ["Belauntza","06-24","06-24"],
  ["Berastegi","08-10","08-10"],
  ["Bergara","09-16","09-16"],
  ["Berrobi","08-28","08-28"],
  ["Bidania-Goiatz · Bidania","08-24","08-16"],
  ["Bidania-Goiatz · Goiatz","08-14","08-24"],
  ["Deba","08-17","08-16"],
  ["Donostia / San Sebastián","01-20","01-20"],
  ["Eibar","06-24","06-24"],
  ["Elduain","09-08",null],
  ["Elgeta","07-03","07-02"],
  ["Elgoibar","01-17","01-18"],
  ["Errenteria","07-22","07-22"],
  ["Errezil","11-11","11-11"],
  ["Eskoriatza","06-29","06-29"],
  ["Ezkio-Itsaso · Ezkio auzoa","05-08","05-08"],
  ["Ezkio-Itsaso · Santa Luzia-Anduaga auzoa","06-29","06-29"],
  ["Ezkio-Itsaso · Itsaso-Alegia auzoa","07-22","06-22"],
  ["Ezkio-Itsaso · Itsaso hirigunea","08-24","08-24"],
  ["Ezkio-Itsaso · Mendialdea Zozkera","09-08","09-08"],
  ["Gabiria","08-17","08-16"],
  ["Gaintza","09-29","09-29"],
  ["Gaztelu","08-14","08-13"],
  ["Getaria","08-06","08-06"],
  ["Hernani","06-24","06-24"],
  ["Hernialde","08-14","08-13"],
  ["Hondarribia","09-08","09-08"],
  ["Ibarra","08-24","08-24"],
  ["Idiazabal","02-03","02-03"],
  ["Ikaztegieta","08-10","08-10"],
  ["Irun","06-30","06-30"],
  ["Irura","09-29","09-29"],
  ["Itsasondo","09-18","09-17"],
  ["Larraul","08-03","08-03"],
  ["Lasarte-Oria","06-29","06-29"],
  ["Lazkao","04-28","04-28"],
  ["Leaburu-Txarama","06-29","06-29"],
  ["Legazpi","05-04","05-03"],
  ["Legorreta","05-14","05-06"],
  ["Leintz-Gatzaga","09-08","09-08"],
  ["Lezo","09-14","09-14"],
  ["Lizartza","09-08","09-08"],
  ["Mendaro","07-27","07-26"],
  ["Mutiloa","06-29","06-29"],
  ["Mutriku","07-22","07-22"],
  ["Oiartzun","08-03","08-03"],
  ["Olaberria","06-24","06-24"],
  ["Oñati","09-29","09-29"],
  ["Ordizia","07-27","07-26"],
  ["Orendain","01-20","01-20"],
  ["Orexa","05-04","05-03"],
  ["Orio","06-29","06-29"],
  ["Ormaiztegi","11-30","11-30"],
  ["Pasaia · Donibane","06-24","06-24"],
  ["Pasaia · San Pedro","06-29","06-29"],
  ["Pasaia · Antxo","07-07","07-07"],
  ["Pasaia · Trintxerpe","07-16","07-16"],
  ["Segura","06-24","06-24"],
  ["Soraluze / Placencia de las Armas","08-17","07-26"],
  ["Tolosa","06-24","06-24"],
  ["Urnieta","09-29","09-29"],
  ["Urretxu","09-21","09-20"],
  ["Usurbil","07-02","07-02"],
  ["Villabona","11-11","07-26"],
  ["Zaldibia","10-02","10-07"],
  ["Zarautz","06-26","06-26"],
  ["Zegama","05-25","05-17"],
  ["Zerain","08-14","08-16"],
  ["Zestoa","09-08","09-08"],
  ["Zizurkil","09-09","09-09"],
  ["Zumaia","06-29","06-29"],
  ["Zumarraga","07-02","07-02"]
]

// Indicative calculation under art. 30 LPAC. Art. 31.3 uses the electronic office's own calendar.
function calendarTrace(start,count,unit,channel,places){
 if(!Number.isFinite(start)||!Number.isInteger(count)||count<1||count>(unit==='months'?24:365))return {error:'input'}
 if(channel!=='sede'&&channel!=='local')return {error:'channel'}
 if(channel==='local'&&(places.length!==2||places.some(i=>!localDays[i])))return {error:'town'}
 const exceptions=new Set(),skips=[]
 const from=new Date(start).getUTCFullYear()
 if(!calendarGV[from])return {error:'range'}
 const base=unit==='months'?addMonths(start,count):start
 let result=unit==='months'?base:start+day
 let remaining=unit==='months'?1:count,first=null
 while(remaining>0){
  const key=keyDate(result),year=new Date(result).getUTCFullYear(),date=key.slice(5)
  if(!calendarGV[year])return {error:'range'}
  const weekend=[0,6].includes(new Date(result).getUTCDay())
  let holiday=holidays.includes(key)
  if(channel==='local'){
   const dates=places.map(i=>localDays[i][year-2025])
   if(dates.includes(null))return {error:'conflict'}
   if(dates.includes('10-07')&&year===2027)return {error:'duplicate'}
   holiday=(holiday&&!['04-28','08-05'].includes(date))||date==='07-31'||dates.includes(date)
  }
  if(weekend||holiday){
   skips.push(result)
   if(holiday&&!weekend)exceptions.add(key)
  }else{
   first??=result
   remaining--
  }
  if(remaining)result+=day
 }
 return {first,result,base,skips,exceptions:[...exceptions]}
}
function localCalendar(){
 const opts=[['',tr('Elige localidad o barrio','Aukeratu herria edo auzoa')],...localDays.map((r,i)=>[i+'',r[0]])]
 const month=numbers.period==='months'
 return '<div class="box pad">'+
 '<p class="meta">'+tr('Procedimiento administrativo común · Ley 39/2015. Para altas médicas, Seguridad Social o plazos judiciales, consulta la vía específica.','Administrazio-prozedura erkidea · 39/2015 Legea. Alta medikoetan, Gizarte Segurantzan edo epaitegietako epeetan, begiratu dagokion bidea.')+'</p>'+
 '<div class="form">'+num('start',tr('Notificación o publicación','Jakinarazpena edo argitalpena'),'date','','min="2026-01-01" max="2027-12-31"')+
 select('period',[['work',tr('Días hábiles','Egun baliodunak')],['months',tr('Meses','Hilabeteak')]],numbers.period||'work',tr('Unidad del plazo','Epearen unitatea'))+
 num('amount',month?tr('Meses','Hilabeteak'):tr('Días','Egunak'),'number',month?1:10,'min="1" max="'+(month?24:365)+'"')+
 select('channel',[['',tr('Selecciona el ámbito','Aukeratu eremua')],['local',tr('Sede y residencia en Gipuzkoa · art. 30.6','Egoitza eta bizilekua Gipuzkoan · 30.6 art.')],['sede',tr('Registro electrónico del Gobierno Vasco · art. 31.3','Eusko Jaurlaritzako erregistro elektronikoa · 31.3 art.')]],numbers.channel,tr('Calendario aplicable','Aplikatu beharreko egutegia'))+
 (numbers.channel==='local'?select('officeTown',opts,numbers.officeTown,tr('Sede del órgano','Organoaren egoitza'))+select('homeTown',opts,numbers.homeTown,tr('Municipio de residencia','Bizilekua')):'')+
 '</div><div id="out" aria-live="polite">'+localResult()+'</div>'+
 info(tr('Proyección orientativa de 2026–2027. Verifica los festivos y correcciones oficiales, el inicio efectivo y las posibles suspensiones. Solo para plazos sujetos a estas reglas.','2026–2027ko orientaziozko kalkulua. Egiaztatu jai eta zuzenketa ofizialak, benetako hasiera eta balizko etenak. Arau hauei lotutako epeetarako bakarrik.'))+
 '<div class="actions">'+quickCard('ges-fiestas')+quickCard('ges-meses')+'</div><details><summary>'+label('sources')+'</summary><div class="actions">'+links([['proc','Ley 39/2015 · 30','#a30'],['proc','Ley 39/2015 · 31','#a31'],'cal','eae27','gip26','gip27','anoeta'])+'</div></details></div>'
}
function localResult(){
 const {start,amount,period,channel,officeTown,homeTown}=numbers
 const month=period==='months'
 const r=calendarTrace(dateVal(start),+(amount??(month?1:10)),period,channel,[officeTown,homeTown])
 const messages={
  input:['Indica la fecha y un plazo entero válido de hasta 365 días hábiles o 24 meses.','Adierazi data eta gehienez 365 egun baliodun edo 24 hilabeteko epe osoa.'],
  channel:['Selecciona el calendario aplicable al trámite.','Aukeratu izapideari dagokion egutegia.'],
  town:['Selecciona ambas localidades, aunque coincidan.','Hautatu bi herriak, berdinak badira ere.'],
  range:['Fuera de 2026–2027. No se calcula la fecha.','2026–2027tik kanpo. Ezin da data kalkulatu.'],
  conflict:['Elduain 2027 · El BOG indica 8 de julio en castellano y 8 de septiembre en euskera. Confirma la fecha antes de calcular.','Elduain 2027 · GAOk uztailaren 8a dio gaztelaniaz eta irailaren 8a euskaraz. Egiaztatu data kalkulatu aurretik.'],
  duplicate:['Zaldibia 2027 · El 7 de octubre aparece como festivo común y local. Verifica con la autoridad si hay traslado.','Zaldibia 2027 · Urriaren 7a jaiegun orokorra eta tokikoa da. Egiaztatu beste egun batera aldatu den.']
 }
 if(r.error)return info(tr(...messages[r.error]),['range','conflict','duplicate'].includes(r.error))
 return '<div class="results">'+dataRow(month?tr('Fecha equivalente o fin de mes','Egun baliokidea edo hilabete amaiera'):tr('Primer día hábil contado','Zenbatutako lehen egun balioduna'),fmt(month?r.base:r.first))+
 dataRow(month?tr('Días de prórroga por cierre','Egun baliogabeengatiko luzapena'):tr('Días inhábiles omitidos','Zenbatu gabeko egun baliogabeak'),String(r.skips.length))+
 dataRow(tr('Festivos que no coinciden con fin de semana','Asteburutik kanpoko jaiegunak'),r.exceptions.map(k=>fmt(dateVal(k))).join(' · ')||'—')+
 dataRow(tr('Vencimiento orientativo','Gutxi gorabeherako mugaeguna'),fmt(r.result))+'</div>'+
 (r.skips.length?'<details><summary>'+tr('Ver días omitidos','Ikusi zenbatu gabeko egunak')+'</summary><p class="meta">'+r.skips.map(fmt).join(' · ')+'</p></details>':'')
}
