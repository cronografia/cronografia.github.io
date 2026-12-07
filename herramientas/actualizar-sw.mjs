// SPDX-License-Identifier: AGPL-3.0-or-later
// Rehace sw.js con la lista de archivos que se guardan para usar Cronografía
// sin conexión y con un nombre de caché que cambia con su contenido (ADR 14).
// Ejecutar tras cambiar cualquier archivo de la aplicación.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const carpetas = ['app', 'visor', 'ia', 'ver', 'iconos', 'ejemplos'];
const sueltos = ['index.html', 'favicon.ico', 'manifest.webmanifest'];
const archivos = [];
function recorrer(d) {
  for (const n of readdirSync(join(raiz, d)).sort()) {
    const r = join(d, n);
    if (statSync(join(raiz, r)).isDirectory()) recorrer(r);
    else if (!/\.(md|mjs)$/.test(n)) archivos.push(r);
  }
}
carpetas.forEach(recorrer);
const lista = sueltos.concat(archivos);
const huella = createHash('sha256');
for (const f of lista) huella.update(f).update(readFileSync(join(raiz, f)));
const version = huella.digest('hex').slice(0, 12);
// Las carpetas se piden por su dirección («ia/»), no por «ia/index.html».
const direcciones = ['./'].concat(lista.map((f) => './' + f.replace(/(^|\/)index\.html$/, '$1')));
const plantilla = readFileSync(join(raiz, 'herramientas', 'sw-plantilla.js'), 'utf8');
const contenido = plantilla
  .replace('__VERSION__', version)
  .replace('__ARCHIVOS__', JSON.stringify([...new Set(direcciones)], null, 2));
if (process.argv.includes('--comprobar')) {
  // Para las pruebas: falla si sw.js no está al día con los archivos.
  const actual = readFileSync(join(raiz, 'sw.js'), 'utf8');
  if (actual !== contenido) {
    console.error('sw.js no está al día: ejecuta «node herramientas/actualizar-sw.mjs».');
    process.exit(1);
  }
  console.log('sw.js al día.');
} else {
  writeFileSync(join(raiz, 'sw.js'), contenido);
  console.log(`sw.js: ${direcciones.length} archivos, caché ${version}`);
}
