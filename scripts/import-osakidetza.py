#!/usr/bin/env python3
"""Generate the public directory from a downloaded, dated official JSON."""
import argparse, hashlib, json, re
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('json',type=Path)
p.add_argument('--edition',required=True)
p.add_argument('--checked',required=True)
p.add_argument('--output',type=Path,default=Path('web/osakidetza-data.js'))
a=p.parse_args()
raw=a.json.read_bytes()
rows=json.loads(raw)
result=[]
ids=set()
def clean(x,k):
    return str(x.get(k) or '').strip()
for x in rows:
    id=clean(x,'Codigodelcentro')
    name=clean(x,'Nombre')
    province={'Álava':'Araba','Bizkaia':'Bizkaia','Gipuzkoa':'Gipuzkoa'}[x['Provincia']]
    assert re.fullmatch(r'entity[0-9A-F]{8}',id) and id not in ids and name
    ids.add(id)
    tel=clean(x,'Telefono')
    n=re.sub(r'[ .-]','',tel)
    mail=clean(x,'Correoelectronico')
    validtel=bool(re.fullmatch(r'[689]\d{8}',n))
    validmail=bool(re.fullmatch(r'[a-z0-9._-]+@(?:[a-z0-9-]+\.)*osakidetza\.eus',mail,re.I))
    alias=clean(x,'Aliasdelcentro')
    assert re.fullmatch(r'[a-z0-9-]+(?:/[a-z0-9-]+)?/',alias)
    result.append([id,name,clean(x,'Tipodecentro'),province,clean(x,'Municipio'),clean(x,'OSI'),clean(x,'Direccion'),alias,n if validtel else '',mail if validmail else '',bool(tel and not validtel),bool(mail and not validmail)])
meta={'dataset':'https://opendata.euskadi.eus/catalogo/-/centros-de-salud-publicos-en-euskadi/','url':'https://opendata.euskadi.eus/contenidos/ds_localizaciones/centros_salud_en_euskadi/opendata/centros-salud.json','edition':a.edition,'checked':a.checked,'sha256':hashlib.sha256(raw).hexdigest(),'records':len(result)}
a.output.write_text("'use strict'\n// Fuente: Departamento de Salud / Gobierno Vasco, Open Data Euskadi.\nconst oskMeta="+json.dumps(meta,ensure_ascii=False,separators=(',',':'))+"\nconst oskRaw=[\n"+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in sorted(result,key=lambda r:r[0]))+"\n]\n",encoding='utf-8')
