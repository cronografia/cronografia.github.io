# 10. Las imágenes se buscan en Wikimedia Commons desde el navegador

Fecha: 2026-11-30 · Estado: aceptado · Revisado: 2026-12-01

## Contexto

Las IA inventan direcciones de imágenes que no existen o que no se pueden
reutilizar. Hacen falta imágenes con licencia libre, autoría y procedencia, sin
servidor propio (ADR 1).

## Decisión

- La IA no da direcciones. En `IMAGEN` escribe el nombre exacto de un archivo
  de Commons, si ha podido comprobar que existe, o qué buscar, en inglés. Con el
  nombre exacto todo el mundo ve la misma imagen; con una búsqueda, la primera
  que dé Commons, que puede cambiar con el tiempo. `/ia` le pide imagen en la
  mayoría de los hechos, no solo «cuando aporte algo». La
  aplicación busca en la API de Wikimedia Commons (`origin=*`, sin clave), toma
  la primera imagen con licencia libre (dominio público, CC0, CC BY, CC BY-SA),
  la descarga a 1280 px, la reduce (ADR 9) y la guarda dentro de la línea con su
  autoría, su licencia y la página original.
- En el editor, cada hecho tiene «Buscar en Wikimedia Commons», con nueve
  miniaturas para elegir. Si una búsqueda no da nada, se repite solo con las
  palabras con contenido.
- Lo pendiente se recuerda en `localStorage`: si se recarga, sigue donde iba.
  Hay un botón para detenerlo.
- **El enlace que crea una IA** (`ver/#d=` con su texto) también busca las
  imágenes, en `ver/ver.js`, de tres en tres, y las pone todas de una vez con
  `actualizar`, para que la línea no se redibuje con cada una. Van con su
  dirección pública (`Special:FilePath`), como en los enlaces que crea la
  aplicación (ADR 11). Lo encontrado sale de lo pendiente, y «Editar una copia» no
  lo vuelve a buscar. Antes del 01-12-2026 este enlace se veía sin imágenes hasta
  pasarlo al editor; Juanjo quiere que toda línea hecha con IA las lleve.
- La búsqueda no está en el visor (`visor/visor.js`), que va dentro de cada
  paquete y no llama a servicios de fuera, sino en la página de los enlaces.
- Solo se manda a Wikimedia el término de búsqueda, y solo cuando la persona
  busca, importa lo que le ha dado una IA o abre el enlace que creó una IA. Quien
  abre un enlace ya se conecta a Wikimedia para cargar las imágenes: lo nuevo es
  solo el término.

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

## Validación

01-12-2026: prueba automática con Commons simulado (un nombre exacto y una
búsqueda) en Chromium, Firefox, WebKit y móvil. Contra Commons de verdad, un
enlace de 43 hechos con 19 nombres exactos se abre con las 19 imágenes, en
Chromium y Firefox, en menos de un segundo.
