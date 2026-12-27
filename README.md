# Analyticum

[Lector latino y griego](https://archaiosmagister.github.io/Analyticum/) con el [motor escolar de LexiconClassicum](https://github.com/ArchaiosMagister/LexiconClassicum). Uso docente no comercial.

Interfaz inspirada en los lectores [latino](https://genuensis.github.io/lector-latino/) y [griego](https://genuensis.github.io/lector-griego/) de Genuensis. Ejemplos clásicos de César y Homero según esos lectores. Gentium Plus (SIL OFL), PDF.js (Apache 2.0) y JSZip (MIT). El adaptador cliente.mjs procede de LexiconClassicum.

Los documentos se procesan en el navegador. El vocabulario y las preferencias se conservan en este dispositivo. Los textos abiertos duran hasta recargar la página. Los PDF requieren una capa de texto y los documentos se muestran como texto continuo, sin imágenes ni maquetación original.

## Pruebas

Con Python, Playwright y Chromium instalado, ejecutar desde la raíz `python tests/check.py`. Se puede indicar la ruta del ejecutable con CHROMIUM. La variable LOCAL=1 sustituye únicamente la web de Analyticum por los ficheros locales. El cliente necesita /LexiconClassicum/ en el mismo origen.

El ensayo importa cada fragmento en la web de Genuensis y consulta su worker con la frase y posición en latín, y por palabra en griego. En Analyticum pega el texto y abre cada ficha. Se compara el primer lema con una clave manual, conservando las repeticiones e igualando mayúsculas, i/j, u/v y a/ab. Las columnas indican palabras, primeros aciertos de Analyticum y Genuensis, y aciertos entre las alternativas de ambos en ese orden. No se evalúan traducciones ni desambiguación morfológica completa.

## Resultado de la comparación

Doce fragmentos y 88 palabras, seis pasajes por lengua. El archivo [tests/check.py](tests/check.py) contiene los textos, lemas de referencia y procedimiento. Se consultó el motor público antes y después de [esta actualización](https://github.com/ArchaiosMagister/LexiconClassicum/commit/ad17081e208fb809f4c9f1890e62cde11f9203eb).

| Primer lema | Antes | Después | Genuensis |
|---|---:|---:|---:|
| Latín | 35/41 | 40/41 | 38/41 |
| Griego | 46/47 | 47/47 | 47/47 |
| Total | 81/88 | 87/88 | 85/88 |

Entre todas las alternativas se encontraron 88 de 88 lemas en Analyticum y 87 en Genuensis. En Horacio, ambos priorizan *parvus* para *minimum*. La clave usa el adverbio *minimum*. Para Catulo se ha elegido el lema defectivo *odi*, que Collatinus indexa bajo *odio*. Estas convenciones afectan a las cifras. Las mejoras se ajustaron tras ver los errores de estos textos. Esta muestra pequeña sirve para probar regresiones y no estima el rendimiento en textos inéditos.

Para comprobar importaciones y cambio de idioma, ejecutar `python tests/files.py` con python-docx y reportlab además de Playwright.

## Biblioteca y lecturas agrupadas

El botón de libro abre los catálogos de Genuensis. Incluye las [347 entradas latinas de 54 autores](https://github.com/genuensis/lector-latino/blob/6e3a05c55dfd0514d1bd507a246172f103b49e92/biblioteca.json) y las [772 griegas de 91 autores](https://github.com/genuensis/lector-griego/blob/e3ca505b0e028af68a800673f5dc4565b0b05104/biblioteca.json). La búsqueda incluye autor, título español y título original. Los doce fragmentos anteriores siguen en «Fragmentos de ejemplo».

Los textos se descargan bajo demanda desde [PerseusDL, colección latina](https://github.com/PerseusDL/canonical-latinLit) y [colección griega](https://github.com/PerseusDL/canonical-greekLit), de Tufts University. Se conservan las versiones, créditos y rutas del catálogo. La edición y sus condiciones se pueden consultar en el enlace XML de cada obra. El lector extrae el cuerpo del texto sin el aparato crítico, normaliza espacios y lo divide en partes navegables. Las obras abiertas se guardan en la caché del navegador cuando está disponible. Las entradas incluyen fragmentos y ediciones distintas según Perseus. Para probar ambos catálogos, ejecutar `python tests/catalog.py`.

En Ajustes se elige entre claro, oscuro y OLED con fondo negro puro. Las fichas agrupan casos si comparten los mismos géneros, número y demás rasgos. Al desplegar «Ver las lecturas» se recuperan los análisis individuales.

Para medir cobertura, `python tests/coverage.py` consulta las 382 palabras latinas y las 278 griegas, incluidas las repeticiones. Muestra las formas sin entrada y las que carecen de líneas de análisis. El ensayo inicial dejó sin analizar *adspirate* de Ovidio. Se incorporó la consulta de la grafía *aspirate* en LexiconClassicum. La revisión manual también detectó el plural elidido *ἄλγε᾽* de la Ilíada. Tener análisis no garantiza que sea el correcto en contexto.

Con `node --test tests/readings.test.mjs` se comprueba la agrupación y con `python tests/reader.py` se prueban la biblioteca, el tema OLED y las fichas de *institutis* y *oppidum*.

## Sugerencias y ligaduras

La ficha subraya el lema y destaca los rasgos elegidos dentro de cada línea. «Lectura sugerida» incluye las reglas contextuales y las estimaciones del motor. «Estimación orientativa» identifica una propuesta de caso del perfil menos conservador para el mismo lema. Cuando solo se distingue el lema, la ficha lo indica. La primera opción léxica se distingue de una decisión contextual. No se asignan porcentajes ficticios.

El lector presenta *æ* y *œ* en el texto latino y en los enunciados de las fichas. Se conservan las posiciones originales. Las excepciones de hiato son heurísticas, y una diéresis explícita evita la unión.

## Ensayo de cobertura ampliado

Ejecutar `python tests/perseus.py` con Playwright, Chromium y curl. Se descargan los conjuntos públicos de [UD Latin Perseus](https://github.com/UniversalDependencies/UD_Latin-Perseus) y [UD Ancient Greek Perseus](https://github.com/UniversalDependencies/UD_Ancient_Greek-Perseus). Se estudian las primeras 350 palabras alfabéticas por documento de las particiones indicadas, con repeticiones. Las columnas muestran la partición, el documento, el total, las apariciones sin lectura, las coincidencias de lema entre todas las lecturas y los casos sin lectura. La tokenización es la del corpus. Los criterios de lematización difieren, especialmente en compuestos griegos.

La medición inicial dejó 19 apariciones sin lectura de 3.500. Se usaron los fallos para ampliar el motor, por lo que repetir el ensayo mide la cobertura sobre la muestra de ajuste. No equivale a acertar el análisis contextual ni constituye una evaluación independiente.

Con `OFFSET=350 python tests/perseus.py` se evalúa el bloque siguiente de cada documento, sin solapamiento con la muestra de ajuste.

El botón Actualizar comprueba la conexión con la web y el motor antes de recargar. Conserva temporalmente ambos textos y la pestaña en el almacenamiento de sesión, y retira esa copia al restaurar la lectura. Si no hay espacio, cancela la recarga. Una recarga ordinaria del navegador no guarda los documentos. La instalación desde el navegador usa el icono de Analyticum y requiere conexión para consultar LexiconClassicum.
