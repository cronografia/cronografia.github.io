// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · funcionar sin conexión (ADR 14). Generado por
// herramientas/actualizar-sw.mjs: no editar a mano.
const CACHE = 'cronografia-af5b52a52913';
const ARCHIVOS = [
  "./",
  "./favicon.ico",
  "./manifest.webmanifest",
  "./app/almacen.js",
  "./app/app.css",
  "./app/app.js",
  "./app/commons.js",
  "./app/enlace.js",
  "./app/imagenes.js",
  "./app/importar.js",
  "./app/paquete.js",
  "./app/textos/ca.js",
  "./app/textos/en.js",
  "./app/textos/es.js",
  "./app/textos/eu.js",
  "./app/textos/gl.js",
  "./app/textos.js",
  "./app/videos.js",
  "./app/zip.js",
  "./visor/estilo.css",
  "./visor/visor.css",
  "./visor/visor.js",
  "./ia/ca/",
  "./ia/en/",
  "./ia/eu/",
  "./ia/gl/",
  "./ia/",
  "./ver/",
  "./ver/ver.js",
  "./iconos/apple-touch-icon.png",
  "./iconos/icono-192.png",
  "./iconos/icono-512.png",
  "./iconos/icono-maskable-512.png",
  "./iconos/logo.svg",
  "./iconos/pestana.svg",
  "./iconos/vista-previa.png",
  "./ejemplos/ideas-evolutivas/datos.js",
  "./ejemplos/ideas-evolutivas/estilo.css",
  "./ejemplos/ideas-evolutivas/",
  "./ejemplos/ideas-evolutivas/media/adn.webp",
  "./ejemplos/ideas-evolutivas/media/arbol-1837.webp",
  "./ejemplos/ideas-evolutivas/media/archaeopteryx.webp",
  "./ejemplos/ideas-evolutivas/media/aristoteles.webp",
  "./ejemplos/ideas-evolutivas/media/arqueas.webp",
  "./ejemplos/ideas-evolutivas/media/beagle.webp",
  "./ejemplos/ideas-evolutivas/media/buffon.webp",
  "./ejemplos/ideas-evolutivas/media/cuvier.webp",
  "./ejemplos/ideas-evolutivas/media/descendencia.webp",
  "./ejemplos/ideas-evolutivas/media/dobzhansky-1937.webp",
  "./ejemplos/ideas-evolutivas/media/equilibrio-puntuado.webp",
  "./ejemplos/ideas-evolutivas/media/fisher.webp",
  "./ejemplos/ideas-evolutivas/media/galapagos.webp",
  "./ejemplos/ideas-evolutivas/media/genoma.webp",
  "./ejemplos/ideas-evolutivas/media/grant-daphne.webp",
  "./ejemplos/ideas-evolutivas/media/hardy-weinberg.webp",
  "./ejemplos/ideas-evolutivas/media/hox.webp",
  "./ejemplos/ideas-evolutivas/media/kimura.webp",
  "./ejemplos/ideas-evolutivas/media/lamarck.webp",
  "./ejemplos/ideas-evolutivas/media/linnean-1858.webp",
  "./ejemplos/ideas-evolutivas/media/linneo.webp",
  "./ejemplos/ideas-evolutivas/media/lucy.webp",
  "./ejemplos/ideas-evolutivas/media/lyell.webp",
  "./ejemplos/ideas-evolutivas/media/malthus.webp",
  "./ejemplos/ideas-evolutivas/media/margulis.webp",
  "./ejemplos/ideas-evolutivas/media/mendel.webp",
  "./ejemplos/ideas-evolutivas/media/morgan.webp",
  "./ejemplos/ideas-evolutivas/media/nada-tiene-sentido.webp",
  "./ejemplos/ideas-evolutivas/media/neandertal.webp",
  "./ejemplos/ideas-evolutivas/media/origen.webp",
  "./ejemplos/ideas-evolutivas/media/redescubrimiento.webp",
  "./ejemplos/ideas-evolutivas/media/sintesis-1942.webp",
  "./ejemplos/ideas-evolutivas/media/ternate.webp",
  "./ejemplos/ideas-evolutivas/media/tiktaalik.webp",
  "./ejemplos/ideas-evolutivas/media/wallace-malasia.webp",
  "./ejemplos/ideas-evolutivas/media/weismann.webp",
  "./ejemplos/ideas-evolutivas/visor.css",
  "./ejemplos/ideas-evolutivas/visor.js"
];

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
