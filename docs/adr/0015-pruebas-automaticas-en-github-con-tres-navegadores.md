# 15. Pruebas automáticas en GitHub con tres navegadores

Fecha: 2026-12-01 · Estado: aceptado

## Contexto

Hasta la versión 1.0.0 las pruebas se pasaban a mano en cada paso. Juanjo quiere
pruebas que se pasen solas en GitHub con cada cambio.

## Decisión

- `npm test`: pruebas sin navegador (`node:test`) de las fechas del visor y del
  importador de respuestas de IA.
- `npm run comprobar`: sintaxis de todos los archivos y `sw.js` al día.
- `npx playwright test`: recorridos de punta a punta en Chromium, Firefox, WebKit
  y Chromium móvil: el visor (eje, presentación con Escape, lista), el editor
  (cambiar, añadir, buscador, estilo, deshacer, recargar), guardar con Ctrl+S y
  reabrir el paquete, el enlace y «Editar una copia», hacer con IA con horas, y
  axe-core sin fallos en las pantallas principales.
- `.github/workflows/pruebas.yml` lo ejecuta en cada envío a `main` y en cada
  petición de cambios, con un trabajo por navegador.
- `@playwright/test` va fijado a la versión de Playwright del equipo de Juanjo
  (1.65.1), para pasar las pruebas en local sin instalar navegadores, que
  borrarían los de `probar-web`.
- El servidor de las pruebas usa el puerto 4291, sin reutilizar uno abierto: el
  01-12-2026 el 4173 lo ocupaba otro proyecto y las pruebas leían sus páginas.

## Consecuencias

- Las pruebas no buscan imágenes en Commons (para no depender de un servicio
  ajeno); eso se prueba a mano.
