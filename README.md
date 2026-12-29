# IkusMed · Gipuzkoa

Piloto independiente de consulta documental bilingüe. Corte inicial del 17/12/2026 y ampliación territorial del 18/12/2026. Las traducciones y los criterios están pendientes de revisión. No contiene conectores a historias clínicas, identificación de pacientes ni tramitación de resoluciones.

## Despliegue en Vercel

Importar la raíz de la rama main como proyecto sin framework. El archivo vercel.json define la compilación con npm test y la carpeta de archivos estáticos web. La función api/consulta.mjs importa el módulo generado en dist/server y acepta únicamente referencias públicas validadas por el servidor. No necesita claves ni datos de usuarios. El despliegue no incluye autenticación de pacientes. Trabajar únicamente con supuestos generales.

## Aplicación

- `web/app.js` y `web/tools.js` implementan las vistas, las listas temporales, los catálogos y los cálculos. Las únicas direcciones compartibles identifican una vista, pestaña o ficha pública.
- `web/core.js` contiene la recuperación de fichas y la aritmética de fechas. `web/rules.js` separa las preguntas pendientes, las salidas documentales y las abstenciones. `web/flow.js` presenta los datos seleccionados y permite rectificarlos.
- `web/data/` contiene siete conjuntos de fichas con sus referencias y una selección de presentaciones. En cada actualización hay que revisar coordinadamente las fuentes, referencias por página, tablas, índices, cálculos, etiquetas de vigencia y casos de aceptación. Un cambio en un listado puede alterar la numeración de sus páginas.
- `web/connect.js` implementa la consulta explícita y los avisos locales. La comparación señala posibles cambios por fecha, estados o ficheros enlazados. No detecta cualquier cambio silencioso en el contenido de un PDF. Un cambio de una norma no implica que hayan cambiado todos sus artículos.
- `worker/service.mjs` sirve la aplicación y consulta mediante HTTPS el BOE, Euskadi, CIMA y BIFIMED. El servidor selecciona los destinos y reconstruye los parámetros desde el catálogo local o un código nacional de seis dígitos. Al cambiar una página de terceros, hay que comprobar las respuestas y sus formatos antes de editar el lector. Una respuesta ausente o incompatible no determina la situación de un medicamento.
- Se reutilizan las respuestas públicas correctas durante un máximo de 15 minutos en memoria. Las fechas y el texto libre nunca se envían a las fuentes por el buscador. No hay un registro de expedientes. El navegador guarda marcadores, incidencias, preferencias e historial de comprobaciones documentales. No introducir datos de pacientes.

## Verificación y mantenimiento

Ejecutar `npm test` con Node 24. No se requieren descargas ni dependencias. El proceso comprueba las fichas y la recuperación, los supuestos de aceptación, el empaquetado y los contratos del servidor con respuestas simuladas. El repositorio conserva el código editable en web y worker. El directorio dist se genera en la compilación.

Antes de su uso profesional se requiere revisión de Inspección, gestión y euskera. En Datos oficiales se pueden contrastar las fuentes principales, consultar una presentación por su código y cotejar el resultado con las páginas originales. En Revisiones se exporta la matriz de fichas y fechas. Las incidencias locales no circulan entre navegadores y cerrar una incidencia no valida una ficha.

La verificación funcional no es una certificación clínica, jurídica, de accesibilidad o de disponibilidad de servicios externos.

## Ampliación territorial del 18/12/2026

El índice de ortoprótesis distingue las tablas de tipos del anexo VI, apartados 7 a 10, del RD 1030/2006 y los cuatro PDF de Inspección Médica. Las denominaciones son abreviaturas de búsqueda y el índice no sustituye las condiciones del anexo ni el Nomenclátor de productos comerciales. Los nombres técnicos nuevos en castellano se marcan ES en la vista en euskera.

Cada entrada de products identifica familia, código, referencia fiscal y vida media cuando constan. El campo local contiene referencias a páginas del PDF, códigos anteriores, condiciones y, en tablas con filas identificables, datos de control y financiación. En los catálogos de miembros, variants separa las configuraciones que comparten código. Las celdas de grupo se representan por variante, con referencias a la fuente y el nivel de actividad cuando corresponde. Los casos con discordancia aritmética se marcan para revisión. La hoja de presoterapia tiene columnas de renovación superpuestas. No inferir el plazo de esa hoja. Los blancos no equivalen a cero. Hay referencias distintas para el mismo código y se muestran separadas.

Al cambiar una publicación hay que contrastar cada documento y su paginación, los importes y las notas, sin fusionar por código las alternativas. Revisar también teléfonos y buzones de web/territory.js, los de las oficinas de web/app.js y las fichas afectadas. Actualizar los casos de pruebas-territorio.cjs y volver a realizar la evaluación profesional. El control de fuentes detecta cambios de fecha o nombre de fichero en las páginas públicas. No descarga los datos de pacientes ni sincroniza los productos automáticamente.

## Catálogos en la aplicación

