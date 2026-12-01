// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · funcionar sin conexión (ADR 14). Generado por
// herramientas/actualizar-sw.mjs: no editar a mano.
const CACHE = 'cronografia-__VERSION__';
const ARCHIVOS = __ARCHIVOS__;

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys()
    .then((claves) => Promise.all(claves.filter((k) => k.startsWith('cronografia-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Lo propio: primero la red (para tener siempre la última versión) y, sin
// conexión, lo guardado. Lo de otros sitios (imágenes de Wikimedia Commons) no
// se toca.
self.addEventListener('fetch', (ev) => {
  const peticion = ev.request;
  if (peticion.method !== 'GET' || new URL(peticion.url).origin !== self.location.origin) return;
  ev.respondWith(
    fetch(peticion).then((respuesta) => {
      if (respuesta.ok) {
        const copia = respuesta.clone();
        caches.open(CACHE).then((c) => c.put(peticion, copia));
      }
      return respuesta;
    }).catch(() => caches.match(peticion, { ignoreSearch: true }).then((r) => r || caches.match('./')))
  );
});
