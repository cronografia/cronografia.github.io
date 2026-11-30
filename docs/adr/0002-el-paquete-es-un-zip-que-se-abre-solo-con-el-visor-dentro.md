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

`ejemplos/ideas-evolutivas/index.html` abierto con `file://`: pendiente de
comprobar en Chrome y Firefox en el paso 3, al generar el primer zip. Por ahora
probado solo servido por HTTP (Chromium, Firefox y WebKit).
