'use strict'
// Join by both the official index term and page. Several entries share an ATC or name.
function attachVisas(file){
 if(file?.source!=='far-list'||file.edition!=='2026-12-01')return
 for(const x of index){
  if(x.source!=='far-list')continue
  const match=file.entries.find(v=>v.page===x.page&&v.term===x.term)
  if(!match)continue
  x.groups=match.groups
  x.atc=x.atc||match.groups[0].code
  x.search+=' '+norm(x.groups.flatMap(g=>[g.code,...g.names,...g.packs]).join(' '))
  x.criteria=norm(x.groups.flatMap(g=>g.notes).join(' '))
 }
}
const visaDoc=s=>/informe|recetas? de continuaci[oó]n|todas las recetas|prescripci[oó]n (?:inicial|por)|diagn[oó]stico por|especialista autorizado/i.test(s)
const visaLimit=s=>/\b(?:excepto|salvo|exclusivamente|[uú]nicamente|solo|s[oó]lo|no se|no financiado\w*|no en|m[aá]xim[oa]|mayor(?:es)? de|menor(?:es)? de|restringid[oa]|visado de inspecci[oó]n en caso|contraindicaci[oó]n|limitad[oa])\b|[≥≤<>]/i.test(s)
const visaPages=g=>g.p+(g.p===g.end?'':'–'+g.end)
const visaTitle=g=>g.packs[0].replace(/^\*+\s*/,'').replace(/\s+/g,' ')
function visaPackLines(g){
 const packs=[]
 const delimited=g.packs.every(p=>/^CN /.test(p))||g.p>=105||g.packs[0].startsWith('*')
 for(const l of g.packs){
  const first=/^\*|^CN /.test(l)
  if(!packs.length||first||!delimited)packs.push(l)
  else packs[packs.length-1]+=' '+l
 }
 return packs.map(p=>'<li>'+esc(p)+'</li>').join('')
}
function visaParagraph(s){
 const doc=visaDoc(s),limit=visaLimit(s)
 const badge=doc?tr('Informe y prescripción','Txostena eta preskripzioa'):limit?tr('Condición específica','Baldintza berezia'):''
 return '<div class="vpara '+(doc?'vdoc':limit?'vlimit':'')+'">'+(badge?'<strong>'+badge+'</strong>':'')+'<p lang="es">'+esc(s)+'</p></div>'
}
function visaSection(g,i,x){
 const isMultiple=x.groups.length>1
 const group=tr('Grupo ','Taldea ')+(i+1)
 const original=link(ext('far-list','#page='+g.p),tr('Original · pág. ','Jatorrizkoa · or. ')+visaPages(g)+' ↗','mini')
 const flag=g.names.filter(n=>/^(DH|CPD|CPD-E|FR|CP)$/.test(n)).join(' · ')
 const related=g.shared?info(tr('La página 106 reúne URITAI, UROMUNE y UROVACCINE en una columna común de indicaciones. Verifica el código nacional y la presentación.','106. orrialdean URITAI, UROMUNE eta UROVACCINE indikazioen zutabe berean ageri dira. Egiaztatu kode nazionala eta aurkezpena.'),true):''
 const notes=g.notes.length?g.notes.map(visaParagraph).join(''):info(tr('La fila del colector no especifica una indicación. No extrapoles la de las bolsas de orina. Confirma la condición con Inspección.','Kolektorearen lerroan ez da indikaziorik zehazten. Ez aplikatu gernu-poltsena. Egiaztatu baldintza Ikuskaritzarekin.'),true)
 const missing=g.notes.length&&!g.notes.some(visaDoc)?info(tr('No se identifica un informe específico en este bloque. Confirma la documentación exigible antes de resolver.','Atal honetan ez da berariazko txostenik identifikatu. Egiaztatu eskatutako dokumentazioa ebazpena eman aurretik.')):''
 return '<article class="vgroup"><div class="vhead"><small>'+(isMultiple?group+' · ':'')+tr('Pág. ','Or. ')+visaPages(g)+(flag?' · '+esc(flag):'')+'</small><h3 lang="es">'+esc(visaTitle(g))+'</h3></div>'+
 '<details class="vpacks" '+(g.packs.length<6?'open':'')+'><summary>'+tr('Presentaciones del listado','Zerrendako aurkezpenak')+'</summary><ul lang="es">'+visaPackLines(g)+'</ul></details>'+related+notes+missing+originals(original)+'</article>'
}
function visaDetails(x){
 if(!x.groups)return info(tr('No se han cargado las condiciones. Consulta el listado vigente.','Baldintzak ez dira kargatu. Kontsultatu indarreko zerrenda.'),true)
 const siblings=index.filter(y=>y!==x&&y.source===x.source&&y.term===x.term)
 const conflict=x.term==='SEMAGLUTIDA'?info(esc(txt(byId['far-ozempic']).a),true):''
 const query=tr('Indicaciones, límites y documentación','Indikazioak, mugak eta dokumentazioa')
 return heading(query)+
 '<p class="meta">'+tr('Euskadi · 01/12/2026 · Texto extraído en castellano, pendiente de cotejo. Los rótulos son orientativos. Lee el grupo completo y confirma la presentación, la indicación y la vigencia.','Euskadi · 2026/12/01 · Gaztelaniaz erauzitako testua, egiaztatu gabe. Etiketak orientagarriak dira. Irakurri talde osoa eta egiaztatu aurkezpena, indikazioa eta indarraldia.')+'</p>'+
 conflict+(siblings.length?heading(tr('Otras entradas del mismo nombre','Izen bereko beste sarrera batzuk'))+siblings.map(ixLink).join(''):'')+
 (x.groups.length>1?info(tr('Esta entrada tiene varios grupos de presentaciones. Comprueba las condiciones de cada grupo por separado.','Sarrera honek hainbat aurkezpen talde ditu. Egiaztatu talde bakoitzaren baldintzak bereizita.')):'')+
 x.groups.map((g,i)=>visaSection(g,i,x)).join('')+
 '<div class="actions">'+quickCard('far-reservas',tr('Siglas del visado','Bisatuaren siglak'))+quickCard('far-informe',tr('Documentación general','Dokumentazio orokorra'))+'</div>'
}
