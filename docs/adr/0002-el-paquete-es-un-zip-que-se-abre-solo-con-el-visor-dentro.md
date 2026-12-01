# 2. El paquete es un zip que se abre solo, con el visor dentro

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Juanjo pidió un formato zip que guarde las imágenes y todo lo necesario y que,
como el de eXeLearning, se pueda ver en un navegador al descomprimirlo. También
eligió que la extensión sea `.zip` normal, para que el doble clic funcione en
cualquier sistema.

## Decisión

- El paquete es un `.zip` con `index.html`, `visor.js`, `visor.css`, `datos.js`
  y la carpeta `media/`. La aplicación lo reconoce por `"formato": "cronografia"`
  dentro de `datos.js`.
- Los datos van en `datos.js` (`window.CRONOGRAFIA = {…}`) y no en un `.json`,
  porque desde `file://` Chrome bloquea la lectura de archivos sueltos con
  `fetch`, pero carga scripts con `<script src>`.
- El visor es un **script clásico**, sin módulos ni dependencias: Chrome tampoco
  carga módulos ES desde `file://`.
- Cada paquete lleva su propio visor, así que lo publicado no se rompe al
  cambiar la aplicación.

- **Quién lo hace (01-12-2026):** el paquete lo crea el propio visor
  (`crearPaquete`, con su plantilla y su escritor de zip, que viene de
  EdiMarkdown), así que se puede guardar en el disco desde cualquier página que
  enseña una línea y esté en una web (el ejemplo, un enlace, un paquete publicado);
  el editor usa la misma función con las imágenes guardadas en el navegador. Desde
  una página de enlace, las imágenes de otras webs (Commons) se descargan y van
  dentro, para que el paquete funcione sin internet. Abierto desde el disco no se
  ofrece: el navegador no deja leer los archivos, y además ya se tienen.
- **Imágenes de otras webs (01-12-2026, a petición de Juanjo):** al guardar, tanto
  el visor como el editor intentan descargarlas, reducirlas y meterlas en el zip.
  Si esa web no deja que otras lean sus imágenes (CORS) o no contesta en 10
  segundos, se quedan con su dirección y el aviso dice cuántas son. Comprobado con
  una de upload.wikimedia.org (entra) y otra de debian.org (se queda fuera); una de
  gnu.org que no contestaba dejaba antes el guardado esperando indefinidamente.

## Alternativas descartadas

- **Extensión propia (`.linea`)**: obliga a renombrar el archivo para
  descomprimirlo, que es la pega del `.elpx` de eXeLearning.
- **Página HTML única con las imágenes en base64**: deja de hacer falta, porque
  el paquete ya se ve solo, y pesaría un tercio más.

## Consecuencias

- Un paquete antiguo no recibe las mejoras del visor hasta que se abre y se
  guarda de nuevo en la aplicación.
- En el móvil, abrir una carpeta descomprimida es incómodo: ahí se usa el enlace
  o el Visor Web-ZIP.

## Evidencia

- Bloqueo de módulos y de `fetch` desde `file://` en Chromium: comportamiento
  documentado del origen `null` de los archivos locales.

## Validación

30-11-2026: un paquete generado por la aplicación (36 hechos, 19 imágenes),
descomprimido y abierto con `file://`, se ve completo en Chromium, Firefox y
WebKit, en escritorio y móvil, sin errores.
