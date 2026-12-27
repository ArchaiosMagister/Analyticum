# Analyticum

[Lector latino y griego](https://archaiosmagister.github.io/Analyticum/) con el [motor escolar de LexiconClassicum](https://github.com/ArchaiosMagister/LexiconClassicum). Uso docente no comercial.

Interfaz inspirada en los lectores [latino](https://genuensis.github.io/lector-latino/) y [griego](https://genuensis.github.io/lector-griego/) de Genuensis. Ejemplos clásicos de César y Homero según esos lectores. Gentium Plus (SIL OFL), PDF.js (Apache 2.0) y JSZip (MIT). El adaptador cliente.mjs procede de LexiconClassicum.

Los documentos se procesan en el navegador. El vocabulario y las preferencias se conservan en este dispositivo. Los textos abiertos duran hasta recargar la página. Los PDF requieren una capa de texto y los documentos se muestran como texto continuo, sin imágenes ni maquetación original.

## Pruebas

Con Python, Playwright y Chromium instalado, ejecutar desde la raíz `python tests/check.py`. Se puede indicar la ruta del ejecutable con CHROMIUM. La variable LOCAL=1 sustituye únicamente la web de Analyticum por los ficheros locales. El cliente necesita /LexiconClassicum/ en el mismo origen.

El ensayo importa cada fragmento en la web de Genuensis y consulta su worker con la frase y posición en latín, y por palabra en griego. En Analyticum pega el texto y abre cada ficha. Se compara el primer lema con una clave manual, conservando las repeticiones e igualando mayúsculas, i/j, u/v y a/ab. Las columnas indican palabras, primeros aciertos de Analyticum y Genuensis, y aciertos entre las alternativas de ambos en ese orden. No se evalúan traducciones ni desambiguación morfológica completa.
