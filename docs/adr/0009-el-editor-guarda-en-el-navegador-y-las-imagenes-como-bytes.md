# 9. El editor guarda en el navegador, y las imágenes como bytes

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Sin servidor ni cuentas (ADR 1), lo que se edita tiene que quedarse en el
equipo de quien edita, también las imágenes que sube.

## Decisión

- Las líneas y sus imágenes se guardan en IndexedDB (`app/almacen.js`), en dos
  almacenes: `lineas` y `medios`. Se guarda solo, medio segundo después de cada
  cambio.
- Las imágenes se guardan como `ArrayBuffer` con su tipo, no como `Blob`.
- Al subirlas se reducen a 1600 px de lado como mucho, en WebP (o JPEG si el
  navegador no sabe hacer WebP), con calidad 0,82, y se dice el peso final.
- Cada línea recuerda en `localStorage` la pestaña, el hecho abierto y la zona
  de la vista previa, para seguir en el mismo sitio al recargar.
- Deshacer y rehacer guardan hasta 200 pasos; lo que se escribe seguido en un
  mismo campo cuenta como un solo paso.

## Evidencia

Safari en ventana privada (y el WebKit de Playwright, que trabaja igual)
rechaza guardar un `Blob` en IndexedDB: la transacción se aborta sin error
legible. Comprobado el 30-11-2026 al copiar el ejemplo; con `ArrayBuffer`
funciona en Chromium, Firefox y WebKit.

## Riesgos y limitaciones

- Lo guardado vive en ese navegador: si se borran los datos del sitio, se
  pierde. Por eso el paquete (paso 3) será también la copia de seguridad.
