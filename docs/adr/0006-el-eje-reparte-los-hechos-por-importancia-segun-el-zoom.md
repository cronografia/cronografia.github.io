# 6. El eje reparte los hechos por importancia según el zoom

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Al alejar el zoom, los hechos no caben. Histropedia oculta los menos importantes
y deja una marca donde hay más; TimelineJS los apila en filas.

## Decisión

- Cada carril tiene tantas filas como caben en su alto (en vertical, columnas).
  Se colocan primero los de mayor `importancia`; lo que no cabe queda oculto y se
  marca con un punto que acerca al pulsarlo.
- El reparto depende solo del zoom, no del desplazamiento ni del hecho abierto,
  para que nada salte al arrastrar ni al pulsar un hecho. Hasta la 1.7.0 el hecho
  abierto se colocaba el primero y subía a la primera fila (07-12-2026; Juanjo:
  «es un poco desconcertante porque cambia la linea de tiempo»).
- El hecho abierto se ve siempre: si estaba oculto, entra en la fila donde tapa
  menos hechos, y solo esos pasan a ser un punto mientras está abierto.
- Si los carriles no caben por separado, se juntan en un solo grupo y aparece
  una leyenda de colores encima.
- En pantallas estrechas y verticales (móvil), el eje pasa a vertical.

## Consecuencias

- Al cambiar el zoom, una tarjeta puede cambiar de fila.
- El coste crece con el número de hechos por fila (comparación lineal);
  suficiente para cientos de hechos. Pendiente de medir con miles.

## Validación

Capturas con 36 hechos en Chromium, Firefox y WebKit, escritorio y móvil, temas
claro y oscuro (30-11-2026), sin errores de JavaScript ni desbordamientos.