- En /#catalog/ort se filtra por tabla vasca, familia, visado, código actual o anterior. En /#catalog/ort/PIT000A aparecen las variantes por actividad. La vida media del SNS y el plazo de renovación vasco se muestran por separado.
- En /#catalog/pro se puede buscar por código, nombre, presentación, empresa y grupo dietético. En /#catalog/far hay fichas del índice de visado con códigos ATC y marcas donde se han identificado. El detalle clínico disponible varía por presentación. No extrapolar a otras indicaciones.
- Las fichas se construyen en web/catalog.js a partir de web/data/ort.json y web/data/far.json. Se consultan sin descargar los originales. Las referencias externas son opcionales. No hay sincronización automática ni se ejecutan decisiones administrativas.

## Normativa y protocolos

La ruta `#normas` busca en la selección local de `web/normas.json`. Un enlace como `#normas/cen1/17` abre un artículo. La búsqueda se mantiene en el navegador. El identificador de la fuente y el número de apartado son públicos.

El corte de 18/12/2026 contiene 145 artículos de diez disposiciones, 19 bases de la convocatoria de adherencia de 2026 y una selección de la Directriz 1/2026 (instrucciones 1, 2, 3, 9 y 10 en ES y EU) y del apartado de diagnóstico de los dos protocolos de dietéticos. No incluye disposiciones finales, modificaciones posteriores, todas las instrucciones, tablas de importes ni formularios. Los textos se muestran en el idioma de la publicación extraída. Los PDF se han convertido a texto automáticamente y requieren cotejo profesional.

Cada volumen guarda el identificador de fuente de web/data, su huella SHA-256, la página inicial de cada apartado y el texto. Para actualizar, contrastar el PDF de origen y su vigencia, volver a extraer el contenido si cambia, separar las columnas por idioma, revisar cortes y numeración (incluido 19 bis), actualizar el corte y las pruebas. No sustituir la edición sin comprobar las remisiones de las fichas. La compilación de producción no descarga ni modifica documentación oficial.

## Visados de Euskadi

La selección de 01/12/2026 se conserva en `web/visados.json`. La fuente far-list del catálogo identifica la edición. El campo digest guarda la huella SHA-256 de los bytes del PDF original calculada antes de procesarlo. La unión por nombre y página mantiene separadas las entradas homónimas. Cada grupo conserva página inicial y final, código, líneas de presentación y condiciones en el orden de lectura de la columna. Los rótulos son ayudas de lectura. La extracción documental requiere cotejo y no evalúa una prescripción ni resuelve la financiación.

Al cambiar la edición, revisar encabezamientos, filas partidas, celdas compartidas y valores con superíndices. Verificar los grupos de anticoagulantes, la discrepancia de semaglutida, las autovacunas de la página 106 y el colector de la 102. No deducir requisitos de una celda vacía. Actualizar conjuntamente índice, fichas, páginas, edición y pruebas.

El acceso a CEXSIL es un enlace externo de intranet. Gestionar las credenciales exclusivamente en el entorno corporativo autorizado. IkusMed no almacena ni transmite contraseñas.

## Ampliación del 27 de diciembre de 2026

La edición 4 añade 17 fichas ES/EU en web/data/derechos.json. La fecha es la de consulta documental. La validación profesional y lingüística sigue pendiente. La fecha de revisión de las fichas anteriores se conserva. El índice #mapa agrupa las referencias normativas de las fichas por URL, admite términos y área y permite consultar bloques seleccionados del BOE. Los identificadores de bloque distinguen mayúsculas de minúsculas. El artículo 14 de la LO 3/2018 usa a1-6 y el bloque A10 del anexo VI del RD 1030/2006 no es el artículo 10.

### Listas de espera

En #espera, #espera/consultas y #espera/pruebas se pueden consultar cuatro informes publicados por Osakidetza en https://www.osakidetza.euskadi.eus/listas-de-espera/webosk00-oskcon/es/. Los enlaces le0 a le3 identifican los PDF de 31/05/2025, 29/11/2025, 23/05/2026 y 29/11/2026, en orden cronológico. Los 410 registros de web/series.js incluyen los totales repetidos de las siete tablas por informe. Cada fila guarda la denominación de la fuente, el volumen y la demora media en días. Las columnas over son pacientes de cirugía con más de 180 días, oncológicos con más de 30 y cardíacos con más de 90.

La comparación usa la misma tabla y etiqueta. No se cruzan organizaciones y especialidades ni se suman personas y citas. Las etiquetas de origen se mantienen en castellano. La selección de Gipuzkoa filtra organizaciones y no calcula una media territorial. Los indicadores y el CSV avisan si las filas del informe completo no suman el total. En el PDF de noviembre de 2026 la diferencia es de 2.582 pacientes en cirugía por servicio (p. 4), 2 citas en pruebas por organización y 3.377 citas en pruebas por tipo (p. 7). Se han comprobado contra las tablas visibles y no se han redistribuido.

Para actualizar, añade una fuente y la referencia a ges-demoras, conserva las etiquetas de cada tabla y comprueba su paginación, desglose y sumas. Revisa los cambios de nombre y las agrupaciones residuales. El control manual gv/wait señala posibles cambios en la página, sin descargar el contenido de los PDF. Revisar la fecha de referencia del control, actualmente 01/12/2026, tras cotejar cada edición. Actualizar las pruebas y el texto que indica la cobertura.

### Calendarios

