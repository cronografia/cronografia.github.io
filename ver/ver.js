// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · página de los enlaces: lee la línea de «#d=», la enseña y
// permite editar una copia en la aplicación (ADR 11).

import { descomprimir } from '../app/enlace.js';
import { leerRespuestaIA } from '../app/importar.js';
import { T, IDIOMA } from '../app/textos.js';

document.documentElement.lang = IDIOMA;

const caja = document.getElementById('cronografia');
const codigo = (/[#&]d=([A-Za-z0-9_-]+)/.exec(location.hash) || [])[1];

function error(texto) {
  caja.innerHTML = '';
  const p = document.createElement('p');
  p.className = 'error';
  p.textContent = texto;
  const a = document.createElement('a');
  a.href = '../';
  a.textContent = T.verIr;
  p.append(document.createElement('br'), a);
  caja.append(p);
}

async function empezar() {
  if (!codigo) { error(T.verSinLinea); return; }
  let resultado;
  try {
    const texto = await descomprimir(codigo);
    // El enlace lleva el JSON de la línea, o el texto que da una IA (lo crea
    // ella misma si puede ejecutar código, como explica /ia).
    resultado = leerRespuestaIA(texto);
  } catch (e) {
    error(T.verIlegible);
    return;
  }
  // «Editar una copia» lo pone el visor (por <meta name="cronografia-app">); se le
  // pasan las imágenes por buscar y los avisos, si el enlace lleva texto de una IA.
  const visor = window.Cronografia.montar(caja, resultado.datos, { importar: { buscar: resultado.buscar, avisos: resultado.avisos } });
  ponerImagenes(visor, resultado.datos, resultado.buscar);
}

/*
 * El texto de una IA trae en IMAGEN qué buscar en Wikimedia Commons (o el nombre
 * exacto del archivo). Se buscan aquí, de tres en tres, y se ponen todas de una
 * vez, para que la línea no se redibuje con cada una (ADR 10). Lo encontrado sale
 * de «buscar», así que «Editar una copia» no lo vuelve a buscar.
 */
async function ponerImagenes(visor, datos, buscar) {
  const ids = Object.keys(buscar || {});
  if (!ids.length || !visor) return;
  const { buscarImagenes } = await import('../app/commons.js');
  let puestas = 0, siguiente = 0, parar = false;
  async function trabajar() {
    while (siguiente < ids.length && !parar) {
      const id = ids[siguiente++];
      const h = datos.hechos.find((x) => x.id === id);
      if (!h || (h.imagen && h.imagen.src)) { delete buscar[id]; continue; }
      try {
        const [r] = await buscarImagenes(buscar[id], 1);
        if (!r) continue;
        const archivo = /\/wiki\/(?:File|Archivo):(.+)$/i.exec(r.pagina || '');
        h.imagen = {
          src: archivo ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + archivo[1] + '?width=1280' : r.imagen,
          alt: r.titulo.replace(/\.[a-z]+$/i, '').replace(/_/g, ' '),
          autor: r.autor, licencia: r.licencia, fuente: r.pagina
        };
        delete buscar[id];
        puestas++;
      } catch (e) {
        parar = true; // Commons no responde: se ve sin imágenes, y el editor lo reintentará.
      }
    }
  }
  await Promise.all([trabajar(), trabajar(), trabajar()]);
  if (puestas) visor.actualizar(datos);
}

empezar();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => { /* sin modo sin conexión */ });
}
