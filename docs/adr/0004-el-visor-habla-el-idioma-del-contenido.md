# 4. El visor habla el idioma del contenido

Fecha: 2026-11-30 · Estado: propuesto

## Contexto

Una línea de tiempo está escrita en una lengua y quien la lee puede tener el
navegador en otra. El visor muestra botones y, sobre todo, fechas («24 de
noviembre de 1859», «350 a. C.»), que forman parte del contenido.

## Decisión

El visor usa el idioma del campo `idioma` de los datos para sus botones y para
las fechas, de modo que todo lo que se ve vaya en la misma lengua. Lo decidió el
agente al programar el visor; queda como propuesta hasta que Juanjo lo vea.

## Alternativas descartadas

- **Idioma del navegador para los botones**: mezcla lenguas en una misma
  pantalla (botones en inglés con fechas y texto en catalán).

## Consecuencias

- En la aplicación (el editor), el idioma de la interfaz sí será el del usuario,
  elegido a partir del sistema; el del visor lo marca el contenido.
