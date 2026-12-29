#!/usr/bin/env python3
"""Import the four public OSALAN 2026 CSV archives as one dated edition.

Usage: python3 scripts/import-osalan.py /path/to/archives
Expected names: resumen2026.zip, osalan2026.zip, cnae2026.zip, eepp2026.zip.
Only the published rows in each archive are used. Missing rows remain null.
"""
import csv
import hashlib
import io
import json
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
folder = Path(sys.argv[1])
sources = {
    "summary": ("resumen2026.zip", "tabla0.csv", "https://www.osalan.euskadi.eus/cuadro-resumen-mensual-datos-acumulados-de-accidentes-de-trabajo-y-enfermedades-profesionales-en-la-cae-en-el-2026/webosa00-contesta/es/"),
    "sector": ("osalan2026.zip", "tabla6.csv", "https://www.osalan.euskadi.eus/accidentes-de-trabajo-con-baja-traumaticos-y-no-traumaticos-acumulados-en-el-periodo-por-gravedad-territorio-y-sector-en-el-2026/webosa00-contqso/es/"),
    "cnae": ("cnae2026.zip", "tabla1.csv", "https://opendata.euskadi.eus/catalogo/-/accidentes-de-trabajo-con-baja-en-el-mes-por-gravedad-y-actividad-divisiones-cnae-del-2026/"),
    "eepp": ("eepp2026.zip", "tabla12.csv", "https://opendata.euskadi.eus/catalogo/-/enfermedades-profesionales-comunicadas-en-el-mes-y-acumuladas-en-el-periodo-por-grupo-de-enfermedad-y-sexo-en-el-2026/"),
}
downloads = {
    "summary": "https://opendata.euskadi.eus/contenidos/estadistica/2026_cuadro_resumen_at_eepp/es_def/adjuntos/2026_cuadro_resumen_at_eepp_csv.zip",
    "sector": "https://www.osalan.euskadi.eus/contenidos/estadistica/2026_at_baja_tra_ac_grav_t_sec/es_def/adjuntos/2026_at_baja_tra_ac_grav_t_sec_csv.zip",
    "cnae": "https://opendata.euskadi.eus/contenidos/estadistica/2026_at_baja_mes_cnae/es_def/adjuntos/2026_at_baja_mes_cnae_csv.zip",
    "eepp": "https://opendata.euskadi.eus/contenidos/estadistica/2026_eepp_mes_ac_gr_enf_sex/es_def/adjuntos/2026_eepp_mes_ac_gr_enf_sex_csv.zip",
}
def number(value):
    # Table 1 and 6 use decimal .0 and a dash for zero. Table 0/12 use dot grouping.
    return int(value.replace(".", ""))

def count(value):
    if value == "-":
        return 0
    assert value.endswith(".0") and value[:-2].isdigit(), value
    return int(value[:-2])

def read(k, m):
    name, file, _ = sources[k]
    with zipfile.ZipFile(folder / name) as z:
        matches = [x for x in z.namelist() if x.startswith(f"{m:02d}-") and x.endswith("/" + file)]
        assert len(matches) == 1, (k, m, matches)
        return list(csv.reader(io.StringIO(z.read(matches[0]).decode("latin1")), delimiter=";"))

def months(k):
    name, file, _ = sources[k]
    with zipfile.ZipFile(folder / name) as z:
        return sorted(int(x.split("-")[0]) for x in z.namelist() if x.endswith("/" + file))

def verify_vector(v, problems, row):
    assert len(v) == 8 and all(x >= 0 for x in v)
    if sum(v[:3]) != v[3] or sum(v[4:7]) != v[7]:
        problems.append(row)

def sum_vectors(rows):
    return [sum(r[i] for r in rows) for i in range(8)]

periods = months("summary")
assert periods == list(range(1, max(periods) + 1)) and all(months(k) == periods for k in sources)
summary_keys = [5, 6, 7, 14, 19, 25, 26, 27, 43, 46, 47, 48]
summary_titles = ["AA.TT CON BAJA EN EL PERIODO DE REFERENCIA", "Nuevos accidentes", "Recaídas", "Total accidentes", "Total accidentes", "Araba Álava", "Bizkaia", "Gipuzkoa", "AA.TT SIN BAJA", "Con baja *", "Sin baja", "Total"]
ep_names = ["Producidas por agentes quimicos", "Producidas por agentes físicos", "Infecciosas y parasitarias", "Provocadas por inhalación", "De la piel", "Producidas por agentes cancerígenos"]
edition = {"year": 2026, "sourceEdition": "2026-12-12", "months": periods, "sources": {}, "cnaeLabels": [], "data": {}}
for key, (name, _, url) in sources.items():
    edition["sources"][key] = {"url": url, "archive": downloads[key], "sha256": hashlib.sha256((folder/name).read_bytes()).hexdigest()}
