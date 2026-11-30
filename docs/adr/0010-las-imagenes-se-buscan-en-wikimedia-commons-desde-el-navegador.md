# 10. Las imágenes se buscan en Wikimedia Commons desde el navegador

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Las IA inventan direcciones de imágenes que no existen o que no se pueden
reutilizar. Hacen falta imágenes con licencia libre, autoría y procedencia, sin
servidor propio (ADR 1).

## Decisión

- La IA no da direcciones: escribe en `IMAGEN` qué buscar, en inglés. La
  aplicación busca en la API de Wikimedia Commons (`origin=*`, sin clave), toma
  la primera imagen con licencia libre (dominio público, CC0, CC BY, CC BY-SA),
  la descarga a 1280 px, la reduce (ADR 9) y la guarda dentro de la línea con su
  autoría, su licencia y la página original.
- En el editor, cada hecho tiene «Buscar en Wikimedia Commons», con nueve
  miniaturas para elegir. Si una búsqueda no da nada, se repite solo con las
  palabras con contenido.
- Lo pendiente se recuerda en `localStorage`: si se recarga, sigue donde iba.
  Hay un botón para detenerlo.
- Solo se manda a Wikimedia el término de búsqueda, y solo cuando la persona
  busca o importa lo que le ha dado una IA.

## Evidencia

- Wikimedia solo sirve miniaturas en anchos estándar: 250, 330 y 1280 px
  responden 200; 320 y 1200 px responden 400 (comprobado el 30-11-2026).
- La API responde con CORS a `origin=*`, y `upload.wikimedia.org` deja
  descargar las imágenes desde el navegador: probado en Chromium, Firefox y
  WebKit.

## Riesgos y limitaciones

- Ante muchas peticiones seguidas, Wikimedia responde 429; se espera y se
  reintenta, con una pausa de 250 ms entre imágenes.
- La primera imagen no siempre es la mejor: la persona puede cambiarla.
