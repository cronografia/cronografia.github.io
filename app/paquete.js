// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · el paquete: un .zip que, descomprimido, se ve solo con doble
// clic (ADR 2), y que la aplicación vuelve a abrir para editarlo.

import { readZipEntries, mimeForPath } from './zip.js';
import { T } from './textos.js';


/*
 * datos: la línea; medios: Map ruta → Blob; estiloCss: texto o null.
 * El paquete lo hace el visor (visor.js), que también lo hace en sus páginas.
 * Devuelve { bytes, nombre }.
 */
export function crearPaquete(datos, medios, estiloCss) {
  // También intenta meter en el zip las imágenes puestas con su dirección (ADR 2).
  return window.Cronografia._interno.crearPaquete(datos, { medios, estiloCss: estiloCss == null ? null : estiloCss, traerExternas: true });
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
  if (prefijo === null) throw new Error(T.noEsCronografia);
  const decodificar = (b) => new TextDecoder().decode(b);
  const fuente = decodificar(entradas.get(prefijo + 'datos.js'));
  const a = fuente.indexOf('{'), z = fuente.lastIndexOf('}');
  const datos = JSON.parse(fuente.slice(a, z + 1));
  if (datos.formato !== 'cronografia' || !Array.isArray(datos.hechos)) {
    throw new Error(T.noEsCronografia2);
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