La ruta #calc/local aplica el cómputo orientativo de los artículos 30 y 31 de la Ley 39/2015. Exige elegir registro electrónico del Gobierno Vasco o sede y residencia en Gipuzkoa. web/municipios.js guarda 96 entradas por localidad o barrio. Los días comunes se derivan de calendarGV de web/core.js sustituyendo los festivos de Vitoria-Gasteiz por los de Gipuzkoa cuando corresponde. Contrastar las resoluciones del BOG enlazadas en ges-fiestas y las correcciones antes de ampliar años. La copia de 2027 está alojada en Mutualia y la rectificación del BOG 200 se enlaza en reproducción de Iberley. Anoeta se corrige al 27/05/2027. Se detiene el cálculo de 2027 en Elduain por discordancia ES/EU y en Zaldibia por coincidencia con el 7 de octubre común. Las fechas y municipios se manejan en memoria sin enviarlos al servidor. No usar para fijar plazos judiciales ni de Seguridad Social.

Los casos nuevos de pruebas-territorio.cjs comprueban las siete tablas por edición e idioma, los avisos, las opciones territoriales y los límites del calendario. test-worker.mjs simula las respuestas oficiales y comprueba los destinos permitidos.

## Uso diario y salud laboral

La navegación se ordena en cuatro entradas frecuentes y cinco grupos. El filtro del menú usa los títulos de ambos idiomas y sinónimos cotidianos. Las direcciones anteriores siguen funcionando. Se han añadido accesos directos en la portada, el área de bajas y la búsqueda.

En #calc/it se suman los días naturales hasta la fecha elegida, incluida la baja. El punto de partida es un proceso ordinario continuo. Introducir exclusivamente días previos ya reconocidos. La fecha civil por defecto es la de Madrid y las operaciones se realizan en UTC. Los intervalos son máximos de revisión conforme al RD 625/2014 y la Orden ESS/1187/2015. No se simulan partes intermedios ni se genera un alta. Se detiene la previsión de partes al alcanzar el traspaso de control. Las fechas no se envían al servidor ni se escriben en URL o almacenamiento persistente.

En #labor se muestran las tablas 13, 14, 15, 16 y 18 de CEPROSS, enero a noviembre de 2026. Para cada fila de la tabla vasca se guardan las columnas con baja de hombres y mujeres, y después las dos columnas sin baja. Las celdas vacías de edad y grupo que completan los totales se han cotejado por diferencia. No se cruzan los desgloses entre sí. Las referencias enlazan con las tablas oficiales. Guardar la nueva edición y revisar totales y categorías antes de sustituir la selección.

En #labor/accidentes se comparan las 19 comunidades y ciudades autónomas del avance ATR de enero a octubre de 2026, páginas 6 y 10. Los recuentos en jornada y las tasas mensuales por 100.000 se trasladan por separado. Los mortales no se suman a las bajas. No mezclar con accidentes in itinere ni con los partes CEPROSS. El CSV conserva el indicador, periodo y fuente. Las dos series se actualizan manualmente.

En #labor/sospecha se distinguen los circuitos de Osakidetza y prevención. La lista se basa en los artículos 3 y 5 del RD 1299/2006 y la documentación pública de Osalan. Comprobar el procedimiento corporativo vigente. El marcado es local y temporal. No se remite documentación. Se mantiene la condición de piloto pendiente de revisión profesional y lingüística.

Las pruebas de pruebas-territorio.cjs recorren el menú, los límites del cálculo, ambos idiomas, los filtros, el CSV, los totales provinciales, autonómicos y estatales y el reinicio de la lista.

## Médicos colegiados · 27/12/2026

