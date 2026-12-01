# 13. La aplicación habla el idioma de quien la usa

Fecha: 2026-12-01 · Estado: aceptado

## Contexto

Las aplicaciones de Juanjo salen en castellano, catalán, gallego, euskera e
inglés. El visor ya hablaba el idioma del contenido (ADR 4); faltaban el editor,
la portada, la página de los enlaces y las instrucciones para la IA.

## Decisión

- Los textos de la aplicación están en `app/textos/<idioma>.js`, con las mismas
  claves que `es.js`, el original. Lo que falte en un idioma sale en castellano.
- El idioma de la aplicación es el elegido en el selector de la portada (se
  recuerda en el navegador) o, si no, el del sistema.
- Una línea nueva toma como idioma de su contenido el de la aplicación; se puede
  cambiar en «Datos».
- Las instrucciones para la IA están en `/ia/` (castellano) y en `/ia/ca/`,
  `/ia/gl/`, `/ia/eu/` e `/ia/en/`. La frase que copia «Hacer con IA» apunta a la
  del idioma de la aplicación. Las claves del formato (`TÍTULO:`, `HECHO:`…) son
  las mismas en todos los idiomas, porque son lo que lee el programa.
- Todo lo que se escribía suelto en el código (avisos del importador, de Commons,
  del paquete, de la página de los enlaces) pasó a los archivos de textos.

## Consecuencias

- Al añadir un texto a la interfaz, se añade su clave en los cinco archivos a la
  vez.
- La traducción la hizo un agente traductor (Opus 5.5) el 01-12-2026, con las
  normas de cada lengua (IEC, RAG, Euskaltzaindia); sus dudas quedaron
  resueltas así: meses en inglés con mayúscula, «4.º de ESO» en inglés como
  «for 15–16-year-olds», y en euskera, fechas y números con el orden propio de la
  lengua («3. gaia»).
