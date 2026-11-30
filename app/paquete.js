// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · el paquete: un .zip que, descomprimido, se ve solo con doble
// clic (ADR 2), y que la aplicación vuelve a abrir para editarlo.

import { createZip, readZipEntries, mimeForPath } from './zip.js';

const RAIZ = new URL('../', import.meta.url); // carpeta de la aplicación

function escaparHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

async function texto(ruta) {
  const r = await fetch(new URL(ruta, RAIZ));
  if (!r.ok) throw new Error('No se ha podido leer ' + ruta);
  return r.text();
}

/*
 * datos: la línea; medios: Map ruta → Blob; estiloCss: texto o null.
 * Devuelve { bytes, nombre }.
 */
export async function crearPaquete(datos, medios, estiloCss) {
  const [visorJs, visorCss, plantilla, estiloDeSerie] = await Promise.all([
    texto('visor/visor.js'), texto('visor/visor.css'), texto('visor/plantilla.html'), texto('visor/estilo.css')
  ]);
  const version = (/var VERSION = '([^']+)'/.exec(visorJs) || [])[1] || '';
  const limpio = Object.assign({}, datos);
  delete limpio.estiloCss;
  const archivos = new Map();
  archivos.set('index.html', plantilla
    .replaceAll('{{IDIOMA}}', escaparHtml(datos.idioma || 'es'))
    .replaceAll('{{VERSION}}', version)
    .replaceAll('{{TITULO}}', escaparHtml(datos.titulo || 'Cronografía')));
  archivos.set('visor.js', visorJs);
  archivos.set('visor.css', visorCss);
  archivos.set('estilo.css', estiloCss || estiloDeSerie);
  archivos.set('datos.js', 'window.CRONOGRAFIA = ' + JSON.stringify(limpio, null, 2) + ';\n');
  // Solo las imágenes que usa algún hecho.
  const usadas = new Set((datos.hechos || []).map((h) => h.imagen && h.imagen.src).filter((s) => s && !/^https?:/i.test(s)));
  for (const ruta of usadas) {
    const blob = medios.get(ruta);
    if (blob) archivos.set(ruta, new Uint8Array(await blob.arrayBuffer()));
  }
  const bytes = await createZip(archivos);
  const nombre = (String(datos.titulo || 'linea-de-tiempo').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'linea-de-tiempo') + '.zip';
  return { bytes, nombre };
}

/*
 * Lee un paquete (también de versiones anteriores, y aunque todo esté dentro de
 * una carpeta). Devuelve { datos, medios: Map ruta → Blob, estiloCss }.
 */
export async function leerPaquete(bytes) {
  const entradas = await readZipEntries(bytes);
  let prefijo = null;
  for (const nombre of entradas.keys()) {
    const m = /^(.*?)datos\.js$/.exec(nombre);
    if (m && (prefijo === null || m[1].length < prefijo.length)) prefijo = m[1];
  }
  if (prefijo === null) throw new Error('Este zip no es un paquete de Cronografía: no tiene datos.js.');
  const decodificar = (b) => new TextDecoder().decode(b);
  const fuente = decodificar(entradas.get(prefijo + 'datos.js'));
  const a = fuente.indexOf('{'), z = fuente.lastIndexOf('}');
  const datos = JSON.parse(fuente.slice(a, z + 1));
  if (datos.formato !== 'cronografia' || !Array.isArray(datos.hechos)) {
    throw new Error('Este zip no es un paquete de Cronografía.');
  }
  const medios = new Map();
  for (const [nombre, contenido] of entradas) {
    if (nombre.startsWith(prefijo + 'media/')) {
      const ruta = nombre.slice(prefijo.length);
      medios.set(ruta, new Blob([contenido], { type: mimeForPath(ruta) }));
    }
  }
  const css = entradas.get(prefijo + 'estilo.css');
  return { datos, medios, estiloCss: css ? decodificar(css) : null };
}

/* Entrega el archivo con el diálogo de guardar del navegador. */
export function descargar(bytes, nombre, tipo = 'application/zip') {
  const url = URL.createObjectURL(new Blob([bytes], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
