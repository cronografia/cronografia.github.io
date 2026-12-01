# 14. La aplicación funciona sin conexión, con un service worker

Fecha: 2026-12-01 · Estado: aceptado

## Contexto

La propuesta prometía que Cronografía se pudiera instalar y usar sin internet,
como corresponde a una herramienta sin servidor (ADR 1).

## Decisión

- `manifest.webmanifest` con nombre, iconos (también «maskable») y colores, para
  instalarla como aplicación.
- `sw.js` guarda la aplicación entera, las instrucciones de `/ia` en los cinco
  idiomas, la página de los enlaces y el ejemplo con sus imágenes. Para lo propio,
  primero pide a la red (así siempre llega la última versión) y, sin conexión,
  sirve lo guardado. Lo de otros sitios (Wikimedia Commons) no lo toca.
- `sw.js` no se edita a mano: lo genera `herramientas/actualizar-sw.mjs` con la
  lista de archivos y un nombre de caché que es la huella de su contenido, así
  que cambia solo con cada versión. Las pruebas (`npm run comprobar`) fallan si no
  está al día.

## Alternativas descartadas

- **Primero lo guardado y después la red**: más rápido, pero la persona vería
  la versión anterior hasta recargar dos veces.
- **Una librería (Workbox)**: añade peso y una herramienta de compilación para
  una lista de unos 60 archivos.

## Riesgos y limitaciones

- Sin conexión no se pueden buscar imágenes en Commons ni crear con IA; lo demás
  funciona.
