# 1. Sin servidor: la línea de tiempo viaja en el enlace o en un paquete

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Las herramientas de líneas de tiempo gratuitas o libres que se revisaron el
30-11-2026 (TimelineJS y su nuevo editor TimelineNG, Tiki-Toki, Preceden,
Timetoast, Sutori, Time.Graphics, Markwhen, OpenChronology, Timeline
Storyteller, H5P Timeline) piden cuenta, Google Sheets, un servidor propio o
están solo en inglés. Ninguna es a la vez libre, en línea, sin cuenta y en las
lenguas cooficiales.

## Decisión

Cronografía es una página estática (GitHub Pages) sin servidor propio ni
cuentas. Una línea de tiempo se comparte de dos formas: un enlace con los datos
dentro (sin imágenes propias) o un paquete zip con todo
([ADR 2](0002-el-paquete-es-un-zip-que-se-abre-solo-con-el-visor-dentro.md)).
Mientras se trabaja, se guarda en el navegador de quien la edita. No se recoge
ningún dato de quien la lee.

## Alternativas descartadas

- **Servidor con cuentas**: coste recurrente, datos personales y dependencia de
  que siga funcionando.
- **Google Sheets como almacén** (el modelo de TimelineJS): exige cuenta de
  Google y publicar la hoja en la web.

## Consecuencias

- Un enlace con muchas imágenes propias no es posible: para eso está el paquete.
- Nada que mantener en marcha ni que pagar.
