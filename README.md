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
