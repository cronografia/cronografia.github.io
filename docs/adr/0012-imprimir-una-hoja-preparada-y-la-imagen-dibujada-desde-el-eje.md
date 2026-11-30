# 12. Imprimir una hoja preparada, y la imagen dibujada desde el eje

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Faltaba sacar la línea de tiempo en PDF y como imagen (PNG). Juanjo aprobó el
30-11-2026 el PDF con «Imprimir» del navegador y una hoja preparada, y la imagen
dibujada a partir del eje que se ve.

## Decisión

- **PDF:** al imprimir (desde el menú, con Ctrl+P o con «Guardar como PDF» del
  navegador), el visor sustituye la pantalla por una hoja preparada para papel:
  título, descripción, datos, temas, los hechos agrupados por eras (fecha, título,
  texto, imagen a la derecha y fuentes con su dirección legible) y, al final, los
  créditos de las imágenes y «Hecha con Cronografía · cronografia.github.io». Se
  prepara en el evento `beforeprint`, así que funciona en el editor, en los
  enlaces y en el paquete abierto desde el disco.
- **PNG:** el visor monta un eje aparte, fuera de la vista, de 1600 px con la
  misma zona que se está viendo, y lo copia a un lienzo al doble de resolución
  leyendo dónde ha quedado cada pieza (eras, escala, temas, periodos, tarjetas y
  miniaturas). Se reparte el mismo cálculo que la pantalla, sin una segunda
  disposición. Lleva arriba el título y la descripción, y abajo la zona y
  «Hecha con Cronografía · cronografia.github.io». Se descarga y se puede copiar.
- En la página del visor (enlaces y paquete), un botón «Guardar o imprimir»
  reúne las dos; en el editor van en «Compartir».

## Alternativas descartadas

- **Librerías que fotografían el HTML (html2canvas, html-to-image)**: 100-200 KB
  más en cada paquete y fallos conocidos con imágenes y fuentes; el eje es
  sencillo de dibujar a partir de lo que ya está calculado.
- **Generar el PDF con una librería (jsPDF)**: peor tipografía que la del
  navegador y más peso; imprimir ya da PDF en todos los sistemas.

## Riesgos y limitaciones

- Abierto desde el disco, Chromium y WebKit consideran las fotos de otro origen y
  no dejan pasarlas al lienzo: la imagen sale sin fotos y se avisa. Firefox sí las
  incluye. En la web y en los enlaces salen siempre.

## Validación

30-11-2026: PNG del ejemplo (1600 × 1036 px a doble resolución, unos 650 KB) en
Chromium, Firefox y WebKit; desde el disco, sin fotos y con aviso en Chromium y
WebKit, con fotos en Firefox. PDF en A4 desde Chromium: 8 páginas, sin hechos
partidos entre páginas.