for m in periods:
    problems = {"sector": [], "cnae": [], "summary": [], "eepp": []}
    r = read("summary", m)
    assert r[4][3:5] == ["2.026", "2.025"], r[4]
    assert all(t in r[i][:3] for i,t in zip(summary_keys,summary_titles)), m
    summary = [[number(r[i][j]) for j in (3,4)] for i in summary_keys]
    for j in range(2):
        s = [row[j] for row in summary]
        assert s[0] == s[1] + s[2] and s[1] == s[3] + s[4] and s[3] == sum(s[5:8]) and s[11] == s[9] + s[10], (m,s)

    sector = []
    r = read("sector", m)
    for i, t in enumerate(("ARABA","BIZKAIA","GIPUZKOA","C.A. PAÍS VASCO")):
        offset = 4 + 6*i
        assert r[offset][0] == t and r[offset+5][0] == "TOTAL"
        v = [[count(x) for x in row[1:9]] for row in r[offset+1:offset+6]]
        for j, row in enumerate(v):
            verify_vector(row, problems["sector"], [i,j,"severity"])
        if sum_vectors(v[:4]) != v[4]:
            problems["sector"].append([i,4,"sum"])
        sector.append(v)
    for i in range(5):
        if sum_vectors([s[i] for s in sector[:3]]) != sector[3][i]:
            problems["sector"].append([3,i,"territories"])
    if sector[3][4][3] + sector[3][4][7] != summary[1][0]:
        problems["sector"].append([3,4,"summary"])

    cnae = []
    r = read("cnae", m)
    for i in range(4):
        offset = 91*i
        assert r[offset][0].startswith("Accidentes de trabajo nuevos") and r[offset+90][0] == "TOTAL"
        labels = [[row[0], row[1]] for row in r[offset+4:offset+90]]
        if not edition["cnaeLabels"]:
            edition["cnaeLabels"] = labels
        assert [x[0] for x in labels] == [x[0] for x in edition["cnaeLabels"]], (m,i)
        # PDF-derived Spanish CSVs sometimes truncate labels from the left. Use the
        # longest published label per code where the other forms are exact substrings.
        for j, (_, label) in enumerate(labels):
            old = edition["cnaeLabels"][j][1]
            if old in label:
                edition["cnaeLabels"][j][1] = label
            elif label not in old:
                raise ValueError(f"Different CNAE label for code {labels[j][0]}: {old!r} / {label!r}")
        v = [[count(x) for x in row[2:10]] for row in r[offset+4:offset+91]]
        for j, row in enumerate(v):
            verify_vector(row, problems["cnae"], [i,j,"severity"])
        if sum_vectors(v[:-1]) != v[-1]:
            problems["cnae"].append([i,len(v)-1,"sum"])
        cnae.append(v)
    for i in range(len(cnae[0])):
        if sum_vectors([s[i] for s in cnae[:3]]) != cnae[3][i]:
            problems["cnae"].append([3,i,"territories"])
    # Monthly tables and accumulated table are distinct published cuts; don't assume that
    # differences of accumulated values equal the month or silently adjust a revision.
    e = read("eepp", m)
    values = {}
    for row in e[4:]:
        if not row[0] or row[0].startswith("*"):
            continue
        assert row[0] in ep_names and row[0] not in values
        v = [number(x) for x in row[1:7]]
        assert v[0] + v[1] == v[2] and v[3] + v[4] == v[5], (m,row[0])
        values[row[0]] = v
    eepp = [values.get(name) for name in ep_names]
    # The summary and group table have independently reported totals. Flag any
    # difference; do not reconcile. A missing group must never become zero.
    if any(v is None for v in eepp) or sum(v[5] for v in eepp if v is not None) != summary[11][0]:
        problems["eepp"].append(["groupCoverage"])
    edition["data"][str(m)] = {"summary": summary, "sector": sector, "cnae": cnae, "eepp": eepp, "issues": problems}

out = "'use strict'\n// Generated by scripts/import-osalan.py; edition 12/12/2026. Do not edit by hand.\nconst osalan2026 = " + json.dumps(edition, ensure_ascii=False, separators=(",",":")) + "\n"
(ROOT/"web/osalan-data.js").write_text(out, encoding="utf-8")
print("OSALAN", len(periods), "months,", len(edition["cnaeLabels"]), "CNAE divisions; checks passed")