La ruta `#colegiados` enlaza las consultas individuales de Álava, Gipuzkoa y Bizkaia, el CGCOM y el Registro Vasco de Profesionales Sanitarios. La persona usuaria introduce los apellidos en el registro elegido. La lectura de los dos prefijos del número de nueve cifras se basa en [ICOMA](https://icoma.eus/ciudadanos-as/numero-de-colegiacion/) y en los [códigos provinciales del INE](https://www.ine.es/daco/daco42/codmun/cod_provincia.htm). Solo identifica el destino de consulta. La comprobación de la identidad y de la habilitación debe hacerse en origen.

La opción Mi lista procesa localmente dos columnas de uso autorizado con nombre y número. Admite pegar desde una hoja de cálculo o seleccionar CSV o TSV en UTF-8 de hasta 4 MB. Se conserva el cero inicial si el dato original es texto. Los nombres repetidos con números diferentes siguen visibles. Si un mismo número tiene nombres distintos, se excluye y se contabiliza el conflicto. La lista se descarta al cambiar de sección o abandonar la página. Los enlaces no contienen los valores de la consulta. La copia explícita del número usa el portapapeles del dispositivo.

No se incorpora un censo personal al repositorio, al servidor ni al almacenamiento del navegador. Las pruebas utilizan datos sintéticos.

## Seguridad Social y datos de bajas · 29/12/2026

- `#seguridad` reúne 14 servicios del Portal de Prestaciones y enlaza las fichas de incapacidad temporal, sus modelos de solicitud, el manual del INSS y la normativa. El aviso de revisión de altas de mutuas distingue los plazos del art. 4 del RD 1430/2009 y la descripción de la web de tramitación.
- `#seguridad/contacto` separa las consultas al INSS, la cita y la Tesorería. La información de oficinas se abre en el localizador oficial. Solo los tres teléfonos institucionales completos añadidos al directorio admiten búsqueda como número público.
- `#seguridad/subsidio` estima el importe bruto del subsidio ordinario para personas asalariadas en el régimen general, con derecho reconocido y contrato vigente. Los cálculos usan la base diaria indicada, céntimos por tramo y días naturales del 1 al 365. No representa una nómina ni los supuestos especiales. Se procesa localmente.
- `#zonas` separa las memorias de mutuas 2023 y 2024 (cuadros 11–13) de los accidentes de trabajo con baja de Osalan publicados por Eustat en la tabla 0009599 (2024 y 2025). La cobertura de las mutuas es parcial.
- `#zonas/ccaa` utiliza la metodología revisada el 21 de diciembre de 2026. Transcripción del anexo de septiembre de 2026, páginas 24 y 25. La variación de duración de la Comunitat Valenciana está tapada en el gráfico y se conserva como dato ausente.
- `#zonas/perfil` recoge datos estatales por contingencias comunes de las tablas 3, 4, 7, 8, 11, 12 y 13. Se conservan las cifras publicadas, incluido el desfase de un proceso entre los grupos de edad de la tabla 12 y su total. No se combinan desgloses independientes ni se extrapolan al ámbito local.

Son cortes estáticos con enlaces a los originales. Al actualizar, comprobar fechas, cobertura, denominadores y redondeos, ajustar las series y las pruebas y ejecutar npm test. Cada CSV incluye la serie seleccionada con todos los indicadores y sus URL. Ningún formulario de la web recoge informes personales ni realiza trámites ante la Seguridad Social.

### OSALAN · avance de 2026 (edición 12/12/2026)

La pestaña `#labor/osalan` integra las tablas oficiales 0, 1, 6 y 12 de Osalan: resumen acumulado con el periodo equivalente de 2025, accidentes nuevos acumulados por territorio/sector y tipo traumático, accidentes nuevos mensuales por territorio/división CNAE y trayecto, y partes de enfermedad profesional por grupo y sexo. Son 11 meses, de enero a noviembre, no el cierre anual. No se combinan con la IT general ni se suman los partes de la otra serie CEPROSS. El CSV conserva el periodo, la fuente y el estado editorial.

El importador `scripts/import-osalan.py` verifica la estructura, códigos, sumas de origen y coherencia de los cortes de los cuatro ZIP oficiales identificados en el script. Reproduce `web/osalan-data.js` con las huellas SHA-256 de los ZIP. No corrige discrepancias publicadas: en marzo tabla 6 contiene una discordancia de gravedad en servicios/Euskadi; en tabla 12 hay diferencias con el resumen desde abril y falta una fila en agosto. Se señalan en pantalla. El CSV en euskera de CNAE contiene códigos y etiquetas vacías; la interfaz EU explica por qué las descripciones procedentes de la fuente figuran en castellano. La reconstrucción de etiquetas parcialmente truncadas usa únicamente la cadena más completa publicada para el mismo código cuando las versiones cortas son subcadenas exactas.

### P0 · edición y trazabilidad del catálogo de visados

El listado farmacéutico de 01/12/2026 queda asociado a un sello de edición
(`web/visa-edition.js`). Contiene URL, fecha, huella SHA-256 del PDF oficial
comprobada el 29/12/2026 (108 páginas), conteo de 177 entradas / 201 grupos y
huellas de los dos objetos JSON relevantes. El índice y los criterios se verifican
como una unidad: claves únicas, correspondencia bidireccional, grupos, páginas,
origen, edición y huellas. Un fallo detiene la compilación; en el navegador no se
adjunta ni muestra parcialmente el catálogo y se ofrece el acceso oficial. Otros
servicios, dietéticos, ortoprótesis y consultas por CN siguen disponibles.

Para una edición nueva, conservar la versión publicada durante el cotejo. Obtener
el PDF oficial, actualizar **todo** el índice y extracto, el título y el URL de
fuente, y comprobar especialmente páginas desplazadas, referencias de fichas,
presentaciones, indicaciones, excepciones y grupos que no especifican condiciones.
Solo tras esa revisión, crear el sello explícitamente:

    node scripts/validate-visa-edition.cjs --seal /ruta/al/PDF-oficial.pdf AAAA-MM-DD ENTRADAS_COTEJADAS GRUPOS_COTEJADOS
    npm test

La fecha es la comprobación documental, no una aprobación clínica ni lingüística.
El sello no se regenera en el build. Los conteos de entrada deben provenir del cotejo independiente y no del propio extracto. La fecha del documento debe coincidir con su portada; una corrección sobre la misma huella PDF exige el indicador explícito `--reviewed-correction` tras cotejar los cambios. No se debe cambiar la huella o el conteo para
hacer pasar una edición incompleta. Si la fuente se modifica o vence la revisión
editorial, se identifica la edición local sin declararla aplicable. La aprobación
técnico-clínica, lingüística y responsable profesional siguen pendientes. Los
enlaces de ficha de visados nuevos incluyen la huella del índice de su edición;
las referencias numéricas antiguas se resuelven únicamente con el índice
diciembre 2026 de origen. Se conserva el aviso concreto 23B05 y se usa un aviso
genérico para otros grupos sin indicaciones. Los localizadores indican página
del PDF; el caso de formato papel de la página PDF 108 se distingue del folio
impreso 100. Las tarjetas muestran estado editorial y la guía de conciertos 2023
se identifica como referencia histórica también antes de abrirla.

### P1 · escritorio operativo

La portada reduce la imagen de Donostia a un acento visual y prioriza buscador,
estado de las fuentes y seis accesos directos. Se puede seleccionar una vista
general, medicina, enfermería, personal técnico o administración. Es una
preferencia local de interfaz, no un permiso, perfil profesional acreditado ni
inicio de sesión. Cada vista tiene de 3 a 6 accesos personalizables a herramientas
existentes, sin pantallas nuevas ni rutas duplicadas por puesto. Solo se guardan
localmente IDs de vista y accesos; las fichas genéricas guardadas conservan su
comportamiento y las últimas vistas se limitan a la sesión. La limpieza de datos
locales también restablece estas preferencias. Las listas de espera y otros
indicadores quedan en una sección secundaria, accesible desde la portada.

El buscador principal agrupa coincidencias exactas de etiqueta, marca, código
o ATC antes de las relacionadas, sin que una coincidencia implique financiación
ni autorización. La consulta tiene una breve espera de escritura para evitar
recalcular cada pulsación; Enter busca inmediatamente y Ctrl+K enfoca el campo.
No se conserva el texto de consulta en almacenamiento local. Ante un identificador
detectado, se mantiene el bloqueo de la búsqueda. El estado de revisión editorial,
los enlaces oficiales y los avisos P0 permanecen visibles.

Verificación de ingeniería: cinco recorridos representativos (baja, visado,
ortoprótesis, derivación, contacto INSS), controles de vista y preferencias,
guardadas/recientes, cambio ES/EU, privacidad, navegación por teclado,
integridad P0 y ruta Osalan. Las medidas de posición y pruebas automatizadas no
sustituyen una prueba cronometrada con profesionales reales ni una validación de
los procedimientos.

### P2 · piloto del circuito documental de visado

La ruta `#visado` unifica cuatro pasos: código nacional de seis cifras,
lecturas separadas de CIMA y BIFIMED, selección explícita de un grupo del
listado vasco y comprobación de documentación, alcance, renovación y
competencia. Se accede desde la portada, el menú, el catálogo y su consulta
por CN, sin sustituir el índice documental de P0. El resultado orientativo
por principio activo o código nunca selecciona automáticamente un grupo.

Solo se transmite a la consulta existente el CN público. Las marcas de
comprobación, el grupo y el ámbito/momento son opciones cerradas y permanecen
en memoria; cambiar el código, salir, recargar o reiniciar descarta la
comprobación. No se admiten datos identificativos o clínicos ni se crea un
expediente. La impresión es una lista genérica, no un informe del paciente.

Las lecturas incompletas, CN discordantes, suspensión/revocación, edición
caducada o con posible cambio, grupos sin notas, discrepancias conocidas y
alcance distinto del circuito ordinario no se convierten en decisiones.
Incluso con todas las marcas cotejadas, el resultado exige revisión profesional:
no acredita financiación de un caso, no autoriza ni deniega ni tramita el
visado. La financiación general y el extracto de resoluciones en BIFIMED no
sustituyen el cotejo de la resolución completa por indicación.

Fuentes de referencia: [RD 618/2007, art. 2](https://www.boe.es/buscar/act.php?id=BOE-A-2007-9692#a2),
[listado oficial vasco de medicamentos de visado](https://www.euskadi.eus/informacion/medicamentos-de-visado/web01-a2farma/es/),
[CIMA](https://cima.aemps.es/) y
[manual de BIFIMED](https://www.sanidad.gob.es/areas/farmacia/infoMedicamentos/buscador/docs/manualBuscadorMedicamentos.pdf#page=6).
Edición local del listado: 01/12/2026. La validación técnico-clínica y
lingüística con profesionales responsables sigue pendiente. Los escenarios
automatizados son sintéticos y comprueban navegación, controles y prudencia,
no decisiones clínicas.

### P2 · piloto de incapacidad temporal (segundo circuito)

Se amplía `#calc/it`, no se crea una calculadora paralela. El usuario puede
contar días naturales sin confirmar el régimen. La proyección de los hitos
365/545 y de las confirmaciones exige seleccionar proceso ordinario;
los días previos solo se suman tras confirmar que ya están reconocidos
en el mismo proceso. Cambiar la fecha de baja o el número de días previos
invalida esa confirmación. Los casos especiales y de observación, las fechas
anteriores a junio de 2023, las posibles modificaciones de las fuentes y
la revisión vencida quedan en modo de cómputo sin proyección normativa.

El contexto no identificable permite elegir seguimiento, alta/propuesta,
recaída o determinación de contingencia. El resultado distingue el día 365,
la posible prórroga, el máximo ordinario y la prolongación excepcional de
efectos. Explica competencia a contrastar, documentación, informes y tipos
de plazos; deriva a la consulta guiada ya existente para identificar el
acto específico. No calcula una fecha límite de impugnación por los días
de baja, ni determina altas, recaídas, reconocimiento o cuantías.

Fuentes contrastadas el 29/12/2026: [LGSS arts. 169, 170 y 174](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a169),
[RD 625/2014 arts. 2–5](https://www.boe.es/buscar/act.php?id=BOE-A-2014-7684#a2),
[RD 1430/2009 arts. 3–6](https://www.boe.es/buscar/act.php?id=BOE-A-2009-15442#a3) y
[RDL 31/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-21872).
Pruebas sintéticas de fechas límite, revisión de partes, cambio de año,
casos especiales, fechas históricas, días previos, régimen y cambio de fuente.
Las fechas y las elecciones se mantienen en memoria de la sesión, sin enviar
ningún dato de caso al servidor. Piloto pendiente de validación profesional.

### P2 · piloto de ortoprótesis (tercer circuito)

La ruta `#ortocircuito` se conecta al catálogo existente, desde las fichas del
tipo y el recorrido guiado. Permite buscar códigos de tipo actuales completos
o referencias anteriores literales, confrontar todos los tipos correspondientes
y seleccionar explícitamente un tipo y una fila vasca. Un grupo anterior (por
ejemplo 501-508) no implica equivalencia individual; se muestran referencias
literales y extremos, pero no se infieren códigos intermedios. El catálogo
conserva su buscador por producto, con etiquetas diferenciadas y bloqueo de
identificadores.

El circuito presenta por separado IMF SNS con/sin impuestos, aportación de
referencia, vida media y variantes vasca(s), con página de origen, importes,
visado, plazo y observaciones. Las discrepancias fiscales o entre tablas,
códigos de reparación locales, ausencia de fila, importes S/P, renovaciones
sin plazo único y revisión editorial vencida o posible cambio se muestran
como incidencias, no como decisiones de cobertura o financiación. Se verifica
el visado documentalmente, si procede, y se distinguen primera prescripción,
renovación, reparación y abono/reintegro, antes o después de dispensar.
Las cinco marcas de comprobación se mantienen en memoria y se reinician al
cambiar tipo, fila o contexto. No se piden datos de pacientes ni se tramita
una prestación. La impresión es una lista genérica con fuentes y pendientes,
no una resolución ni un cálculo económico.

Fuentes contrastadas: [RD 1030/2006, anexo VI](https://www.boe.es/buscar/act.php?id=BOE-A-2006-16212#anvi),
[Decreto 9/1997](https://www.euskadi.eus/contenidos/decreto/bopv199700689/es_def/index.shtml),
[Inspección Médica de Euskadi](https://www.euskadi.eus/informacion/inspeccion-medica/web01-a2inform/es/),
[Orden SCB/45/2019](https://www.boe.es/buscar/doc.php?id=BOE-A-2019-856),
[trámite 060860](https://www.euskadi.eus/web01-tramite/es/contenidos/ayuda_subvencion/financiacion_gastos_sanitarios/es_def/index.shtml).
Consulta del catálogo local: 18/12/2026. La revisión de aplicación de Oferta,
edición y validación técnica, clínica y lingüística profesional sigue pendiente.

### P2 · conciertos y derivaciones (cuarto circuito)

La ruta `#derivaciones` complementa el índice existente de conciertos, sus
fichas y las consultas de autorización/reintegro. Se elige modalidad de
atención, territorio de la Delegación, momento y origen documentado de la
derivación; para conciertos de Gipuzkoa se elige OSI y prestación. El contexto
es genérico y no se conserva ni se transmite. Diferencia orden de asistencia a
centro público, autorización previa excepcional de centro privado, protocolo
de concierto, reintegro, asistencia programada transfronteriza, transporte
sanitario y ayudas no sanitarias por desplazamiento.

El índice de conciertos de abril de 2023 es histórico y no confirma un
destino, contrato o exención de visado actual. Se muestran menciones literales
a la OSI cuando constan en ese extracto y su localizador, no una recomendación.
La modificación de logopedia de 26/02/2025 permanece pendiente de validar y
confirmar su vigencia; se conserva la referencia de continuidad de 35
sesiones, la excepción de disfonía y el límite de proceso como extractos
documentales, no como decisiones de elegibilidad o autorización. No se
extrapola la documentación de Gipuzkoa a otros territorios. No hay un enlace
público confirmado al original de las guías locales: se identifica ese límite
y se remite a la unidad competente. Las cinco marcas de comprobación y la
impresión son genéricas. Se mantienen avisos y abstenciones ante el supuesto
histórico o dudoso, y la validación profesional permanece pendiente.

Fuentes públicas generales contrastadas: [Inspección Médica](https://www.euskadi.eus/informacion/inspeccion-medica/web01-a2inform/es/),
[autorización 0608501](https://www.euskadi.eus/contenidos/autorizacion/autoriza_asistencia_cent_sanit/es_def/index.shtml),
[organizaciones de servicios de Gipuzkoa](https://www.osakidetza.euskadi.eus/cerca-organizaciones-de-servicios-de-gipuzkoa/webosk00-cercon/es/),
[Directriz 1/2026](https://www.euskadi.eus/contenidos/informacion/dac_inspeccion_medica/es_def/adjuntos/Directriz-1-2026.pdf).
Las pruebas sintéticas contrastan el enrutado documental, no su aplicación clínica.

A petición del usuario, el circuito de incapacidad temporal destaca los
**hitos de 365 y 545 días** en dos tarjetas con fecha, días restantes,
alcanzado en la fecha elegida o superado, y el cambio de procedimiento que
debe contrastarse. Si los días previos reconocidos ya consumieron el tramo
inicial, se identifica esa circunstancia sin inventar una fecha.
Se mantienen las abstenciones de régimen no confirmado, especial, histórico
o fuente pendiente; los hitos no son fechas de alta ni plazos de recurso.
El corte anterior a junio de 2023 es una restricción conservadora del piloto,
no la fecha jurídica de la reforma del art. 170 (17/05/2023). Se enlaza el
[RDL 2/2023, DT 4.ª y DF 10.ª](https://www.boe.es/buscar/act.php?id=BOE-A-2023-6967)
para contrastar la transición, incluidos procedimientos ya iniciados.

### P2 · Atención administrativa (quinto circuito)

La ruta `#atencion` es un escritorio de orientación general para consultas
telefónicas o en mostrador. Está disponible en el menú, desde fichas
relacionadas y como acceso prioritario de la vista Administración en P1
(sin modificar las preferencias personalizadas previas). Los 18 guiones
bilingües recogen consultas frecuentes: oficina, queja, copia de historia,
representación, personas fallecidas, rectificación, notificación, subsanación,
recurso, listas de espera, segunda opinión, derivaciones, reintegros, IT,
visados, ortoprótesis, copago y voluntades anticipadas.

Solo admite elecciones fijas. El territorio de la unidad, tipo de consulta y
situación de escalado orientan la respuesta; la identidad/legitimación solo
se marca si ha sido comprobada fuera, en el sistema oficial autorizado. No
se consultan ni registran expedientes, ni se facilitan datos de terceros.
Ante dudas de privacidad, fuente modificada o revisión vencida, se abstiene
del fondo y remite a la unidad responsable. Si se desconoce el acto y su
notificación, no fija el vencimiento. Ante emergencia sanitaria, prioriza el
112 y oculta los formularios administrativos. Las cuatro comprobaciones
genéricas se reinician al cambiar de contexto, no se almacenan y permiten
imprimir una ficha genérica o copiar un guion orientativo, sin datos de caso.

Enlaces al procedimiento y a la versión vigente del formulario en su fuente
oficial, no copias que puedan quedar obsoletas. Por ejemplo:
[SAPU](https://sede.euskadi.eus/informacion/servicio-de-atencion-al-paciente-y-usuario-departamento-salud/web01-a2inform/es/),
[Ley 39/2015](https://www.boe.es/buscar/act.php?id=BOE-A-2015-10565),
[autorización 0608501](https://www.euskadi.eus/web01-tramite/es/contenidos/autorizacion/autoriza_asistencia_cent_sanit/es_def/index.shtml),
[reintegro 060860](https://www.euskadi.eus/web01-tramite/es/contenidos/ayuda_subvencion/financiacion_gastos_sanitarios/es_def/index.shtml),
[INSS · formularios de IT](https://www.seg-social.es/wps/portal/wss/internet/Pensionistas/Servicios/34887/40968/41028/desc41028?changeLanguage=es),
[voluntades anticipadas](https://www.euskadi.eus/informacion/voluntades-anticipadas-va/web01-a2inform/es/),
[copago](https://www.euskadi.eus/informacion/ayudas-para-la-adherencia-al-tratamiento-copago/web01-a2inform/es/)
y [SOS Deiak](https://www.euskadi.eus/sos-deiak-112/web01-a2larri/es/).
La convocatoria de copago 2026 se identifica como cerrada, no como solicitud
nueva. Se preserva la fecha de consulta y revisión editorial de cada ficha;
la validación técnico-clínica, jurídica, lingüística y por personal competente
de los cinco pilotos P2 sigue pendiente. Los guiones no sustituyen decisiones
profesionales ni la normativa o expediente oficiales.

### P3 · Novedades documentales y directorio de Osakidetza (29/12/2026)

- **Novedades**: separa publicaciones contrastadas (RDL 31/2026, calendarios BOPV 2026–2027 y cierre del copago 2026) de las alertas de metadatos de fuentes. La alerta no equivale a modificación normativa confirmada ni a validación profesional. El historial local conserva señales públicas, fechas, y los nombres de las ediciones; no conserva el texto de los artículos.
- **Comparación de artículos**: selecciona referencias exactas de las fichas y compara dos redacciones oficiales del BOE, con publicación, vigencia indicada, párrafos añadidos/retirados, aviso de extracto parcial y relación con las fichas. No interpreta automáticamente transitorias ni modifica fichas. La API pública existente devolvió cinco redacciones del art. 169 LGSS el 29/12/2026; se comprobaron también los metadatos de LGSS y listados de visado.
- **Directorio Osakidetza**: 528 registros del [conjunto de datos oficial](https://opendata.euskadi.eus/catalogo/-/centros-de-salud-publicos-en-euskadi/), edición 27/12/2026 (107 Álava, 273 Bizkaia, 148 Gipuzkoa). Fuente: Departamento de Salud / Gobierno Vasco, Open Data Euskadi. Se añade el [directorio SAPU](https://www.osakidetza.euskadi.eus/servicio-de-atencion-al-paciente-y-usuario/webosk00-cercon/es/), 23 contactos, y 22 registros de servicios/programas de [Osakidetza](https://www.osakidetza.euskadi.eus/contacta-con-osakidetza/webosk00-oskcon/es/) con fuentes por registro. Se distingue el teléfono de cita, el consejo sanitario, las unidades de atención al paciente y las emergencias vitales. No se asigna un teléfono local cuando no consta; no se infieren correos erróneos. Corrección del teléfono malformado de Abadiño-Matiena y algunos hospitales con fuente individual explícita. Los contactos son públicos e institucionales, no datos de pacientes ni teléfonos privados. Se conserva el nombre oficial del centro; interfaz y categorías ES/EU. Los filtros se mantienen en memoria y la búsqueda por teléfono exige coincidencia exacta para exceptuar el filtro de privacidad.
- **Actualizar**: descargar el JSON enlazado desde la ficha oficial (sin sustituir silenciosamente la fecha) y ejecutar `python3 scripts/import-osakidetza.py centros-salud.json --edition AAAA-MM-DD --checked AAAA-MM-DD`. La importación guarda SHA-256, fecha, origen y recuento; revisar duplicados, contactos suplementarios y datos omitidos antes de publicar. No hay actualización automática ni promesa de vigencia en tiempo real.
- Las fichas y flujos siguen en piloto pendiente de revisión profesional. Los casos de práctica y la acogida forman parte del siguiente incremento P3.

### P3 · Acogida profesional, glosario y evaluación sintética (29/12/2026)

- Acceso desde el escritorio y menú de recursos, sin alta, obligatoriedad ni permisos asociados al perfil. Cinco recorridos por función (general, medicina, enfermería, técnicos, administración), cada uno con cuatro pasos, motivo y acceso a los circuitos ya implantados.
- 16 casos inventados de IT (365 y 545 días, propuesta de alta), visado, ortoprótesis, derivación, notificación, plazos, SAPU, representación, espera, copago y fuentes discrepantes. Una decisión de circuito, tres opciones, posibilidad de saltar, explicación y enlaces documentales exactos. La información insuficiente conduce a detenerse y contrastar, no a conceder o denegar automáticamente.
- Glosario de 30 entradas bilingües con definición y referencia. Control estructural de las 156 fichas ES/EU, comprobación de recuperación de las 312 preguntas exactas y pruebas de consultas funcionales en euskera (incluidas «ortoprotesia berritzea» y PEAZ). Se mantiene la indicación explícita de revisión lingüística profesional pendiente; ello no acredita traducción jurídica ni validación clínica.
- Evaluación voluntaria local: aciertos de circuito, omisiones, elecciones potencialmente inseguras y detenciones adecuadas ante información insuficiente. Al activar la medición se añaden apertura del panel de documentación antes de responder y mediana de tiempo aproximado. Descarga opcional del resumen agregado de sesión completa, sin identificadores, fechas, respuestas individuales ni datos clínicos. No hay telemetría ni almacenamiento persistente del ejercicio; salir del apartado o recargar borra la sesión. No es una evaluación de desempeño real ni evidencia causal de errores evitados.
- Siguiente etapa: cotejo editorial/profesional y lingüístico de material piloto, pruebas voluntarias en puesto con supuestos sintéticos y evaluación comparativa agregada, antes de plantear adopción institucional.

### Revisión final de producción · 29/12/2026

- Se comprobó el despliegue P3 `6b7f0b9469fdddb85d5f916a939e088585e08a35` y la coincidencia exacta de sus 75 archivos web públicos con el commit. El piloto no se considera validación profesional.
- Ajuste del directorio: se añaden los 15 nombres vascos de centros de Gasteiz como alias de búsqueda ligados a sus identificadores públicos (no traducciones oficiales certificadas). Aranbizkarra 1 y 2 no se confunden por dígitos de direcciones o teléfonos; Alde Zaharra sigue mostrando las ciudades correspondientes, afinable por municipio. Se mantienen centros, PAC y servicios separados, los números exactos y el filtro de privacidad.
- BIFIMED: el 29/12/2026 el contraste real del CN público 694840 indicó nomenclátor ENERO 2027. La edición no se interpreta como financiación vigente. Se distingue mes de consulta, posterior, anterior o no interpretable; se avisa en ambos puntos de consulta y se conserva la incidencia en el resumen e impresión del circuito hasta disponer de una edición del mismo mes. Aun coincidiendo el mes, sigue siendo necesario comprobar efectos, indicación y fuente.
- El control de fechas de las pruebas se fija a la edición de la fixture; se comprueba explícitamente el cierre ante el 01/01/2027. La aplicación conserva su reloj real. Se refuerza CSP como cabecera HTTP equivalente a la meta existente, añadiendo `frame-ancestors 'self'`; la verificación de la cabecera real requiere desplegar el candidato.
